import crypto from 'node:crypto';
import { z } from 'zod';
import {
  getSql,
  getClientIp,
  checkRateLimit,
  verifyOrigin,
  logAudit,
  validateReceiptMagicBytes,
} from './_lib/security.js';
import { withTransaction } from './_lib/db.js';
import { sendSaleNotificationEmail, sendCustomerTransferPendingEmail } from './_lib/mailer.js';
import { calculateShippingFeeArs } from './_lib/shipping.js';

const checkoutSchema = z.object({
  sessionId: z.string().min(4).max(120).optional(),
  items: z
    .array(
      z.object({
        productId: z.string().min(1).max(100),
        quantity: z.number().int().min(1).max(50),
      })
    )
    .min(1)
    .max(40),
  deliveryMethod: z.enum(['shipping', 'pickup']),
  shippingZone: z.enum(['caba', 'gba', 'gba1', 'gba2', 'gba3', 'interior']).optional(),
  paymentMethod: z.enum(['mercadopago', 'transferencia', 'efectivo_retiro', 'efectivo_ars', 'efectivo_usd', 'paypal', 'cripto_usd']),
  couponCode: z.string().max(40).optional(),
  receiptBase64: z.string().optional(),
  receiptFileName: z.string().max(120).optional(),
  customer: z.object({
    fullName: z.string().min(2).max(120),
    email: z.string().email().max(120),
    phone: z.string().min(6).max(40),
    dni: z.string().max(20).optional().default(''),
    street: z.string().max(120).optional().default(''),
    number: z.string().max(20).optional().default(''),
    apartment: z.string().max(40).optional(),
    city: z.string().max(80).optional().default(''),
    province: z.string().max(80).optional().default(''),
    postalCode: z.string().max(20).optional().default(''),
    deliveryNotes: z.string().max(300).optional(),
  }),
});

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  if (!verifyOrigin(req)) {
    return res.status(403).json({ error: 'Origin no autorizado' });
  }

  const sql = getSql();
  const ip = getClientIp(req);

  try {
    const rl = await checkRateLimit(sql, `checkout:${ip}`, 20, 60 * 5);
    if (!rl.allowed) {
      return res.status(429).json({ error: 'Demasiadas solicitudes de checkout. Esperá unos minutos.' });
    }

    const parsed = checkoutSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: 'Datos de checkout inválidos', details: parsed.error.flatten() });
    }

    const data = parsed.data;

    if (data.deliveryMethod === 'shipping' && data.paymentMethod.startsWith('efectivo')) {
      return res.status(400).json({ error: 'El pago en efectivo solo está disponible para retiro en local.' });
    }

    // Validar comprobante ANTES de abrir la transacción de stock
    let receiptCheck = null;
    if (data.receiptBase64) {
      receiptCheck = validateReceiptMagicBytes(data.receiptBase64);
      if (!receiptCheck.valid) {
        return res.status(400).json({ error: receiptCheck.error });
      }
    }

    const settingsRows = await sql`SELECT settings FROM gl_store_settings WHERE id = 'default' LIMIT 1`;
    const settings = settingsRows[0]?.settings || {};
    const blueRate = Number(settings?.exchangeRate?.blueRate || 1700);

    // Transacción SQL atómica: valida stock, cupón y actualiza ambos juntos (si algo falla, hace ROLLBACK total)
    const txResult = await withTransaction(async (client) => {
      const orderItems = [];
      let subtotalUsd = 0;
      let subtotalArs = 0;
      let hasPreorder = false;
      const stockUpdates = [];
      const stockMovements = [];

      for (const reqItem of data.items) {
        const { rows: prodRows } = await client.query(
          `SELECT id, name, slug, sku, condition, price_usd, cost_usd, stock, is_preorder, variants
           FROM gl_products
           WHERE id = $1 AND status = 'published'
           FOR UPDATE`,
          [reqItem.productId]
        );
        if (prodRows.length === 0) {
          throw Object.assign(new Error(`Producto no disponible: ${reqItem.productId}`), { statusCode: 400 });
        }
        const p = prodRows[0];

        const { rows: resRows } = await client.query(
          `SELECT COALESCE(SUM(quantity), 0)::int AS reserved_qty
           FROM gl_stock_reservations
           WHERE product_id = $1 AND expires_at > NOW() AND session_id <> $2`,
          [p.id, data.sessionId || '']
        );
        const reservedByOthers = Number(resRows[0]?.reserved_qty || 0);
        const available = Number(p.stock) - reservedByOthers;

        if (available < reqItem.quantity) {
          throw Object.assign(
            new Error(`Stock insuficiente para "${p.name}". Disponible: ${Math.max(0, available)} u.`),
            { statusCode: 409 }
          );
        }

        if (p.is_preorder) hasPreorder = true;

        const unitPriceUsd = Number(p.price_usd);
        const unitPriceArs = Math.round(unitPriceUsd * blueRate);
        const lineArs = unitPriceArs * reqItem.quantity;

        subtotalUsd += unitPriceUsd * reqItem.quantity;
        subtotalArs += lineArs;

        orderItems.push({
          id: `oi-${Date.now()}-${p.id}`,
          orderId: '',
          productId: p.id,
          productName: p.name,
          variantId: Array.isArray(p.variants) && p.variants[0]?.id ? p.variants[0].id : 'default',
          variantTitle: p.condition,
          sku: p.sku || p.slug,
          unitPriceUsd,
          unitPriceArs,
          unitCostUsd: p.cost_usd !== null ? Number(p.cost_usd) : undefined,
          quantity: reqItem.quantity,
          totalPriceArs: lineArs,
        });

        const nextStock = Math.max(0, Number(p.stock) - reqItem.quantity);
        const nextVariants = Array.isArray(p.variants) && p.variants.length > 0
          ? p.variants.map((v, idx) => (idx === 0 ? { ...v, stock: nextStock } : v))
          : p.variants;
        stockUpdates.push({ productId: p.id, newStock: nextStock, newVariants: nextVariants });
        stockMovements.push({
          id: `mov-${Date.now()}-${p.id}`,
          productId: p.id,
          productName: p.name,
          delta: -reqItem.quantity,
          previousStock: Number(p.stock),
          newStock: nextStock,
          reason: 'venta_web',
        });
      }

      // Descuento por transferencia / volumen recalculado en backend
      // Regla: 0% por transferencia; 5% OFF solo llevando +USD 300 Y 2 productos o más
      let discountArs = 0;
      const transferPct = Number(settings.transferDiscountPercent ?? 0);
      if (data.paymentMethod === 'transferencia' && transferPct > 0) {
        discountArs += Math.round((subtotalArs * transferPct) / 100);
      }

      const totalUnits = data.items.reduce((sum, it) => sum + Number(it.quantity || 0), 0);
      const volThresholdUsd = Math.max(300, Number(settings.volumeDiscountThresholdUsd ?? 300));
      const volMinItems = Math.max(2, Number(settings.volumeDiscountMinItems ?? 2));
      const volPct = Number(settings.volumeDiscountPercent ?? 5);
      if (totalUnits >= volMinItems && subtotalUsd >= volThresholdUsd && volPct > 0) {
        discountArs += Math.round((subtotalArs * volPct) / 100);
      }

      // Validar cupón atómicamente DENTRO de la transacción (evita agotar stock con cupones inválidos)
      let freeShippingFromCoupon = false;
      if (data.couponCode) {
        const code = data.couponCode.trim().toUpperCase();
        const { rows: coupRows } = await client.query(
          `SELECT * FROM gl_coupons WHERE code = $1 AND active = TRUE FOR UPDATE`,
          [code]
        );
        if (coupRows.length === 0) {
          throw Object.assign(new Error('Cupón inválido o inactivo'), { statusCode: 400 });
        }
        const cp = coupRows[0];
        if (new Date(cp.expires_at).getTime() < Date.now()) {
          throw Object.assign(new Error('El cupón ha expirado'), { statusCode: 400 });
        }
        if (Number(cp.used_count) >= Number(cp.max_uses)) {
          throw Object.assign(new Error('El cupón alcanzó el límite máximo de usos'), { statusCode: 400 });
        }
        if (subtotalUsd < Number(cp.min_purchase_usd)) {
          throw Object.assign(new Error(`Compra mínima de USD $${cp.min_purchase_usd} para este cupón`), { statusCode: 400 });
        }
        if (cp.exclude_preorder && hasPreorder) {
          throw Object.assign(new Error('Este cupón no aplica a productos en preventa'), { statusCode: 400 });
        }

        if (cp.type === 'percent') {
          discountArs += Math.round((subtotalArs * Number(cp.value)) / 100);
        } else if (cp.type === 'fixed_usd') {
          discountArs += Math.round(Number(cp.value) * blueRate);
        } else if (cp.type === 'fixed_ars') {
          discountArs += Math.round(Number(cp.value));
        } else if (cp.type === 'free_shipping') {
          freeShippingFromCoupon = true;
        }

        const updCoupon = await client.query(
          `UPDATE gl_coupons SET used_count = used_count + 1 WHERE id = $1 AND used_count < max_uses RETURNING id`,
          [cp.id]
        );
        if (updCoupon.rowCount === 0) {
          throw Object.assign(new Error('El cupón alcanzó el límite máximo de usos'), { statusCode: 400 });
        }
      }

      for (const st of stockUpdates) {
        await client.query(`UPDATE gl_products SET stock = $1, variants = $2::jsonb, updated_at = NOW() WHERE id = $3`, [
          st.newStock,
          JSON.stringify(st.newVariants ?? []),
          st.productId,
        ]);
      }

      return { orderItems, subtotalUsd, subtotalArs, discountArs, freeShippingFromCoupon, stockMovements };
    });

    const { orderItems, subtotalUsd, subtotalArs, discountArs, freeShippingFromCoupon, stockMovements } = txResult;

    // Costo de envío recalculado en backend (CABA, AMBA 1er Cordón, AMBA 2do/3er Cordón, Interior)
    const shippingFeeArs = calculateShippingFeeArs({
      shippingZone: data.shippingZone,
      postalCode: data.customer.postalCode,
      province: data.customer.province,
      deliveryMethod: data.deliveryMethod,
      subtotalArs,
      freeShippingFromCoupon,
      settings,
    });

    const totalArs = Math.max(0, subtotalArs - discountArs + shippingFeeArs);
    const totalUsd =
      discountArs === 0 && shippingFeeArs === 0
        ? Number(subtotalUsd.toFixed(2))
        : Number(Math.max(0, subtotalUsd + (shippingFeeArs - discountArs) / blueRate).toFixed(2));
    const gatewayFeeArs = data.paymentMethod === 'mercadopago' ? Math.round(totalArs * 0.062) : 0;

    // Guardar comprobante validado si se adjuntó
    let receiptId = null;
    if (receiptCheck) {
      receiptId = `rcp-${crypto.randomUUID()}`;
      await sql`
        INSERT INTO gl_transfer_receipts (id, original_name, mime_type, size_bytes, data_base64)
        VALUES (${receiptId}, ${`${receiptId}`}, ${receiptCheck.mimeType}, ${receiptCheck.sizeBytes}, ${receiptCheck.cleanBase64})
      `;
    }

    const orderId = `ord-${Date.now()}-${crypto.randomBytes(2).toString('hex')}`;
    const orderNumber = `GL-${Math.floor(100000 + Math.random() * 899999)}`;
    const paymentStatus = receiptId ? 'pending' : 'pending';
    const fulfillmentStatus = receiptId ? 'reviewing_receipt' : 'unfulfilled';

    const finalizedItems = orderItems.map((it) => ({ ...it, orderId }));

    await sql`
      INSERT INTO gl_orders (
        id, order_number, customer_name, customer_email, customer_phone, customer_dni,
        delivery_method, shipping_address, items, subtotal_usd, subtotal_ars,
        shipping_fee_ars, discount_ars, gateway_fee_ars, total_ars, total_usd,
        exchange_rate_used, payment_status, fulfillment_status, payment_method,
        source, receipt_id
      ) VALUES (
        ${orderId}, ${orderNumber}, ${data.customer.fullName}, ${data.customer.email},
        ${data.customer.phone}, ${data.customer.dni || ''}, ${data.deliveryMethod},
        ${JSON.stringify({ ...data.customer, deliveryMethod: data.deliveryMethod, shippingZone: data.shippingZone })}::jsonb,
        ${JSON.stringify(finalizedItems)}::jsonb, ${Number(subtotalUsd.toFixed(2))}, ${subtotalArs},
        ${shippingFeeArs}, ${discountArs}, ${gatewayFeeArs}, ${totalArs}, ${totalUsd},
        ${blueRate}, ${paymentStatus}, ${fulfillmentStatus}, ${data.paymentMethod},
        'web', ${receiptId}
      )
    `;

    if (receiptId) {
      await sql`UPDATE gl_transfer_receipts SET order_id = ${orderId} WHERE id = ${receiptId}`;
    }

    for (const m of stockMovements) {
      await sql`
        INSERT INTO gl_stock_movements (id, product_id, product_name, delta, previous_stock, new_stock, reason, note)
        VALUES (${m.id}, ${m.productId}, ${m.productName}, ${m.delta}, ${m.previousStock}, ${m.newStock}, ${m.reason}, ${`Orden ${orderNumber}`})
      `;
    }

    if (data.sessionId) {
      await sql`DELETE FROM gl_stock_reservations WHERE session_id = ${data.sessionId}`;
      await sql`UPDATE gl_abandoned_carts SET recovered = TRUE, updated_at = NOW() WHERE session_id = ${data.sessionId}`;
    }

    await sql`
      INSERT INTO gl_customers (id, name, email, phone, dni, total_spent_ars, total_spent_usd, orders_count, last_order_at, tag)
      VALUES (
        ${`cust-${Date.now()}`}, ${data.customer.fullName}, ${data.customer.email.toLowerCase()},
        ${data.customer.phone}, ${data.customer.dni || ''}, ${totalArs}, ${totalUsd}, 1, NOW(),
        ${totalUsd >= 300 ? 'VIP' : 'Nuevo'}
      )
      ON CONFLICT (email) DO UPDATE SET
        name = EXCLUDED.name,
        phone = EXCLUDED.phone,
        total_spent_ars = gl_customers.total_spent_ars + EXCLUDED.total_spent_ars,
        total_spent_usd = gl_customers.total_spent_usd + EXCLUDED.total_spent_usd,
        orders_count = gl_customers.orders_count + 1,
        last_order_at = NOW()
    `;

    await logAudit(sql, {
      ip,
      action: 'CHECKOUT_ORDER_CREATED',
      entityType: 'order',
      entityId: orderId,
      newValue: { orderNumber, totalArs, totalUsd, paymentMethod: data.paymentMethod },
    });

    let ownerEmailSent = false;
    let buyerEmailSent = false;
    let emailError = null;

    // Para Mercado Pago el mail de venta confirmada se envía desde /api/mercadopago-webhook cuando aprueba el pago.
    // Para transferencia / efectivo se envía al instante como pendiente de pago/verificación.
    if (settings.saleNotificationsEnabled !== false && data.paymentMethod !== 'mercadopago') {
      const ownerRes = await sendSaleNotificationEmail({
        toEmail: settings.saleNotificationEmail || settings.supportEmail,
        orderNumber,
        customerName: data.customer.fullName,
        customerEmail: data.customer.email,
        customerPhone: data.customer.phone,
        customerDni: data.customer.dni,
        deliveryMethod: data.deliveryMethod,
        shippingZone: data.shippingZone,
        shippingFeeArs,
        shippingAddress: data.deliveryMethod === 'shipping' ? data.customer : null,
        paymentMethod: data.paymentMethod,
        paymentStatus,
        totalArs,
        totalUsd,
        items: finalizedItems,
        settings,
      });
      ownerEmailSent = Boolean(ownerRes?.sent);
      if (!ownerRes?.sent && ownerRes?.reason) {
        console.error('Owner sale email failed:', ownerRes.reason);
        emailError = ownerRes.reason;
      }
    }

    if (data.paymentMethod === 'transferencia') {
      const buyerRes = await sendCustomerTransferPendingEmail({
        customerEmail: data.customer.email,
        customerName: data.customer.fullName,
        orderNumber,
        totalArs,
        totalUsd,
        settings,
      });
      buyerEmailSent = Boolean(buyerRes?.sent);
      if (!buyerRes?.sent && buyerRes?.reason) {
        console.error('Customer transfer email failed:', buyerRes.reason);
        emailError = emailError || buyerRes.reason;
      }
    }

    return res.status(200).json({
      ok: true,
      orderId,
      orderNumber,
      subtotalArs,
      subtotalUsd: Number(subtotalUsd.toFixed(2)),
      totalArs,
      totalUsd,
      discountArs,
      shippingFeeArs,
      blueRateUsed: blueRate,
      items: finalizedItems,
      ownerEmailSent,
      buyerEmailSent,
      emailError,
    });
  } catch (err) {
    console.error('Secure checkout error:', err);
    if (err.statusCode) {
      return res.status(err.statusCode).json({ error: err.message });
    }
    return res.status(500).json({ error: 'Error procesando el checkout seguro' });
  }
}
