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
await sql`UPDATE gl_categories SET image_url = '/categories/pokemon.svg' WHERE id = 'pokemon'`;
await sql`UPDATE gl_categories SET image_url = '/categories/one-piece.svg' WHERE id = 'one-piece'`;
await sql`UPDATE gl_categories SET image_url = '/categories/sellados-etb.svg' WHERE id = 'sellados'`;
await sql`UPDATE gl_categories SET image_url = '/categories/psa.svg' WHERE id = 'graduadas'`;
await sql`UPDATE gl_categories SET image_url = '/categories/ultrapro.svg' WHERE id = 'accesorios'`;
const rows = await sql`SELECT id, name, image_url FROM gl_categories ORDER BY sort_order ASC`;
console.log('Fixed categories:', rows);
