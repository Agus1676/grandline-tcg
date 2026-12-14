import crypto from 'node:crypto';
import { z } from 'zod';
import {
  getSql,
  getClientIp,
  sha256Hex,
  hashPassword,
  verifyPassword,
  generateTotpSecret,
  verifyTotpCode,
  buildTotpUri,
  setSessionCookie,
  clearSessionCookie,
  checkRateLimit,
  verifyOrigin,
  getAdminSession,
  requireAdminSession,
  logAudit,
} from './_lib/security.js';

const loginSchema = z.object({
  email: z.string().email().max(120),
  password: z.string().min(6).max(128),
  totpCode: z.string().max(10).optional(),
});

async function ensureBootstrapAdmin(sql) {
  const defaultPassword = process.env.ADMIN_INITIAL_PASSWORD;
  if (!defaultPassword) return;
  const existing = await sql`SELECT COUNT(*)::int AS cnt FROM gl_admin_users`;
  if (Number(existing[0]?.cnt || 0) > 0) return;

  await sql`
    INSERT INTO gl_admin_users (id, name, email, role, active, password_hash, totp_enabled)
    VALUES (
      'usr-owner',
      'Nicolás (Dueño)',
      'nico@grandlinetcg.com.ar',
      'admin_total',
      TRUE,
      ${hashPassword(defaultPassword)},
      FALSE
    )
    ON CONFLICT (email) DO NOTHING
  `;
}

export default async function handler(req, res) {
  const sql = getSql();
  const action = req.query?.action || req.body?.action || 'me';
  const ip = getClientIp(req);

  try {
    if (req.method === 'GET' && action === 'me') {
      const session = await getAdminSession(req, sql);
      if (!session) {
        return res.status(200).json({ authenticated: false, user: null, csrfToken: null });
      }
      return res.status(200).json({
        authenticated: true,
        user: session.user,
        csrfToken: session.csrfToken,
      });
    }

    if (req.method === 'POST' && !verifyOrigin(req)) {
      return res.status(403).json({ error: 'Origin no autorizado' });
    }

    if (req.method === 'POST' && action === 'login') {
      const rl = await checkRateLimit(sql, `login:${ip}`, 15, 60 * 5);
      if (!rl.allowed) {
        await logAudit(sql, {
          ip,
          action: 'LOGIN_RATE_LIMITED',
          entityType: 'auth',
          newValue: { ip },
        });
        return res.status(429).json({ error: 'Demasiados intentos desde esta IP. Esperá 5 minutos.' });
      }

      const parsed = loginSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ error: 'Email o contraseña con formato inválido' });
      }

      const email = parsed.data.email.trim().toLowerCase();
      const emailRl = await checkRateLimit(sql, `login:email:${email}`, 10, 60 * 5);
      if (!emailRl.allowed) {
        return res.status(429).json({ error: 'Demasiados intentos para este usuario. Esperá 5 minutos.' });
      }

      await ensureBootstrapAdmin(sql);
      const rows = await sql`
        SELECT id, name, email, role, active, password_hash, totp_secret, totp_enabled, failed_attempts, locked_until
        FROM gl_admin_users
        WHERE LOWER(email) = ${email}
        LIMIT 1
      `;

      if (rows.length === 0) {
        await logAudit(sql, {
          ip,
          action: 'LOGIN_FAILED_UNKNOWN_USER',
          entityType: 'auth',
          newValue: { email },
        });
        return res.status(401).json({ error: 'Credenciales inválidas' });
      }

      const user = rows[0];
      if (!user.active) {
        return res.status(403).json({ error: 'Cuenta deshabilitada por un administrador' });
      }

      if (user.locked_until && new Date(user.locked_until).getTime() > Date.now()) {
        return res.status(423).json({
          error: 'Cuenta bloqueada temporalmente por 5 intentos fallidos. Intentá más tarde.',
        });
      }

      const passOk = verifyPassword(parsed.data.password, user.password_hash);
      if (!passOk) {
        const nextFails = Number(user.failed_attempts || 0) + 1;
        const lockMinutes = nextFails >= 5 ? 15 : 0;
        await sql`
          UPDATE gl_admin_users
          SET failed_attempts = ${nextFails},
              locked_until = ${lockMinutes > 0 ? new Date(Date.now() + lockMinutes * 60000).toISOString() : null}
          WHERE id = ${user.id}
        `;
        await logAudit(sql, {
          user: { id: user.id, email: user.email },
          ip,
          action: lockMinutes > 0 ? 'ACCOUNT_LOCKED_BRUTE_FORCE' : 'LOGIN_FAILED_BAD_PASSWORD',
          entityType: 'auth',
          entityId: user.id,
          newValue: { failedAttempts: nextFails },
        });
        return res.status(401).json({
          error:
            lockMinutes > 0
              ? 'Cuenta bloqueada 15 min por múltiples intentos fallidos.'
              : `Credenciales inválidas (intento ${nextFails}/5)`,
        });
      }

      // Check 2FA TOTP if enabled
      if (user.totp_enabled && user.totp_secret) {
        if (!parsed.data.totpCode) {
          return res.status(200).json({ requires2FA: true });
        }
        if (!verifyTotpCode(user.totp_secret, parsed.data.totpCode)) {
          await logAudit(sql, {
            user: { id: user.id, email: user.email },
            ip,
            action: 'LOGIN_FAILED_INVALID_2FA',
            entityType: 'auth',
            entityId: user.id,
          });
          return res.status(401).json({ error: 'Código 2FA inválido o expirado', requires2FA: true });
        }
      }

      // Issue HttpOnly session cookie + CSRF token
      const rawToken = crypto.randomBytes(32).toString('hex');
      const tokenHash = sha256Hex(rawToken);
      const csrfToken = crypto.randomBytes(24).toString('hex');
      const sessionId = `sess-${Date.now()}-${crypto.randomBytes(4).toString('hex')}`;
      const expiresAt = new Date(Date.now() + 12 * 60 * 60 * 1000).toISOString();

      await sql`
        UPDATE gl_admin_users
        SET failed_attempts = 0, locked_until = NULL, last_login_at = NOW()
        WHERE id = ${user.id}
      `;
      await sql`
        INSERT INTO gl_admin_sessions (id, user_id, token_hash, csrf_token, ip, user_agent, expires_at)
        VALUES (
          ${sessionId},
          ${user.id},
          ${tokenHash},
          ${csrfToken},
          ${ip},
          ${String(req.headers['user-agent'] || '').slice(0, 200)},
          ${expiresAt}
        )
      `;

      await logAudit(sql, {
        user: { id: user.id, email: user.email },
        ip,
        action: 'LOGIN_SUCCESS',
        entityType: 'auth',
        entityId: user.id,
      });

      setSessionCookie(res, rawToken);
      return res.status(200).json({
        authenticated: true,
        csrfToken,
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
          active: true,
          totpEnabled: Boolean(user.totp_enabled),
        },
      });
    }

    if (req.method === 'POST' && action === 'logout') {
      const session = await getAdminSession(req, sql);
      if (session) {
        await sql`DELETE FROM gl_admin_sessions WHERE id = ${session.sessionId}`;
        await logAudit(sql, {
          user: session.user,
          ip,
          action: 'LOGOUT',
          entityType: 'auth',
          entityId: session.user.id,
        });
      }
      clearSessionCookie(res);
      return res.status(200).json({ ok: true });
    }

    if (req.method === 'POST' && action === 'setup-2fa') {
      const session = await requireAdminSession(req, res, sql);
      if (!session) return;
      const secret = generateTotpSecret();
      await sql`UPDATE gl_admin_users SET totp_secret = ${secret} WHERE id = ${session.user.id}`;
      return res.status(200).json({
        secret,
        otpauthUrl: buildTotpUri(secret, session.user.email),
      });
    }

    if (req.method === 'POST' && action === 'enable-2fa') {
      const session = await requireAdminSession(req, res, sql);
      if (!session) return;
      const code = String(req.body?.code || '');
      const rows = await sql`SELECT totp_secret FROM gl_admin_users WHERE id = ${session.user.id} LIMIT 1`;
      const secret = rows[0]?.totp_secret;
      if (!secret || !verifyTotpCode(secret, code)) {
        return res.status(400).json({ error: 'Código de verificación 2FA incorrecto' });
      }
      await sql`UPDATE gl_admin_users SET totp_enabled = TRUE WHERE id = ${session.user.id}`;
      await logAudit(sql, {
        user: session.user,
        ip,
        action: 'ENABLE_2FA',
        entityType: 'auth',
        entityId: session.user.id,
      });
      return res.status(200).json({ ok: true, totpEnabled: true });
    }

    return res.status(405).json({ error: 'Método o acción no permitida' });
  } catch (err) {
    console.error('Auth error:', err);
    return res.status(500).json({ error: 'Error interno de autenticación' });
  }
}
