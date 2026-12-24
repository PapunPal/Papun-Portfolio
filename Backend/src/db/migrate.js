const fs = require('node:fs');
const path = require('node:path');
const { getDb, closeDb } = require('./index');

const MIGRATIONS = [
  {
    version: '001_initial_schema',
    file: path.join(__dirname, 'schema.sql'),
  },
];

async function runMigrations() {
  const db = getDb();

  await db.exec(`
    CREATE TABLE IF NOT EXISTS schema_migrations (
      version TEXT PRIMARY KEY,
      applied_at TEXT NOT NULL
    );
  `);

  const appliedRows = await db.all('SELECT version FROM schema_migrations');
  const applied = new Set(appliedRows.map((r) => r.version));

  let count = 0;
  for (const migration of MIGRATIONS) {
    if (applied.has(migration.version)) {
      continue;
    }
    const sql = fs.readFileSync(migration.file, 'utf8');
    await db.transaction(async () => {
      await db.exec(sql);
      await db.run(
        'INSERT INTO schema_migrations (version, applied_at) VALUES (?, ?)',
        [migration.version, new Date().toISOString()]
      );
    });
    console.log(`[db:migrate] Applied migration ${migration.version}`);
    count += 1;
  }

  if (count === 0) {
    console.log('[db:migrate] Database schema is already up to date.');
  }
  return count;
}

if (require.main === module) {
  runMigrations()
    .catch((err) => {
      console.error('[db:migrate] Failed:', err.message);
      process.exitCode = 1;
    })
    .finally(async () => {
      await closeDb();
    });
}

module.exports = { runMigrations };
