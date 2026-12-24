const env = require('../config/env');

function createRateLimiter({ windowMs, max, keyFn, message }) {
  const buckets = new Map();

  // Periodically prune stale entries so memory stays bounded
  const timer = setInterval(() => {
    const now = Date.now();
    for (const [k, entry] of buckets.entries()) {
      if (entry.resetAt <= now) {
        buckets.delete(k);
      }
    }
  }, Math.min(windowMs, 5 * 60 * 1000));
  timer.unref?.();

  return function rateLimit(req, res, next) {
    const key = keyFn ? keyFn(req) : req.ip || 'unknown';
    const now = Date.now();
    let entry = buckets.get(key);

    if (!entry || entry.resetAt <= now) {
      entry = { count: 0, resetAt: now + windowMs };
      buckets.set(key, entry);
    }

    if (entry.count >= max) {
      const retryAfterSec = Math.ceil((entry.resetAt - now) / 1000);
      res.setHeader('Retry-After', String(retryAfterSec));
      return res.status(429).json({
        error: message || `Too many attempts. Please try again in ${Math.ceil(retryAfterSec / 60)} minute(s).`,
        retryAfterSec,
      });
    }

    entry.count += 1;
    req.rateLimitReset = () => buckets.delete(key);
    return next();
  };
}

const loginRateLimiter = createRateLimiter({
  windowMs: env.loginRateLimitWindowMs,
  max: env.loginRateLimitMax,
  keyFn: (req) => `${req.ip || 'local'}::${String(req.body?.email || '').toLowerCase()}`,
  message: 'Too many failed sign-in attempts. Please wait a few minutes before trying again.',
});

const contactRateLimiter = createRateLimiter({
  windowMs: 10 * 60 * 1000,
  max: 8,
  keyFn: (req) => req.ip || 'local',
  message: 'Too many messages sent recently. Please try again shortly.',
});

module.exports = { createRateLimiter, loginRateLimiter, contactRateLimiter };
