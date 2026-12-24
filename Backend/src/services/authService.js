const crypto = require('node:crypto');
const env = require('../config/env');
const { authRepository } = require('../repositories/authRepository');

const SCRYPT_PARAMS = { N: 16384, r: 8, p: 1, keylen: 64 };

function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, SCRYPT_PARAMS.keylen, {
    N: SCRYPT_PARAMS.N,
    r: SCRYPT_PARAMS.r,
    p: SCRYPT_PARAMS.p,
  });
  return `scrypt$${SCRYPT_PARAMS.N}$${SCRYPT_PARAMS.r}$${SCRYPT_PARAMS.p}$${salt}$${derived.toString('hex')}`;
}

function verifyPassword(password, storedHash) {
  if (!password || !storedHash || typeof storedHash !== 'string') return false;
  const parts = storedHash.split('$');
  if (parts.length !== 6 || parts[0] !== 'scrypt') return false;

  const N = Number.parseInt(parts[1], 10);
  const r = Number.parseInt(parts[2], 10);
  const p = Number.parseInt(parts[3], 10);
  const salt = parts[4];
  const expectedHex = parts[5];

  if (!N || !r || !p || !salt || !expectedHex) return false;
  const expected = Buffer.from(expectedHex, 'hex');
  const derived = crypto.scryptSync(password, salt, expected.length, { N, r, p });
  if (derived.length !== expected.length) return false;
  return crypto.timingSafeEqual(derived, expected);
}

function hashSessionToken(token) {
  return crypto.createHash('sha256').update(token).digest('hex');
}

function validatePasswordStrength(password) {
  if (typeof password !== 'string' || password.length < 10) {
    return 'Password must be at least 10 characters long.';
  }
  const hasLetter = /[a-zA-Z]/.test(password);
  const hasNumber = /\d/.test(password);
  if (!hasLetter || !hasNumber) {
    return 'Password must contain at least one letter and one number.';
  }
  return null;
}

const authService = {
  hashPassword,
  verifyPassword,
  validatePasswordStrength,

  async hasAnyAdmin() {
    return (await authRepository.countUsers()) > 0;
  },

  async createSession(userId, { ipAddress, userAgent } = {}) {
    await authRepository.purgeExpiredSessions();
    const token = crypto.randomBytes(32).toString('base64url');
    const tokenHash = hashSessionToken(token);
    const expiresAt = new Date(Date.now() + env.sessionTtlMs).toISOString();
    const sessionId = await authRepository.createSession({
      userId,
      tokenHash,
      ipAddress,
      userAgent,
      expiresAt,
    });
    return { token, sessionId, expiresAt };
  },

  async authenticate({ email, password, ipAddress, userAgent }) {
    const user = await authRepository.findUserByEmail(email);
    if (!user) {
      // Mitigate simple timing differences
      crypto.scryptSync('dummy-password-check', '0000000000000000', 64, { N: 16384, r: 8, p: 1 });
      return null;
    }

    const ok = verifyPassword(password, user.password_hash);
    if (!ok) return null;

    await authRepository.updateLastLogin(user.id);
    const session = await this.createSession(user.id, { ipAddress, userAgent });
    return {
      session,
      user: {
        id: user.id,
        email: user.email,
        displayName: user.display_name,
        role: user.role,
        lastLoginAt: new Date().toISOString(),
      },
    };
  },

  async getSessionFromToken(token) {
    if (!token || typeof token !== 'string') return null;
    const tokenHash = hashSessionToken(token);
    const row = await authRepository.findValidSessionByTokenHash(tokenHash);
    if (!row) return null;
    return {
      sessionId: row.session_id,
      expiresAt: row.expires_at,
      user: {
        id: row.id,
        email: row.email,
        displayName: row.display_name,
        role: row.role,
        lastLoginAt: row.last_login_at,
      },
    };
  },

  async destroySession(token) {
    if (!token) return;
    await authRepository.deleteSessionByTokenHash(hashSessionToken(token));
  },

  async changePassword({ userId, currentPassword, newPassword, keepSessionId }) {
    const user = await authRepository.findUserWithHashById(userId);
    if (!user) {
      const err = new Error('User not found.');
      err.status = 404;
      throw err;
    }

    if (!verifyPassword(currentPassword, user.password_hash)) {
      const err = new Error('Current password is incorrect.');
      err.status = 400;
      throw err;
    }

    const strengthError = validatePasswordStrength(newPassword);
    if (strengthError) {
      const err = new Error(strengthError);
      err.status = 400;
      throw err;
    }

    await authRepository.updatePasswordHash(userId, hashPassword(newPassword));
    // Revoke other active sessions after password change
    await authRepository.deleteUserSessions(userId, keepSessionId);
  },

  getCookieOptions() {
    return {
      httpOnly: true,
      sameSite: env.cookieSameSite,
      secure: env.cookieSecure,
      path: '/',
      maxAge: env.sessionTtlMs,
    };
  },
};

module.exports = { authService };
