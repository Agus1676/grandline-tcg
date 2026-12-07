import fs from 'node:fs';
import path from 'node:path';
import { neon } from '@neondatabase/serverless';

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

async function run() {
  const [
    pgVer,
    tables,
    prodCount,
    negStock,
    catRows,
    ordCount,
    coupCount,
    custCount,
    userRows,
    settRows,
    auditCount,
  ] = await Promise.all([
    sql`SELECT version()`,
    sql`SELECT table_name FROM information_schema.tables WHERE table_schema = 'public' AND table_name LIKE 'gl_%' ORDER BY table_name`,
    sql`SELECT COUNT(*)::int AS cnt FROM gl_products`,
    sql`SELECT id, name, stock FROM gl_products WHERE stock < 0`,
    sql`SELECT id, name, image_url FROM gl_categories ORDER BY sort_order ASC`,
    sql`SELECT COUNT(*)::int AS cnt FROM gl_orders`,
    sql`SELECT COUNT(*)::int AS cnt FROM gl_coupons`,
    sql`SELECT COUNT(*)::int AS cnt FROM gl_customers`,
    sql`SELECT id, email, role, active, totp_enabled, failed_attempts, locked_until FROM gl_admin_users`,
    sql`SELECT id, updated_at, settings->>'supportEmail' AS support_email FROM gl_store_settings WHERE id = 'default'`,
    sql`SELECT COUNT(*)::int AS cnt FROM gl_audit_logs`,
  ]);

  console.log('Postgres Version:', pgVer[0]?.version?.split(',')[0]);
  console.log('Tables (' + tables.length + '):', tables.map((t) => t.table_name).join(', '));
  console.log('Counts:', {
    products: prodCount[0]?.cnt,
    orders: ordCount[0]?.cnt,
    coupons: coupCount[0]?.cnt,
    customers: custCount[0]?.cnt,
    auditLogs: auditCount[0]?.cnt,
  });
  console.log('Negative stock issues:', negStock.length);
  console.log('Categories:', catRows);
  console.log('Admin users:', userRows);
  console.log('Settings row:', settRows[0] || 'NONE');
}

run().catch((err) => {
  console.error('DB Health Check Failed:', err);
  process.exit(1);
});
