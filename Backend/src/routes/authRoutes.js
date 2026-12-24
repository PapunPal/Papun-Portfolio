const express = require('express');
const env = require('../config/env');
const { authService } = require('../services/authService');
const { requireAdmin, readSessionToken } = require('../middleware/auth');
const { loginRateLimiter } = require('../middleware/rateLimit');
const { loginSchema, changePasswordSchema, parseOrThrow } = require('../validation/schemas');
const { authRepository } = require('../repositories/authRepository');

const router = express.Router();

// Public status (only indicates whether setup is needed — never leaks emails/usernames)
router.get('/status', async (_req, res, next) => {
  try {
    res.json({
      setupRequired: !(await authService.hasAnyAdmin()),
    });
  } catch (err) {
    next(err);
  }
});

router.post('/login', loginRateLimiter, async (req, res, next) => {
  try {
    if (!(await authService.hasAnyAdmin())) {
      return res.status(409).json({
        error: 'No admin account has been configured yet. Run "npm run admin:setup" in the Backend folder first.',
        setupRequired: true,
      });
    }

    const { email, password } = parseOrThrow(loginSchema, req.body);
    const result = await authService.authenticate({
      email,
      password,
      ipAddress: req.ip,
      userAgent: req.headers['user-agent'],
    });

    if (!result) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    req.rateLimitReset?.();
    res.cookie(env.sessionCookieName, result.session.token, authService.getCookieOptions());
    return res.json({
      user: result.user,
      expiresAt: result.session.expiresAt,
    });
  } catch (err) {
    return next(err);
  }
});

router.post('/logout', async (req, res, next) => {
  try {
    const token = readSessionToken(req);
    if (token) {
      await authService.destroySession(token);
    }
    res.clearCookie(env.sessionCookieName, {
      httpOnly: true,
      sameSite: env.cookieSameSite,
      secure: env.cookieSecure,
      path: '/',
    });
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

router.get('/me', requireAdmin, async (req, res, next) => {
  try {
    const sessions = await authRepository.listUserSessions(req.admin.id);
    res.json({
      user: req.admin,
      activeSessions: sessions.map((s) => ({
        id: s.id,
        current: s.id === req.sessionId,
        ipAddress: s.ip_address,
        userAgent: s.user_agent,
        createdAt: s.created_at,
        expiresAt: s.expires_at,
      })),
    });
  } catch (err) {
    next(err);
  }
});

router.post('/change-password', requireAdmin, async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = parseOrThrow(changePasswordSchema, req.body);
    await authService.changePassword({
      userId: req.admin.id,
      currentPassword,
      newPassword,
      keepSessionId: req.sessionId,
    });
    res.json({ ok: true, message: 'Password updated. Other active sessions have been signed out.' });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
