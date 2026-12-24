const fs = require('node:fs');
const path = require('node:path');
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const cookieParser = require('cookie-parser');

const env = require('./src/config/env');
const { runMigrations } = require('./src/db/migrate');
const { seedPortfolio } = require('./src/db/seed');
const { getDb, closeDb } = require('./src/db');
const { csrfOriginGuard } = require('./src/middleware/auth');
const { errorHandler } = require('./src/middleware/errorHandler');
const { contactRateLimiter } = require('./src/middleware/rateLimit');
const { storageService } = require('./src/services/storageService');
const authRoutes = require('./src/routes/authRoutes');
const { publicRouter, handleContactSubmission } = require('./src/routes/publicRoutes');
const adminRoutes = require('./src/routes/adminRoutes');
const uploadRoutes = require('./src/routes/uploadRoutes');

const app = express();
app.set('trust proxy', 1);

app.use(
  helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' },
  })
);

app.use(
  cors({
    origin(origin, callback) {
      if (!origin) return callback(null, true);
      const normalized = origin.replace(/\/+$/, '');
      if (env.allowedOrigins.includes(normalized)) return callback(null, true);
      const err = new Error('Origin not allowed by CORS');
      err.status = 403;
      return callback(err);
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
  })
);

app.use(cookieParser());
app.use(express.json({ limit: '1mb' }));
app.use(csrfOriginGuard);

// Health check (also runs a lightweight DB ping to keep Supabase free-tier active when monitored)
app.get('/api/health', async (_req, res) => {
  try {
    await getDb().get('SELECT 1 AS ok');
    res.json({ ok: true, dbClient: env.dbClient, storageDriver: env.storageDriver });
  } catch (err) {
    res.status(503).json({
      ok: false,
      dbClient: env.dbClient,
      storageDriver: env.storageDriver,
      error: 'Database unavailable',
    });
  }
});

// Safe static media serving for local driver (and backwards compatibility for /uploads/* URLs)
app.get('/uploads/:filename', (req, res) => {
  const safePath = storageService.resolveSafePath(req.params.filename);
  if (!safePath || !fs.existsSync(safePath)) {
    return res.status(404).json({ error: 'File not found.' });
  }

  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Cache-Control', 'public, max-age=86400');

  if (req.query.download === '1') {
    const ext = path.extname(safePath);
    const rawName = typeof req.query.name === 'string' ? req.query.name : `download${ext}`;
    const cleanName = path.basename(rawName).replace(/[^a-zA-Z0-9._ -]/g, '_');
    return res.download(safePath, cleanName);
  }
  return res.sendFile(safePath);
});

// API routes
app.use('/api/auth', authRoutes);
app.use('/api/admin/uploads', uploadRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api', publicRouter);

// Backwards-compatible legacy contact endpoint
app.post('/send-email', contactRateLimiter, handleContactSubmission);

// Serve built frontend in production if present
const frontendDist = path.resolve(env.backendRoot, '../Frontend/dist');
if (env.isProd && fs.existsSync(frontendDist)) {
  app.use(express.static(frontendDist));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api/') || req.path.startsWith('/uploads/')) return next();
    res.sendFile(path.join(frontendDist, 'index.html'));
  });
}

app.use((req, res) => {
  res.status(404).json({ error: `Route not found: ${req.method} ${req.path}` });
});

app.use(errorHandler);

async function start() {
  // Ensure schema exists and initial portfolio content is seeded idempotently
  await runMigrations();
  await seedPortfolio();

  const server = app.listen(env.port, () => {
    console.log(`Portfolio API running at http://localhost:${env.port}`);
    console.log(`Database client: ${env.dbClient} | Storage driver: ${env.storageDriver}`);
    console.log(`Allowed frontend origins: ${env.allowedOrigins.join(', ')}`);
  });

  function shutdown() {
    server.close(async () => {
      await closeDb();
      process.exit(0);
    });
  }

  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

start().catch(async (err) => {
  console.error('[server] Failed to start:', err.message);
  await closeDb();
  process.exit(1);
});
