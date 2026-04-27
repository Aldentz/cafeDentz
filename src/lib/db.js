import mysql from 'mysql2/promise';

const globalForDb = globalThis;

function getPool() {
  if (globalForDb.mysqlPool) return globalForDb.mysqlPool;

  const pool = mysql.createPool({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'cafe_dentz',
    port: Number(process.env.DB_PORT) || 3306,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0,
  });

  if (process.env.NODE_ENV !== 'production') {
    globalForDb.mysqlPool = pool;
  }

  return pool;
}

export async function query(sql, params = []) {
  const pool = getPool();
  try {
    const [rows] = await pool.execute(sql, params);
    return rows;
  } catch (err) {
    console.error('Database query error:', err);
    throw err;
  }
}

export async function queryOne(sql, params = []) {
  const rows = await query(sql, params);
  return rows && rows.length > 0 ? rows[0] : null;
}

export default { query, queryOne };
