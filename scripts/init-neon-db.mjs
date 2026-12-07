import fs from 'node:fs';
import path from 'node:path';
import { neon } from '@neondatabase/serverless';

const rootDir = process.cwd();
const envPath = path.join(rootDir, '.env.local');

if (fs.existsSync(envPath)) {
  const lines = fs.readFileSync(envPath, 'utf8').split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eqIdx = trimmed.indexOf('=');
    if (eqIdx === -1) continue;
    const key = trimmed.slice(0, eqIdx).trim();
    const val = trimmed.slice(eqIdx + 1).trim().replace(/^"|"$/g, '');
    if (!process.env[key]) {
      process.env[key] = val;
    }
  }
}

const dbUrl = process.env.DATABASE_URL;
if (!dbUrl) {
  console.error('Missing DATABASE_URL in .env.local');
  process.exit(1);
}

const sql = neon(dbUrl);
const schemaSql = fs.readFileSync(path.join(rootDir, 'db', 'schema.sql'), 'utf8');

// Split by semicolon followed by newline so multi-statement DDL runs cleanly via neon()
const statements = schemaSql
  .split(/;\s*\r?\n/)
  .map((s) =>
    s
      .split(/\r?\n/)
      .filter((line) => !line.trim().startsWith('--'))
      .join('\n')
      .trim()
  )
  .filter((s) => s.length > 0);

async function main() {
  for (const stmt of statements) {
    await sql.query(stmt);
  }
  const tables = await sql`
    SELECT table_name
    FROM information_schema.tables
    WHERE table_schema = 'public' AND table_name LIKE 'gl_%'
    ORDER BY table_name
  `;
  console.log('Neon Postgres tables ready:', tables.map((t) => t.table_name).join(', '));
}

main().catch((err) => {
  console.error('Migration failed:', err);
  process.exit(1);
});
