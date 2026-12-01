// Vercel Serverless Function: /api/mercadopago-webhook
// Recibe notificaciones IPN / Webhook de pagos de Mercado Pago para Grand Line TCG

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(200).json({ status: 'ignored' });
  }

  try {
    const { type, data } = req.body || {};
    const id = data?.id || req.query['data.id'] || req.query.id;

    if (type === 'payment' || req.query.topic === 'payment') {
      const accessToken = process.env.MERCADOPAGO_ACCESS_TOKEN || 'APP_USR-3563957452802670-111920-1e381a76431d4b946230e7ac19858236-686195568';
      
      if (id && accessToken) {
        const mpRes = await fetch(`https://api.mercadopago.com/v1/payments/${id}`, {
          headers: { Authorization: `Bearer ${accessToken}` }
        });
        
        if (mpRes.ok) {
          const payment = await mpRes.json();
          console.log(`[Webhook] Pago ${id} procesado con estado: ${payment.status} para ref: ${payment.external_reference}`);
        }
      }
    }

    return res.status(200).json({ received: true });
  } catch (err) {
    console.error('Webhook error:', err);
    return res.status(200).json({ received: true, error: true });
  }
}
