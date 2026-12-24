const env = require('../config/env');
const { authService } = require('../services/authService');

function readSessionToken(req) {
  return req.cookies?.[env.sessionCookieName] || null;
}

async function requireAdmin(req, res, next) {
  try {
    const token = readSessionToken(req);
    const session = await authService.getSessionFromToken(token);
    if (!session) {
      return res.status(401).json({ error: 'Authentication required. Please sign in.' });
    }
    req.admin = session.user;
    req.sessionId = session.sessionId;
    req.sessionToken = token;
    return next();
  } catch (err) {
    return next(err);
  }
}

/**
 * Lightweight CSRF protection for cookie-authenticated state-changing requests.
 * Rejects cross-origin browser requests not matching FRONTEND_ORIGIN.
 */
function csrfOriginGuard(req, res, next) {
  if (['GET', 'HEAD', 'OPTIONS'].includes(req.method)) return next();

  const origin = req.headers.origin;
  if (origin) {
    const normalized = origin.replace(/\/+$/, '');
    const isAllowed = env.allowedOrigins.includes(normalized);
    if (!isAllowed) {
      return res.status(403).json({ error: 'Blocked cross-origin request.' });
    }
  }
  return next();
}

module.exports = { requireAdmin, csrfOriginGuard, readSessionToken };
