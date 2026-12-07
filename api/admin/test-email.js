import { withAuth } from '../_lib/authMiddleware.js';
import { sendSaleNotificationEmail } from '../_lib/mailer.js';
import { logAudit } from '../_lib/auditLogger.js';

export default withAuth(
  async (req, res, { sql, session, ip }) => {
    if (req.method !== 'POST') {
      return res.status(405).json({ error: 'Method not allowed' });
    }

    const settingsRows = await sql`SELECT settings FROM gl_store_settings WHERE id = 'default' LIMIT 1`;
    const settings = settingsRows[0]?.settings || {};
    const toEmail = String(req.body?.toEmail || settings.saleNotificationEmail || settings.supportEmail || '').trim();

    const result = await sendSaleNotificationEmail({
      toEmail,
      orderNumber: 'GL-TEST-001',
      customerName: 'Cliente de Prueba',
      customerEmail: 'prueba@grandlinetcg.com.ar',
      customerPhone: '+54 9 11 3020-2194',
      paymentMethod: 'transferencia',
      paymentStatus: 'approved',
      totalArs: 246500,
      totalUsd: 145,
      items: [{ productName: 'Pokémon 151 Booster Box (SV2a)', quantity: 1, totalPriceArs: 246500 }],
      isTest: true,
    });

    await logAudit(sql, {
      user: session.user,
      ip,
      action: 'TEST_SALE_EMAIL',
      entityType: 'notification',
      entityId: toEmail,
      newValue: result,
    });

    if (!result.sent) {
      return res.status(502).json({ ok: false, error: result.reason || 'No se pudo enviar el email de prueba' });
    }

    return res.status(200).json({ ok: true, ...result });
  },
  { requiredRoles: ['admin_total'] }
);
