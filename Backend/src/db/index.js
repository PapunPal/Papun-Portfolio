const env = require('../config/env');

let dbInstance = null;

/**
 * Returns the active async database adapter (`sqlite` or `postgres`).
 * Adapters are lazy-loaded so `node:sqlite` is never imported when running Postgres.
 * Both adapters share the same interface: { dialect, exec, get, all, run, transaction, close }.
 */
function getDb() {
  if (dbInstance) return dbInstance;

  if (env.dbClient === 'sqlite') {
    const { createSqliteClient } = require('./sqliteClient');
    dbInstance = createSqliteClient(env.dbPath);
    return dbInstance;
  }

  if (env.dbClient === 'postgres' || env.dbClient === 'postgresql') {
    const { createPostgresClient } = require('./postgresClient');
    dbInstance = createPostgresClient(env.databaseUrl);
    return dbInstance;
  }

  throw new Error(
    `Unsupported DATABASE_CLIENT="${env.dbClient}". Supported clients: "sqlite", "postgres".`
  );
}

async function closeDb() {
  if (dbInstance) {
    const instance = dbInstance;
    dbInstance = null;
    await instance.close();
  }
}

module.exports = { getDb, closeDb };
