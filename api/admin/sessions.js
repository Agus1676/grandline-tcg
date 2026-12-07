import { withAuth } from '../_lib/authMiddleware.js';
import { logAudit } from '../_lib/auditLogger.js';

export default withAuth(
  async (req, res, { sql, session, ip }) => {
    if (req.method === 'GET') {
      const rows = await sql`
        SELECT s.id, s.ip, s.user_agent, s.last_activity_at, s.expires_at, s.created_at,
               u.name AS user_name, u.email AS user_email, u.role AS user_role
        FROM gl_admin_sessions s
        JOIN gl_admin_users u ON u.id = s.user_id
        WHERE s.expires_at > NOW()
        ORDER BY s.last_activity_at DESC
      `;
      return res.status(200).json({
        ok: true,
        sessions: rows.map((r) => ({
          id: r.id,
          ip: r.ip,
          userAgent: r.user_agent,
          lastActivityAt: r.last_activity_at,
          expiresAt: r.expires_at,
          userName: r.user_name,
          userEmail: r.user_email,
          userRole: r.user_role,
          isCurrent: r.id === session.sessionId,
        })),
      });
    }

    if (req.method === 'DELETE') {
      const targetId = String(req.query?.id || req.body?.sessionId || '');
      if (!targetId) return res.status(400).json({ error: 'sessionId requerido' });
      await sql`DELETE FROM gl_admin_sessions WHERE id = ${targetId}`;
      await logAudit(sql, {
        user: session.user,
        ip,
        action: 'REVOKE_ADMIN_SESSION',
        entityType: 'session',
        entityId: targetId,
      });
      return res.status(200).json({ ok: true });
    }

    return res.status(405).json({ error: 'Method not allowed' });
  },
  { requiredRoles: ['admin_total'] }
);
