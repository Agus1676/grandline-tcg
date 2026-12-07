import fs from 'node:fs';
import path from 'node:path';
import { neon } from '@neondatabase/serverless';
import { hashPassword } from '../api/_lib/security.js';

const envPath = path.join(process.cwd(), '.env.local');
if (fs.existsSync(envPath)) {
  for (const line of fs.readFileSync(envPath, 'utf8').split(/\r?\n/)) {
    const t = line.trim();
    if (!t || t.startsWith('#')) continue;
    const i = t.indexOf('=');
    if (i === -1) continue;
    const k = t.slice(0, i).trim();
    const v = t.slice(i + 1).trim().replace(/^"|"$/g, '');
    if (!process.env[k]) process.env[k] = v;
  }
}

const sql = neon(process.env.DATABASE_URL);
const pw = process.env.ADMIN_INITIAL_PASSWORD || 'GrandLine2026!';
const hashed = hashPassword(pw);

await sql`
  INSERT INTO gl_admin_users (id, name, email, role, active, password_hash, totp_enabled, failed_attempts, locked_until)
  VALUES ('usr-owner', 'Nicolás (Dueño)', 'nico@grandlinetcg.com.ar', 'admin_total', TRUE, ${hashed}, FALSE, 0, NULL)
  ON CONFLICT (email) DO UPDATE SET
    password_hash = COALESCE(gl_admin_users.password_hash, EXCLUDED.password_hash),
    active = TRUE,
    failed_attempts = 0,
    locked_until = NULL
`;

const users = await sql`SELECT id, name, email, role, active, password_hash IS NOT NULL AS has_pw FROM gl_admin_users`;
console.log('Admin users ready:', users);
