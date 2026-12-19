import crypto from 'node:crypto';
import { getSql } from './db.js';
import { logAudit } from './auditLogger.js';

export { getSql, logAudit };

export function getClientIp(req) {
  const fwd = req.headers['x-forwarded-for'];
  if (typeof fwd === 'string' && fwd.length > 0) {
    return fwd.split(',')[0].trim().slice(0, 64);
  }
  return (req.socket?.remoteAddress || 'unknown').slice(0, 64);
}

export function sha256Hex(value) {
  return crypto.createHash('sha256').update(String(value)).digest('hex');
}

export function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

export function verifyPassword(password, storedHash) {
  if (!storedHash || !storedHash.includes(':')) return false;
  const [salt, keyHex] = storedHash.split(':');
  const derived = crypto.scryptSync(password, salt, 64);
  const keyBuf = Buffer.from(keyHex, 'hex');
  if (derived.length !== keyBuf.length) return false;
  return crypto.timingSafeEqual(derived, keyBuf);
}

// Base32 RFC 4648 for TOTP 2FA
const BASE32_ALPHA = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';

export function generateTotpSecret(bytes = 20) {
  const buf = crypto.randomBytes(bytes);
  let bits = 0;
  let value = 0;
  let output = '';
  for (let i = 0; i < buf.length; i++) {
    value = (value << 8) | buf[i];
    bits += 8;
    while (bits >= 5) {
      output += BASE32_ALPHA[(value >>> (bits - 5)) & 31];
      bits -= 5;
    }
  }
  if (bits > 0) {
    output += BASE32_ALPHA[(value << (5 - bits)) & 31];
  }
  return output;
}

function base32ToBuffer(base32) {
  const clean = String(base32).toUpperCase().replace(/[^A-Z2-7]/g, '');
  let bits = 0;
  let value = 0;
  const bytes = [];
  for (let i = 0; i < clean.length; i++) {
    const idx = BASE32_ALPHA.indexOf(clean[i]);
    if (idx === -1) continue;
    value = (value << 5) | idx;
    bits += 5;
    if (bits >= 8) {
      bytes.push((value >>> (bits - 8)) & 255);
      bits -= 8;
    }
  }
  return Buffer.from(bytes);
}

export function generateTotpCode(secret, stepOffset = 0) {
  const key = base32ToBuffer(secret);
  const counter = Math.floor(Date.now() / 1000 / 30) + stepOffset;
  const msg = Buffer.alloc(8);
  msg.writeBigUInt64BE(BigInt(counter));
  const hmac = crypto.createHmac('sha1', key).update(msg).digest();
  const offset = hmac[hmac.length - 1] & 0x0f;
  const code =
    ((hmac[offset] & 0x7f) << 24) |
    ((hmac[offset + 1] & 0xff) << 16) |
    ((hmac[offset + 2] & 0xff) << 8) |
    (hmac[offset + 3] & 0xff);
  return String(code % 1000000).padStart(6, '0');
}

export function verifyTotpCode(secret, code) {
  const clean = String(code || '').replace(/\s+/g, '');
  if (!/^\d{6}$/.test(clean)) return false;
  for (const offset of [-1, 0, 1]) {
    if (generateTotpCode(secret, offset) === clean) {
      return true;
    }
  }
  return false;
}

export function buildTotpUri(secret, email) {
  const issuer = encodeURIComponent('Grand Line TCG');
  const label = encodeURIComponent(`Grand Line TCG:${email}`);
  return `otpauth://totp/${label}?secret=${secret}&issuer=${issuer}&algorithm=SHA1&digits=6&period=30`;
}

export function parseCookies(req) {
  const header = req.headers.cookie || '';
  const out = {};
  header.split(';').forEach((part) => {
    const idx = part.indexOf('=');
    if (idx === -1) return;
    const k = part.slice(0, idx).trim();
    const v = decodeURIComponent(part.slice(idx + 1).trim());
    if (k) out[k] = v;
  });
  return out;
}

export function setSessionCookie(res, token, maxAgeSec = 60 * 60 * 12) {
  const isProd = process.env.NODE_ENV === 'production' || Boolean(process.env.VERCEL);
  const parts = [
    `gl_session=${encodeURIComponent(token)}`,
    'HttpOnly',
    'SameSite=Strict',
    'Path=/',
    `Max-Age=${maxAgeSec}`,
  ];
  if (isProd) parts.push('Secure');
  res.setHeader('Set-Cookie', parts.join('; '));
}

export function clearSessionCookie(res) {
  const isProd = process.env.NODE_ENV === 'production' || Boolean(process.env.VERCEL);
  const parts = ['gl_session=', 'HttpOnly', 'SameSite=Strict', 'Path=/', 'Max-Age=0'];
  if (isProd) parts.push('Secure');
  res.setHeader('Set-Cookie', parts.join('; '));
}

export function verifyOrigin(req) {
  const origin = req.headers.origin;
  if (!origin) return true; // same-origin / server-side
  const host = req.headers.host || '';
  const allowedHosts = new Set([
    host,
    'grandlinetcg.com.ar',
    'www.grandlinetcg.com.ar',
    'grandline-tcg-olive.vercel.app',
    'grandline-tcg.vercel.app',
    'localhost:3000',
    'localhost:5173',
  ]);
  try {
    const originHost = new URL(origin).host;
    return allowedHosts.has(originHost);
  } catch {
    return false;
  }
}

export function timingSafeEqualStr(a, b) {
  const bufA = Buffer.from(String(a || ''), 'utf8');
  const bufB = Buffer.from(String(b || ''), 'utf8');
  if (bufA.length === 0 || bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

/**
 * Atomic PostgreSQL Rate Limiter using INSERT ... ON CONFLICT DO UPDATE
 */
export async function checkRateLimit(sql, key, maxRequests, windowSeconds) {
  const rows = await sql`
    INSERT INTO gl_rate_limits (key, count, window_start)
    VALUES (${key}, 1, NOW())
    ON CONFLICT (key) DO UPDATE SET
      count = CASE
        WHEN EXTRACT(EPOCH FROM (NOW() - gl_rate_limits.window_start)) > ${windowSeconds} THEN 1
        ELSE gl_rate_limits.count + 1
      END,
      window_start = CASE
        WHEN EXTRACT(EPOCH FROM (NOW() - gl_rate_limits.window_start)) > ${windowSeconds} THEN NOW()
        ELSE gl_rate_limits.window_start
      END
    RETURNING count
  `;
  const current = Number(rows[0]?.count || 1);
  return {
    allowed: current <= maxRequests,
    remaining: Math.max(0, maxRequests - current),
  };
}

export async function getAdminSession(req, sql) {
  const cookies = parseCookies(req);
  const rawToken = cookies.gl_session;
  if (!rawToken) return null;

  const tokenHash = sha256Hex(rawToken);
  const rows = await sql`
    SELECT s.id AS session_id, s.csrf_token, s.last_activity_at, s.expires_at,
           u.id, u.name, u.email, u.role, u.active, u.totp_enabled
    FROM gl_admin_sessions s
    JOIN gl_admin_users u ON u.id = s.user_id
    WHERE s.token_hash = ${tokenHash}
    LIMIT 1
  `;
  if (rows.length === 0) return null;

  const row = rows[0];
  const now = Date.now();
  const expiresAt = new Date(row.expires_at).getTime();
  const lastActivity = new Date(row.last_activity_at).getTime();

  if (!row.active || now > expiresAt || now - lastActivity > 30 * 60 * 1000) {
    await sql`DELETE FROM gl_admin_sessions WHERE id = ${row.session_id}`;
    return null;
  }

  await sql`UPDATE gl_admin_sessions SET last_activity_at = NOW() WHERE id = ${row.session_id}`;
  return {
    sessionId: row.session_id,
    csrfToken: row.csrf_token,
    user: {
      id: row.id,
      name: row.name,
      email: row.email,
      role: row.role,
      active: Boolean(row.active),
      totpEnabled: Boolean(row.totp_enabled),
    },
  };
}

export async function requireAdminSession(req, res, sql, allowedRoles = ['admin_total', 'deposito', 'editor_catalogo']) {
  const session = await getAdminSession(req, sql);
  if (!session) {
    res.status(401).json({ error: 'Sesión administrativa requerida o expirada' });
    return null;
  }

  if (!allowedRoles.includes(session.user.role)) {
    res.status(403).json({ error: 'Permisos insuficientes para esta operación' });
    return null;
  }

  if (req.method !== 'GET' && req.method !== 'HEAD' && req.method !== 'OPTIONS') {
    if (!verifyOrigin(req)) {
      res.status(403).json({ error: 'Origin no autorizado' });
      return null;
    }
    const csrfHeader = req.headers['x-csrf-token'];
    if (!csrfHeader || !timingSafeEqualStr(csrfHeader, session.csrfToken)) {
      res.status(403).json({ error: 'Token CSRF inválido o ausente' });
      return null;
    }
  }

  return session;
}

export function validateReceiptMagicBytes(base64Input) {
  const raw = String(base64Input || '').replace(/^data:[^;]+;base64,/, '');
  const buf = Buffer.from(raw, 'base64');
  if (buf.length === 0 || buf.length > 5 * 1024 * 1024) {
    return { valid: false, error: 'El archivo debe pesar menos de 5 MB' };
  }

  const hex4 = buf.subarray(0, 4).toString('hex').toUpperCase();
  if (hex4.startsWith('FFD8FF')) return { valid: true, mimeType: 'image/jpeg', sizeBytes: buf.length, cleanBase64: raw };
  if (hex4 === '89504E47') return { valid: true, mimeType: 'image/png', sizeBytes: buf.length, cleanBase64: raw };
  if (hex4 === '25504446') return { valid: true, mimeType: 'application/pdf', sizeBytes: buf.length, cleanBase64: raw };
  if (hex4 === '52494646' && buf.subarray(8, 12).toString('ascii') === 'WEBP') {
    return { valid: true, mimeType: 'image/webp', sizeBytes: buf.length, cleanBase64: raw };
  }

  return { valid: false, error: 'Formato no permitido. Solo JPG, PNG, WebP o PDF verificados.' };
}
