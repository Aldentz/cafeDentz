import pg from 'pg';

const { Pool } = pg;

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: {
    rejectUnauthorized: false,
  },
});

export default pool;

export async function query(text, params = []) {
  const result = await pool.query(text, params);
  return result;
}

export async function queryOne(text, params = []) {
  const result = await pool.query(text, params);
  return result.rows[0] || null;
}