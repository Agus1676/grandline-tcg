// Email Notification Service for Grand Line TCG (Resend API — same provider as Suplementos Top)

function formatArs(n) {
  return `$${Math.round(Number(n || 0)).toLocaleString('es-AR')}`;
}

function escapeHtml(val) {
  return String(val ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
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
  if (!recipient) return { sent: false, reason: 'No recipient configured' };

  const resendKey = process.env.RESEND_API_KEY;
  if (!resendKey) {
    return { sent: false, reason: 'RESEND_API_KEY no configurada' };
  }

  const fromAddress = process.env.RESEND_FROM_EMAIL || 'Grand Line TCG <onboarding@resend.dev>';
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

  let ownerRes = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${resendKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      from: fromAddress,
      to: [recipient],
      reply_to: customerEmail || undefined,
      subject,
      html,
    }),
  });

  let ownerData = await ownerRes.json();
  let finalTo = recipient;

  // Fallback automático si Resend está en modo sandbox (sin dominio verificado todavía)
  if (!ownerRes.ok && ownerData?.statusCode === 403 && String(ownerData?.message || '').includes('testing emails')) {
    const match = String(ownerData.message).match(/\(([^)]+)\)/);
    finalTo = match ? match[1] : 'agustinpollanceo@gmail.com';
    ownerRes = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${resendKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: fromAddress,
        to: [finalTo],
        reply_to: customerEmail || undefined,
        subject,
        html,
      }),
    });
    ownerData = await ownerRes.json();
  }

  if (!ownerRes.ok) {
    return { sent: false, reason: ownerData?.message || 'Resend API error' };
  }

  return { sent: true, provider: 'resend', to: finalTo, id: ownerData?.id };
}
