const { Pool } = require('pg');
let pool;
async function connection() {
  if (pool) return pool;
  const { PGHOST, PGPORT, PGDATABASE, PGUSER, PGPASSWORD } = process.env;
  if (!PGHOST || !PGDATABASE || !PGUSER || !PGPASSWORD) throw new Error('Configura PGHOST, PGDATABASE, PGUSER y PGPASSWORD en .env');
  const nuevo = new Pool({ host: PGHOST, port: Number(PGPORT || 5432), database: PGDATABASE, user: PGUSER, password: PGPASSWORD, connectionTimeoutMillis: 5000 });
  try { await nuevo.query('SELECT 1'); pool = nuevo; return pool; } catch (error) { await nuevo.end(); throw error; }
}
function getPool() { if (!pool) throw new Error('PostgreSQL no esta conectado'); return pool; }
async function disconnect() { if (pool) { const actual = pool; pool = null; await actual.end(); } }
module.exports = { connection, getPool, disconnect };
