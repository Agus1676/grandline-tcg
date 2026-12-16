// Email Notification Service for Grand Line TCG
// Supports Resend (verified domain) + automatic Nodemailer SMTP/Gmail fallback for external buyers
import nodemailer from 'nodemailer';

function formatArs(n) {
  return `$${Math.round(Number(n || 0)).toLocaleString('es-AR')}`;
}

export function escapeHtml(val) {
  return String(val ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function getFromConfig() {
  const rawFrom = (process.env.EMAIL_FROM || process.env.RESEND_FROM_EMAIL || '').trim();
  const isResendSandbox = !rawFrom || rawFrom.toLowerCase().includes('onboarding@resend.dev');
  return {
    fromAddress: rawFrom || 'Grand Line TCG <onboarding@resend.dev>',
    hasVerifiedResendDomain: Boolean(process.env.RESEND_API_KEY) && !isResendSandbox,
  };
}

async function sendViaSmtp({ to, replyTo, subject, html }) {
  const user = (process.env.SMTP_USER || '').trim();
  const pass = (process.env.SMTP_PASS || '').trim();
  if (!user || !pass) {
    return { sent: false, reason: 'SMTP_USER / SMTP_PASS no configurados' };
  }
  const host = (process.env.SMTP_HOST || 'smtp.gmail.com').trim();
  const port = Number(process.env.SMTP_PORT || 465);
  const secure = port === 465;

  const transporter = nodemailer.createTransport({
    host,
    port,
    secure,
    auth: { user, pass },
  });

  const fromHeader = (process.env.EMAIL_FROM || '').trim() || `Grand Line TCG <${user}>`;
  const info = await transporter.sendMail({
    from: fromHeader,
    to,
    replyTo: replyTo || undefined,
    subject,
    html,
  });

  return { sent: true, provider: 'smtp', to, id: info?.messageId };
}

async function deliverEmail({ to, replyTo, subject, html, allowOwnerSandboxFallback = false }) {
  const cleanTo = String(to || '').trim();
  if (!cleanTo) {
    return { sent: false, reason: 'Destinatario vacío' };
  }

  const resendKey = (process.env.RESEND_API_KEY || '').trim();
  const { fromAddress, hasVerifiedResendDomain } = getFromConfig();

  // 1. Si hay dominio verificado en Resend, usar Resend directo (entrega a cualquier comprador externo)
  if (resendKey && hasVerifiedResendDomain) {
    try {
      const res = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${resendKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from: fromAddress,
          to: [cleanTo],
          reply_to: replyTo || undefined,
          subject,
          html,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        return { sent: true, provider: 'resend', to: cleanTo, id: data?.id };
      }
      console.error('Resend API error:', data);
    } catch (err) {
      console.error('Resend fetch exception:', err);
    }
  }

  // 2. Fallback automático vía SMTP/Gmail (Nodemailer) para entregar a compradores reales
  if (process.env.SMTP_USER && process.env.SMTP_PASS) {
    try {
      return await sendViaSmtp({ to: cleanTo, replyTo, subject, html });
    } catch (err) {
      console.error('SMTP sendMail error:', err);
      return { sent: false, reason: err?.message || 'Error enviando por SMTP' };
    }
  }

  // 3. Modo sandbox de Resend solo puede entregar al dueño de la cuenta Resend
  if (resendKey && allowOwnerSandboxFallback) {
    try {
      let res = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${resendKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from: fromAddress,
          to: [cleanTo],
          reply_to: replyTo || undefined,
          subject,
          html,
        }),
      });
      let data = await res.json().catch(() => ({}));
      let finalTo = cleanTo;
      if (!res.ok && data?.statusCode === 403 && String(data?.message || '').includes('testing emails')) {
        const match = String(data.message).match(/\(([^)]+)\)/);
        finalTo = match ? match[1] : cleanTo;
        res = await fetch('https://api.resend.com/emails', {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${resendKey}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            from: fromAddress,
            to: [finalTo],
            reply_to: replyTo || undefined,
            subject,
            html,
          }),
        });
        data = await res.json().catch(() => ({}));
      }
      if (res.ok) {
        return { sent: true, provider: 'resend-sandbox', to: finalTo, id: data?.id };
      }
      return { sent: false, reason: data?.message || 'Resend sandbox error' };
    } catch (err) {
      return { sent: false, reason: err?.message || 'Resend network error' };
    }
  }

  const reason = 'Resend usa onboarding@resend.dev sin dominio verificado y falta configurar SMTP_USER / SMTP_PASS (o EMAIL_FROM verificado) en Vercel.';
  console.error('Email delivery skipped:', { to: cleanTo, reason });
  return { sent: false, reason };
}

export async function sendSaleNotificationEmail({
  toEmail,
  orderNumber,
  customerName,
  customerEmail,
  customerPhone,
  paymentMethod,
  paymentStatus,
  totalArs,
  totalUsd,
  items = [],
  isTest = false,
}) {
  const recipient = (toEmail || process.env.NOTIFY_EMAIL || 'grandlinetcg.ar@gmail.com').trim();
  const safeOrderNumber = escapeHtml(orderNumber);
  const safeCustomerName = escapeHtml(customerName);
  const safeCustomerEmail = escapeHtml(customerEmail);
  const safeCustomerPhone = escapeHtml(customerPhone || 'No informado');
  const safePaymentMethod = escapeHtml(paymentMethod);
  const safePaymentStatus = escapeHtml(paymentStatus);

  const subject = isTest
    ? `[Prueba] Avisos de Venta Activos — Grand Line TCG`
    : `NUEVA VENTA #${safeOrderNumber} — ${safeCustomerName} (${formatArs(totalArs)})`;

  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 560px; margin: 0 auto; border: 1px solid #E2E8F0; border-radius: 12px; overflow: hidden;">
      <div style="background: #0B1E3A; color: #F6E7C8; padding: 18px 22px; border-bottom: 3px solid #F5B02E;">
        <h2 style="margin: 0; font-size: 18px;">${isTest ? 'Prueba de Aviso de Ventas' : `¡Nueva Venta #${safeOrderNumber}!`}</h2>
        <p style="margin: 4px 0 0; font-size: 12px; color: #F5B02E;">Grand Line TCG • Control Center</p>
      </div>
      <div style="padding: 20px 22px; color: #0F172A; font-size: 13.5px; line-height: 1.55;">
        <p><strong>Cliente:</strong> ${safeCustomerName} (${safeCustomerEmail})</p>
        <p><strong>WhatsApp:</strong> ${safeCustomerPhone}</p>
        <p><strong>Medio de Pago:</strong> ${safePaymentMethod} (${safePaymentStatus})</p>
        <p style="font-size: 16px; color: #B41E27;"><strong>Total: ${formatArs(totalArs)} ARS (USD $${Number(totalUsd || 0).toFixed(2)})</strong></p>
        <hr style="border: none; border-top: 1px solid #E2E8F0; margin: 14px 0;" />
        <p style="margin-bottom: 6px;"><strong>Detalle de productos:</strong></p>
        <ul style="padding-left: 18px; margin: 0;">
          ${items.map((it) => `<li>${Number(it.quantity || 1)}x ${escapeHtml(it.productName)} — ${formatArs(it.totalPriceArs || it.unitPriceArs * it.quantity)}</li>`).join('')}
        </ul>
      </div>
    </div>
  `;

  return deliverEmail({
    to: recipient,
    replyTo: customerEmail,
    subject,
    html,
    allowOwnerSandboxFallback: true,
  });
}

export async function sendCustomerTransferPendingEmail({
  customerEmail,
  customerName,
  orderNumber,
  totalArs,
  totalUsd,
  settings = {},
}) {
  if (!customerEmail) return { sent: false, reason: 'Email del cliente vacío' };
  const safeOrder = escapeHtml(orderNumber);
  const safeName = escapeHtml(customerName || 'Coleccionista');
  const phoneRaw = String(settings.supportPhoneRaw || '5491130202194').replace(/\D/g, '');
  const waText = encodeURIComponent(`¡Hola Grand Line TCG! Realicé el pedido #${orderNumber} por transferencia y adjunto el comprobante.`);
  const waUrl = `https://wa.me/${phoneRaw}?text=${waText}`;

  const bankArsName = escapeHtml(settings.bankName || 'Ualá Bank S.A.U.');
  const bankArsHolder = escapeHtml(settings.bankHolder || 'CAMILA CETTOUR');
  const bankArsAlias = escapeHtml(settings.bankAlias || 'tcg.line');
  const bankArsCbu = escapeHtml(settings.bankCbu || '3840200500000020039655');

  const bankUsdName = escapeHtml(settings.bankUsdName || 'Banco Galicia');
  const bankUsdHolder = escapeHtml(settings.bankUsdHolder || 'Nicolas Fernandez Garavano');
  const bankUsdAlias = escapeHtml(settings.bankUsdAlias || 'Grandline.usd');
  const bankUsdCbu = escapeHtml(settings.bankUsdCbu || '00700115-31004031840145');

  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 580px; margin: 0 auto; border: 1px solid #E2E8F0; border-radius: 12px; overflow: hidden;">
      <div style="background: #0B1E3A; color: #F6E7C8; padding: 20px 24px; border-bottom: 3px solid #F5B02E;">
        <h2 style="margin: 0; font-size: 18px;">Pedido #${safeOrder} Registrado — Pendiente de Pago</h2>
        <p style="margin: 4px 0 0; font-size: 12px; color: #F5B02E;">Grand Line TCG • Argentina</p>
      </div>
      <div style="padding: 22px 24px; color: #0F172A; font-size: 14px; line-height: 1.55;">
        <p>¡Hola <strong>${safeName}</strong>!</p>
        <p>Registramos tu pedido <strong>#${safeOrder}</strong> correctamente. Quedará <strong>pendiente de pago</strong> hasta recibir la transferencia y validar tu comprobante.</p>
        <p style="font-size: 16px; color: #B41E27;"><strong>Monto exacto a transferir: ${formatArs(totalArs)} ARS (USD $${Number(totalUsd || 0).toFixed(2)})</strong></p>
        <div style="background: #F8FAFC; border: 1px solid #E2E8F0; border-radius: 8px; padding: 14px; margin: 14px 0; font-size: 13px;">
          <div style="font-weight: bold; margin-bottom: 6px;">Cuenta en Pesos (ARS)</div>
          <div><strong>Banco:</strong> ${bankArsName}</div>
          <div><strong>Titular:</strong> ${bankArsHolder}</div>
          <div><strong>Alias:</strong> ${bankArsAlias}</div>
          <div><strong>CBU/CVU:</strong> ${bankArsCbu}</div>
        </div>
        <div style="background: #F0FDF4; border: 1px solid #BBF7D0; border-radius: 8px; padding: 14px; margin: 14px 0; font-size: 13px;">
          <div style="font-weight: bold; color: #166534; margin-bottom: 6px;">Cuenta en Dólares (USD)</div>
          <div><strong>Banco:</strong> ${bankUsdName}</div>
          <div><strong>Titular:</strong> ${bankUsdHolder}</div>
          <div><strong>Alias:</strong> ${bankUsdAlias}</div>
          <div><strong>CBU:</strong> ${bankUsdCbu}</div>
        </div>
        <p>Una vez hecha la transferencia, envianos el comprobante por WhatsApp haciendo clic abajo para confirmar tu pedido:</p>
        <p style="text-align: center; margin: 18px 0;">
          <a href="${waUrl}" style="display: inline-block; background: #16A34A; color: #FFFFFF; text-decoration: none; font-weight: bold; padding: 12px 22px; border-radius: 8px;">Enviar comprobante por WhatsApp</a>
        </p>
      </div>
    </div>
  `;

  return deliverEmail({
    to: customerEmail,
    replyTo: settings.supportEmail || 'grandlinetcg.ar@gmail.com',
    subject: `Pedido #${safeOrder} registrado — Pendiente de pago | Grand Line TCG`,
    html,
  });
}

export async function sendCustomerPaymentApprovedEmail({
  customerEmail,
  customerName,
  orderNumber,
  totalArs,
  totalUsd,
  settings = {},
}) {
  if (!customerEmail) return { sent: false, reason: 'Email del cliente vacío' };
  const safeOrder = escapeHtml(orderNumber);
  const safeName = escapeHtml(customerName || 'Coleccionista');

  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 580px; margin: 0 auto; border: 1px solid #E2E8F0; border-radius: 12px; overflow: hidden;">
      <div style="background: #0B1E3A; color: #F6E7C8; padding: 20px 24px; border-bottom: 3px solid #16A34A;">
        <h2 style="margin: 0; font-size: 18px;">¡Pago Acreditado con Éxito! — Pedido #${safeOrder}</h2>
        <p style="margin: 4px 0 0; font-size: 12px; color: #86EFAC;">Grand Line TCG • Argentina</p>
      </div>
      <div style="padding: 22px 24px; color: #0F172A; font-size: 14px; line-height: 1.55;">
        <p>¡Hola <strong>${safeName}</strong>!</p>
        <p>Confirmamos que tu pago correspondiente al pedido <strong>#${safeOrder}</strong> por <strong>${formatArs(totalArs)} ARS (USD $${Number(totalUsd || 0).toFixed(2)})</strong> fue <strong>acreditado con éxito</strong>.</p>
        <p>Ya estamos preparando tu compra para el envío o retiro. Podés consultar el estado en cualquier momento desde nuestra sección de seguimiento en la web usando tu número de orden <strong>${safeOrder}</strong> o tu DNI.</p>
        <p style="margin-top: 16px; color: #475569; font-size: 13px;">¡Gracias por elegir Grand Line TCG!</p>
      </div>
    </div>
  `;

  return deliverEmail({
    to: customerEmail,
    replyTo: settings.supportEmail || 'grandlinetcg.ar@gmail.com',
    subject: `¡Pago acreditado! Tu pedido #${safeOrder} fue confirmado | Grand Line TCG`,
    html,
  });
}
