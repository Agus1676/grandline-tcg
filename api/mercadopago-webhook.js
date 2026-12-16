// Vercel Serverless Function: /api/mercadopago-webhook
// Verifies Mercado Pago HMAC x-signature + confirms payment status against MP API before updating Neon SQL
import crypto from 'node:crypto';
import { getSql, getClientIp, logAudit } from './_lib/security.js';
import { sendSaleNotificationEmail, sendCustomerPaymentApprovedEmail } from './_lib/mailer.js';

function verifyMpSignature(req, dataId) {
  const secret = process.env.MERCADOPAGO_WEBHOOK_SECRET;
  if (!secret) return true; // If webhook secret not yet configured in env, rely on strict MP API verification below

  const xSignature = req.headers['x-signature'];
  const xRequestId = req.headers['x-request-id'];
  if (!xSignature || !xRequestId || !dataId) return false;

  const parts = {};
  String(xSignature)
    .split(',')
    .forEach((p) => {
      const [k, v] = p.split('=').map((s) => s.trim());
      if (k && v) parts[k] = v;
    });

  if (!parts.ts || !parts.v1) return false;

  const manifest = `id:${dataId};request-id:${xRequestId};ts:${parts.ts};`;
  const expected = crypto.createHmac('sha256', secret).update(manifest).digest('hex');

  const a = Buffer.from(expected, 'hex');
  const b = Buffer.from(parts.v1, 'hex');
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(200).json({ status: 'ignored' });
  }

  const sql = getSql();
  const ip = getClientIp(req);

  try {
    const { type, data } = req.body || {};
    const id = data?.id || req.query['data.id'] || req.query.id;

    if (id && !/^[a-zA-Z0-9_-]{1,64}$/.test(String(id))) {
      return res.status(400).json({ error: 'Invalid payment id format' });
    }

    if (!verifyMpSignature(req, id)) {
      await logAudit(sql, {
        ip,
        action: 'WEBHOOK_INVALID_SIGNATURE',
        entityType: 'payment',
        entityId: String(id || ''),
      });
      return res.status(401).json({ error: 'Invalid webhook signature' });
    }

    if ((type === 'payment' || req.query.topic === 'payment') && id) {
      // Idempotencia: no procesar dos veces el mismo payment_id ya aprobado
      const already = await sql`
        SELECT id FROM gl_orders WHERE mercadopago_payment_id = ${String(id)} AND payment_status = 'approved' LIMIT 1
      `;
      if (already.length > 0) {
        return res.status(200).json({ received: true, idempotent: true });
      }

      const accessToken = process.env.MERCADOPAGO_ACCESS_TOKEN;
      if (!accessToken) {
        return res.status(500).json({ error: 'Missing MERCADOPAGO_ACCESS_TOKEN' });
      }

      const mpRes = await fetch(`https://api.mercadopago.com/v1/payments/${encodeURIComponent(id)}`, {
        headers: { Authorization: `Bearer ${accessToken}` },
      });

      if (mpRes.ok) {
        const payment = await mpRes.json();
        const orderRef = payment.external_reference;
        const nextStatus =
          payment.status === 'approved'
            ? 'approved'
            : payment.status === 'rejected' || payment.status === 'cancelled'
            ? 'rejected'
            : 'pending';

        if (orderRef) {
          // Verificar que el monto pagado en Mercado Pago coincida con el total de la orden (evita pagos parciales/manipulados)
          if (nextStatus === 'approved') {
            const ordCheck = await sql`SELECT id, total_ars FROM gl_orders WHERE order_number = ${orderRef} OR id = ${orderRef} LIMIT 1`;
            if (ordCheck.length > 0) {
              const expectedArs = Number(ordCheck[0].total_ars || 0);
              const paidArs = Number(payment.transaction_amount || 0);
              if (payment.currency_id !== 'ARS' || (expectedArs > 0 && paidArs < expectedArs * 0.99)) {
                await logAudit(sql, {
                  ip,
                  action: 'WEBHOOK_AMOUNT_MISMATCH',
                  entityType: 'order',
                  entityId: orderRef,
                  newValue: { expectedArs, paidArs, currency: payment.currency_id, mpPaymentId: id },
                });
                return res.status(400).json({ error: 'Payment amount mismatch' });
              }
            }
          }

          const updatedRows = await sql`
            UPDATE gl_orders
            SET payment_status = ${nextStatus},
                fulfillment_status = CASE WHEN ${nextStatus} = 'approved' AND fulfillment_status = 'unfulfilled' THEN 'preparing' ELSE fulfillment_status END,
                mercadopago_payment_id = ${String(id)}
            WHERE order_number = ${orderRef} OR id = ${orderRef}
            RETURNING *
          `;

          if (nextStatus === 'approved' && updatedRows[0]) {
            const ord = updatedRows[0];
            const settRows = await sql`SELECT settings FROM gl_store_settings WHERE id = 'default' LIMIT 1`;
            const settings = settRows[0]?.settings || {};
            if (settings.saleNotificationsEnabled !== false) {
              await sendSaleNotificationEmail({
                toEmail: settings.saleNotificationEmail || settings.supportEmail,
                orderNumber: ord.order_number,
                customerName: ord.customer_name,
                customerEmail: ord.customer_email,
                customerPhone: ord.customer_phone,
                paymentMethod: 'mercadopago',
                paymentStatus: 'approved',
                totalArs: Number(ord.total_ars),
                totalUsd: Number(ord.total_usd),
                items: Array.isArray(ord.items) ? ord.items : [],
              }).catch((err) => console.warn('Webhook sale email error:', err.message));
            }
            await sendCustomerPaymentApprovedEmail({
              customerEmail: ord.customer_email,
              customerName: ord.customer_name,
              orderNumber: ord.order_number,
              totalArs: Number(ord.total_ars),
              totalUsd: Number(ord.total_usd),
              settings,
            }).catch((err) => console.warn('Webhook customer email error:', err.message));
          }

          await logAudit(sql, {
            ip,
            action: 'WEBHOOK_PAYMENT_VERIFIED',
            entityType: 'order',
            entityId: orderRef,
            newValue: { mpPaymentId: id, mpStatus: payment.status, nextStatus },
          });
        }
      }
    }

    return res.status(200).json({ received: true });
  } catch (err) {
    console.error('Webhook error:', err);
    return res.status(500).json({ error: 'Webhook processing failed' });
  }
}
