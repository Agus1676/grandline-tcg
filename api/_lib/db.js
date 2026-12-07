import { neon, Pool } from '@neondatabase/serverless';

let _sql = null;
let _pool = null;

export function getSql() {
  if (!_sql) {
    if (!process.env.DATABASE_URL) {
      throw new Error('DATABASE_URL is not configured');
    }
    _sql = neon(process.env.DATABASE_URL);
  }
  return _sql;
}

export function getPool() {
  if (!_pool) {
    if (!process.env.DATABASE_URL) {
      throw new Error('DATABASE_URL is not configured');
    }
    _pool = new Pool({ connectionString: process.env.DATABASE_URL });
  }
  return _pool;
}

/**
 * Executes a callback inside an atomic PostgreSQL transaction (BEGIN / COMMIT / ROLLBACK).
 * Ideal for SELECT ... FOR UPDATE stock locking during checkout.
 */
export async function withTransaction(fn) {
  const pool = getPool();
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const result = await fn(client);
    await client.query('COMMIT');
    return result;
  } catch (err) {
    try {
      await client.query('ROLLBACK');
    } catch {
      // ignore rollback error
    }
    throw err;
  } finally {
    client.release();
  }
}
