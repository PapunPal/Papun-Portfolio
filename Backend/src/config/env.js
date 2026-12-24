const path = require('node:path');
const dotenv = require('dotenv');

const BACKEND_ROOT = path.resolve(__dirname, '../..');
dotenv.config({ path: path.join(BACKEND_ROOT, '.env') });

function toInt(val, fallback) {
  const n = Number.parseInt(val, 10);
  return Number.isFinite(n) && n > 0 ? n : fallback;
}

function toBool(val, fallback = false) {
  if (val === undefined || val === null || val === '') return fallback;
  return ['true', '1', 'yes', 'on'].includes(String(val).toLowerCase());
}

const rawOrigins = process.env.FRONTEND_ORIGIN || 'http://localhost:5173,http://127.0.0.1:5173';
const allowedOrigins = rawOrigins
  .split(',')
  .map((o) => o.trim().replace(/\/+$/, ''))
  .filter(Boolean);

const env = {
  backendRoot: BACKEND_ROOT,
  nodeEnv: process.env.NODE_ENV || 'development',
  isProd: process.env.NODE_ENV === 'production',
  port: toInt(process.env.PORT, 5000),
  allowedOrigins,

  dbClient: (process.env.DATABASE_CLIENT || 'sqlite').toLowerCase(),
  dbPath: path.resolve(BACKEND_ROOT, process.env.DATABASE_PATH || './data/portfolio.db'),
  databaseUrl: process.env.DATABASE_URL || '',

  storageDriver: (process.env.STORAGE_DRIVER || 'local').toLowerCase(),
  uploadDir: path.resolve(BACKEND_ROOT, process.env.UPLOAD_DIR || './uploads'),
  maxImageBytes: toInt(process.env.MAX_IMAGE_MB, 5) * 1024 * 1024,
  maxFileBytes: toInt(process.env.MAX_FILE_MB, 10) * 1024 * 1024,

  supabaseUrl: (process.env.SUPABASE_URL || '').replace(/\/+$/, ''),
  supabaseServiceRoleKey: process.env.SUPABASE_SERVICE_ROLE_KEY || '',
  supabaseStorageBucket: process.env.SUPABASE_STORAGE_BUCKET || 'portfolio-media',

  sessionCookieName: process.env.SESSION_COOKIE_NAME || 'portfolio_admin_session',
  sessionTtlMs: toInt(process.env.SESSION_TTL_HOURS, 168) * 60 * 60 * 1000,
  cookieSecure: toBool(process.env.COOKIE_SECURE, process.env.NODE_ENV === 'production'),
  cookieSameSite: (() => {
    const isSecure = toBool(process.env.COOKIE_SECURE, process.env.NODE_ENV === 'production');
    const raw = (process.env.COOKIE_SAME_SITE || '').toLowerCase();
    if (raw === 'strict' || raw === 'lax') return raw;
    if (raw === 'none') return isSecure ? 'none' : 'lax';
    // Default to 'none' on HTTPS so cross-domain frontends (Vercel/Netlify -> Render) keep admin cookies
    return isSecure ? 'none' : 'lax';
  })(),
  loginRateLimitMax: toInt(process.env.LOGIN_RATE_LIMIT_MAX, 5),
  loginRateLimitWindowMs: toInt(process.env.LOGIN_RATE_LIMIT_WINDOW_MIN, 15) * 60 * 1000,

  emailUser: process.env.EMAIL_USER || '',
  emailPass: process.env.EMAIL_PASS || '',
  emailTo: process.env.EMAIL_TO || process.env.EMAIL_USER || '',
};

module.exports = env;
