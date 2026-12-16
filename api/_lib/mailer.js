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

function formatPaymentMethodLabel(method) {
  switch (method) {
    case 'mercadopago': return 'Mercado Pago';
    case 'transferencia': return 'Transferencia Bancaria (ARS / USD)';
    case 'efectivo_ars': return 'Efectivo (Pesos ARS) — Retiro en local';
    case 'efectivo_usd': return 'Efectivo (Dólares USD) — Retiro en local';
    case 'efectivo_retiro': return 'Efectivo al Retirar';
    case 'paypal': return 'PayPal (USD)';
    default: return String(method || 'Web');
  }
}

export async function sendSaleNotificationEmail({
  toEmail,
  orderNumber,
  customerName,
  customerEmail,
  customerPhone,
  customerDni,
  deliveryMethod,
  shippingZone,
  shippingFeeArs = 0,
  shippingAddress,
  paymentMethod,
  paymentStatus,
  totalArs,
  totalUsd,
  items = [],
  settings = {},
  isTest = false,
}) {
  const recipient = (toEmail || process.env.NOTIFY_EMAIL || 'grandlinetcg.ar@gmail.com').trim();
  const safeOrderNumber = escapeHtml(orderNumber);
  const safeCustomerName = escapeHtml(customerName);
  const safeCustomerEmail = escapeHtml(customerEmail);
  const safeCustomerPhone = escapeHtml(customerPhone || 'No informado');
  const safeCustomerDni = escapeHtml(customerDni || 'No informado');
  const waDigits = String(customerPhone || '').replace(/\D/g, '');
  const safePaymentMethod = escapeHtml(formatPaymentMethodLabel(paymentMethod));
  const safePaymentStatus = paymentStatus === 'approved' ? 'APROBADO' : 'PENDIENTE DE ACREDITACIÓN';

  const subject = isTest
    ? `[Prueba] Avisos de Venta Activos — Grand Line TCG`
    : `Nuevo Pedido #${safeOrderNumber} — ${safeCustomerName} (${formatArs(totalArs)})`;

  const isShipping = deliveryMethod === 'shipping';
  const addrHtml = isShipping && shippingAddress
    ? `
      <div style="font-weight: 800; color: #0F172A; margin-bottom: 4px;">ENVÍO A DOMICILIO (${escapeHtml((shippingZone || 'AMBA/Interior').toUpperCase())})</div>
      <div><strong>Dirección:</strong> ${escapeHtml(shippingAddress.street || '')} ${escapeHtml(shippingAddress.number || '')}${shippingAddress.apartment ? ` (${escapeHtml(shippingAddress.apartment)})` : ''}</div>
      <div><strong>Ciudad / Provincia:</strong> ${escapeHtml(shippingAddress.city || '')}, ${escapeHtml(shippingAddress.province || '')} — <strong>CP:</strong> ${escapeHtml(shippingAddress.postalCode || '')}</div>
      ${shippingAddress.deliveryNotes ? `<div><strong>Notas / Celular entrega:</strong> ${escapeHtml(shippingAddress.deliveryNotes)}</div>` : ''}
      <div><strong>Costo de envío:</strong> ${Number(shippingFeeArs) === 0 ? 'GRATIS / A coordinar' : formatArs(shippingFeeArs)}</div>
    `
    : `
      <div style="font-weight: 800; color: #0284C7; margin-bottom: 4px;">RETIRO EN LOCAL RECOLETA</div>
      <div>${escapeHtml(settings?.pickupAddress || 'Punto de entrega en Recoleta, CABA')}</div>
      <div style="color: #475569; font-size: 12px; margin-top: 2px;">El cliente retira presentando DNI (${safeCustomerDni}) o el pedido #${safeOrderNumber}.</div>
    `;

  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; border: 1px solid #E2E8F0; border-radius: 12px; overflow: hidden; background: #FFFFFF;">
      <div style="background: #0F172A; color: #FFFFFF; padding: 18px 22px;">
        <div style="font-size: 11px; letter-spacing: 0.08em; color: #94A3B8; text-transform: uppercase;">GRAND LINE TCG • ALERTA DE VENTA</div>
        <h2 style="margin: 4px 0 0; font-size: 20px;">${isTest ? 'Prueba de Aviso de Ventas' : `Nuevo Pedido #${safeOrderNumber}`}</h2>
      </div>
      <div style="padding: 18px 22px; color: #0F172A; font-size: 13.5px; line-height: 1.55;">
        <div style="background: #F0FDF4; border: 1px solid #BBF7D0; border-radius: 8px; padding: 12px 14px; margin-bottom: 16px;">
          <div style="font-size: 12.5px; color: #166534; font-weight: 700;">Medio de pago: ${safePaymentMethod} (${safePaymentStatus})</div>
          <div style="font-size: 18px; font-weight: 900; color: #15803D; margin-top: 2px;">Total: ${formatArs(totalArs)} ARS (USD $${Number(totalUsd || 0).toFixed(2)})</div>
        </div>

        <div style="font-size: 11.5px; font-weight: 800; color: #475569; text-transform: uppercase; letter-spacing: 0.05em; margin-bottom: 6px;">1. DATOS DEL COMPRADOR</div>
        <table style="width: 100%; border-collapse: collapse; font-size: 13px; margin-bottom: 16px;">
          <tr><td style="padding: 4px 0; color: #64748B; width: 130px;">Nombre:</td><td style="padding: 4px 0; font-weight: 700;">${safeCustomerName}</td></tr>
          <tr><td style="padding: 4px 0; color: #64748B;">DNI / CUIL:</td><td style="padding: 4px 0; font-weight: 700;">${safeCustomerDni}</td></tr>
          <tr><td style="padding: 4px 0; color: #64748B;">Teléfono:</td><td style="padding: 4px 0; font-weight: 700;">${safeCustomerPhone}${waDigits ? ` <a href="https://wa.me/${waDigits}" style="color: #16A34A; text-decoration: none;">(Abrir WhatsApp)</a>` : ''}</td></tr>
          <tr><td style="padding: 4px 0; color: #64748B;">Email:</td><td style="padding: 4px 0;"><a href="mailto:${safeCustomerEmail}">${safeCustomerEmail}</a></td></tr>
        </table>

        <div style="font-size: 11.5px; font-weight: 800; color: #475569; text-transform: uppercase; letter-spacing: 0.05em; margin-bottom: 6px;">2. MODALIDAD DE ENTREGA</div>
        <div style="background: #F8FAFC; border: 1px solid #E2E8F0; border-radius: 8px; padding: 12px 14px; font-size: 13px; margin-bottom: 16px;">
          ${addrHtml}
        </div>

        <div style="font-size: 11.5px; font-weight: 800; color: #475569; text-transform: uppercase; letter-spacing: 0.05em; margin-bottom: 6px;">3. PRODUCTOS A PREPARAR</div>
        <table style="width: 100%; border-collapse: collapse; font-size: 13px;">
          <thead>
            <tr style="border-bottom: 2px solid #E2E8F0; text-align: left; color: #64748B; font-size: 11px;">
              <th style="padding: 6px 4px;">PRODUCTO</th>
              <th style="padding: 6px 4px; text-align: center;">CANT.</th>
              <th style="padding: 6px 4px; text-align: right;">SUBTOTAL</th>
            </tr>
          </thead>
          <tbody>
            ${items.map((it) => `
              <tr style="border-bottom: 1px solid #F1F5F9;">
                <td style="padding: 8px 4px; font-weight: 600;">${escapeHtml(it.productName)}</td>
                <td style="padding: 8px 4px; text-align: center;">${Number(it.quantity || 1)}</td>
                <td style="padding: 8px 4px; text-align: right; font-weight: 700;">${formatArs(it.totalPriceArs || it.unitPriceArs * it.quantity)}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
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
