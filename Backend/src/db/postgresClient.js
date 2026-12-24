const { AsyncLocalStorage } = require('node:async_hooks');
const { Pool } = require('pg');

/**
 * Converts SQLite-style `?` placeholders into PostgreSQL `$1, $2, ...`
 * while skipping `?` characters inside single-quoted string literals.
 */
function toPgPlaceholders(sql) {
  let out = '';
  let index = 0;
  let inSingleQuote = false;

  for (let i = 0; i < sql.length; i += 1) {
    const ch = sql[i];
    if (ch === "'") {
      out += ch;
      if (inSingleQuote && sql[i + 1] === "'") {
        out += sql[i + 1];
        i += 1;
      } else {
        inSingleQuote = !inSingleQuote;
      }
    } else if (ch === '?' && !inSingleQuote) {
      index += 1;
      out += `$${index}`;
    } else {
      out += ch;
    }
  }

  return out;
}

function createPostgresClient(databaseUrl) {
  if (!databaseUrl) {
    throw new Error('DATABASE_URL is required when DATABASE_CLIENT="postgres".');
  }

  const requiresSsl =
    /sslmode=require/i.test(databaseUrl) ||
    /supabase\.(co|com)/i.test(databaseUrl) ||
    /pooler\.supabase\.com/i.test(databaseUrl);

  // Strip sslmode query param so node-pg uses the explicit ssl config below cleanly
  // without warning or rejecting Supabase's pooler certificate chain.
  let connectionString = databaseUrl;
  try {
    const parsed = new URL(databaseUrl);
    if (requiresSsl) {
      parsed.searchParams.delete('sslmode');
      connectionString = parsed.toString();
    }
  } catch {
    // Fall back to the raw connection string if URL parsing fails
  }

  const pool = new Pool({
    connectionString,
    ssl: requiresSsl ? { rejectUnauthorized: false } : false,
    max: 10,
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 15000,
  });

  const txStorage = new AsyncLocalStorage();

  function getExecutor() {
    return txStorage.getStore() || pool;
  }

  return {
    dialect: 'postgres',
    async exec(sql) {
      return getExecutor().query(sql);
    },
    async get(sql, params = []) {
      const result = await getExecutor().query(toPgPlaceholders(sql), params);
      return result.rows[0] || null;
    },
    async all(sql, params = []) {
      const result = await getExecutor().query(toPgPlaceholders(sql), params);
      return result.rows;
    },
    async run(sql, params = []) {
      const result = await getExecutor().query(toPgPlaceholders(sql), params);
      return { changes: result.rowCount ?? 0 };
    },
    async transaction(fn) {
      const existingClient = txStorage.getStore();
      if (existingClient) {
        return fn();
      }

      const client = await pool.connect();
      try {
        await client.query('BEGIN');
        const result = await txStorage.run(client, () => fn());
        await client.query('COMMIT');
        return result;
      } catch (err) {
        try {
          await client.query('ROLLBACK');
        } catch {
          // Ignore rollback errors if connection dropped
        }
        throw err;
      } finally {
        client.release();
      }
    },
    async close() {
      await pool.end();
    },
  };
}

module.exports = { createPostgresClient, toPgPlaceholders };
