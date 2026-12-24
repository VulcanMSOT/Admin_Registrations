import pg from 'pg';

const { Pool } = pg;

// Singleton pool instance for server-side PostgreSQL queries
let pool: pg.Pool | null = null;

export function getDbPool(): pg.Pool | null {
  if (typeof window !== 'undefined') {
    throw new Error('Database pool cannot be accessed in client code');
  }

  const connectionString =
    process.env.DIRECT_URL ||
    process.env.DATABASE_URL;

  if (!connectionString) {
    return null;
  }

  if (!pool) {
    pool = new Pool({
      connectionString,
      ssl: {
        rejectUnauthorized: false,
      },
      max: 10,
      idleTimeoutMillis: 30000,
    });
  }

  return pool;
}

