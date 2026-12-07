import { getSql, requireAdminSession, getClientIp } from './security.js';

/**
 * Higher-order middleware for Vercel Serverless Functions enforcing:
 * - Database-backed HttpOnly session validation
 * - Idle timeout (30 min)
 * - RBAC role verification
 * - CSRF + Origin checks on mutations
 */
export function withAuth(handler, options = {}) {
  const requiredRoles = options.requiredRoles || ['admin_total', 'deposito', 'editor_catalogo'];

  return async function wrappedHandler(req, res) {
    const sql = getSql();
    const session = await requireAdminSession(req, res, sql, requiredRoles);
    if (!session) return;

    req.adminSession = session;
    req.clientIp = getClientIp(req);
    return handler(req, res, { sql, session, ip: req.clientIp });
  };
}
