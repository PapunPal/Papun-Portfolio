const fs = require('node:fs');
const path = require('node:path');
const { DatabaseSync } = require('node:sqlite');
const env = require('../config/env');
const { getDb, closeDb } = require('../db');
const { runMigrations } = require('../db/migrate');
const { storageService } = require('../services/storageService');

const MIME_MAP = {
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.avif': 'image/avif',
  '.pdf': 'application/pdf',
};

const TABLES_IN_ORDER = [
  { name: 'admin_users', pk: 'id' },
  { name: 'profile', pk: 'id' },
  { name: 'social_links', pk: 'id' },
  { name: 'skills', pk: 'id' },
  { name: 'experiences', pk: 'id' },
  { name: 'education', pk: 'id' },
  { name: 'projects', pk: 'id' },
  { name: 'certificates', pk: 'id' },
  { name: 'testimonials', pk: 'id' },
  { name: 'achievements', pk: 'id' },
  { name: 'nav_items', pk: 'id' },
  { name: 'home_sections', pk: 'key' },
  { name: 'media_files', pk: 'id' },
  { name: 'contact_messages', pk: 'id' },
  { name: 'newsletter_subscribers', pk: 'id' },
];

function rewriteUrl(value, urlMap) {
  if (typeof value !== 'string' || !value) return value;
  if (urlMap.has(value)) return urlMap.get(value);
  return value;
}

function rewriteJsonUrls(rawJson, urlMap) {
  if (typeof rawJson !== 'string' || !rawJson) return rawJson;
  try {
    const parsed = JSON.parse(rawJson);
    if (Array.isArray(parsed)) {
      return JSON.stringify(parsed.map((item) => rewriteUrl(item, urlMap)));
    }
    return rawJson;
  } catch {
    return rawJson;
  }
}

async function migrateLocalToSupabase() {
  if (env.dbClient !== 'postgres' && env.dbClient !== 'postgresql') {
    throw new Error('Set DATABASE_CLIENT=postgres in Backend/.env before running this migration.');
  }
  if (env.storageDriver !== 'supabase') {
    throw new Error('Set STORAGE_DRIVER=supabase in Backend/.env before running this migration.');
  }
  if (!fs.existsSync(env.dbPath)) {
    throw new Error(`Local SQLite database not found at: ${env.dbPath}`);
  }

  console.log('[migrate] Step 1: Applying PostgreSQL schema migrations on Supabase...');
  await runMigrations();

  console.log('[migrate] Step 2: Uploading local files from Backend/uploads/ to Supabase Storage...');
  const urlMap = new Map();
  let uploadedCount = 0;

  if (fs.existsSync(env.uploadDir)) {
    const files = fs.readdirSync(env.uploadDir).filter((f) => {
      const fullPath = path.join(env.uploadDir, f);
      return fs.statSync(fullPath).isFile();
    });

    for (const filename of files) {
      const fullPath = path.join(env.uploadDir, filename);
      const buffer = fs.readFileSync(fullPath);
      const ext = path.extname(filename).toLowerCase();
      const mimeType = MIME_MAP[ext] || 'application/octet-stream';

      const publicUrl = await storageService.uploadBuffer({
        filename,
        buffer,
        mimeType,
        upsert: true,
      });
      urlMap.set(`/uploads/${filename}`, publicUrl);
      uploadedCount += 1;
      console.log(`  ✓ Uploaded ${filename}`);
    }
  }
  console.log(`[migrate] Uploaded ${uploadedCount} file(s) to bucket "${env.supabaseStorageBucket}".`);

  console.log('[migrate] Step 3: Copying rows from local SQLite DB to Supabase PostgreSQL...');
  const sqlite = new DatabaseSync(env.dbPath, { readOnly: true });
  const pg = getDb();

  try {
    await pg.transaction(async () => {
      for (const { name, pk } of TABLES_IN_ORDER) {
        const rows = sqlite.prepare(`SELECT * FROM ${name}`).all();
        if (!rows.length) {
          console.log(`  - ${name}: 0 rows (skipped)`);
          continue;
        }

        const columns = Object.keys(rows[0]);
        const placeholders = columns.map(() => '?').join(', ');
        const updates = columns
          .filter((c) => c !== pk)
          .map((c) => `${c} = EXCLUDED.${c}`)
          .join(', ');

        const sql = updates
          ? `INSERT INTO ${name} (${columns.join(', ')}) VALUES (${placeholders}) ON CONFLICT (${pk}) DO UPDATE SET ${updates}`
          : `INSERT INTO ${name} (${columns.join(', ')}) VALUES (${placeholders}) ON CONFLICT (${pk}) DO NOTHING`;

        for (const row of rows) {
          const transformed = { ...row };
          if (name === 'profile') {
            transformed.hero_image_url = rewriteUrl(transformed.hero_image_url, urlMap);
            transformed.about_image_url = rewriteUrl(transformed.about_image_url, urlMap);
            transformed.resume_url = rewriteUrl(transformed.resume_url, urlMap);
          } else if (name === 'projects') {
            transformed.image_url = rewriteUrl(transformed.image_url, urlMap);
            transformed.gallery_json = rewriteJsonUrls(transformed.gallery_json, urlMap);
          } else if (name === 'certificates') {
            transformed.file_url = rewriteUrl(transformed.file_url, urlMap);
          } else if (name === 'testimonials') {
            transformed.avatar_url = rewriteUrl(transformed.avatar_url, urlMap);
          } else if (name === 'media_files') {
            transformed.url = rewriteUrl(transformed.url, urlMap);
          }

          await pg.run(
            sql,
            columns.map((c) => transformed[c])
          );
        }

        console.log(`  ✓ ${name}: migrated ${rows.length} row(s)`);
      }
    });
  } finally {
    sqlite.close();
  }

  console.log('\n[migrate] Done! Local SQLite data and uploads have been migrated to Supabase.');
  console.log('[migrate] Your local files were kept intact as a backup.');
}

migrateLocalToSupabase()
  .catch((err) => {
    console.error('\n[migrate] Failed:', err.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    await closeDb();
  });
