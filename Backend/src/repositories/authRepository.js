const crypto = require('node:crypto');
const { getDb } = require('../db');

/**
 * Isolated authentication repository.
 * Keeping auth storage completely separate from portfolio content allows
 * swapping local auth for a hosted provider (Supabase Auth, Clerk, Auth0)
 * without touching portfolio queries or admin forms.
 */
const authRepository = {
  async countUsers() {
    const db = getDb();
    const row = await db.get('SELECT COUNT(*) AS count FROM admin_users');
    return row ? Number(row.count) : 0;
  },

  async findUserByEmail(email) {
    const db = getDb();
    return db.get('SELECT * FROM admin_users WHERE LOWER(email) = LOWER(?)', [email.trim()]);
  },

  async findUserById(id) {
    const db = getDb();
    return db.get(
      'SELECT id, email, display_name, role, created_at, updated_at, last_login_at FROM admin_users WHERE id = ?',
      [id]
    );
  },

  async findUserWithHashById(id) {
    const db = getDb();
    return db.get('SELECT * FROM admin_users WHERE id = ?', [id]);
  },

  async createUser({ email, displayName, passwordHash, role = 'owner' }) {
    const db = getDb();
    const now = new Date().toISOString();
    const id = crypto.randomUUID();
    await db.run(
      `INSERT INTO admin_users (id, email, display_name, password_hash, role, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [id, email.trim().toLowerCase(), displayName.trim(), passwordHash, role, now, now]
    );
    return this.findUserById(id);
  },

  async updatePasswordHash(userId, passwordHash) {
    const db = getDb();
    const now = new Date().toISOString();
    await db.run('UPDATE admin_users SET password_hash = ?, updated_at = ? WHERE id = ?', [
      passwordHash,
      now,
      userId,
    ]);
  },

  async updateLastLogin(userId) {
    const db = getDb();
    await db.run('UPDATE admin_users SET last_login_at = ? WHERE id = ?', [
      new Date().toISOString(),
      userId,
    ]);
  },

  async createSession({ userId, tokenHash, ipAddress, userAgent, expiresAt }) {
    const db = getDb();
    const id = crypto.randomUUID();
    const now = new Date().toISOString();
    await db.run(
      `INSERT INTO admin_sessions (id, user_id, token_hash, ip_address, user_agent, expires_at, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [id, userId, tokenHash, ipAddress || '', (userAgent || '').slice(0, 300), expiresAt, now]
    );
    return id;
  },

  async findValidSessionByTokenHash(tokenHash) {
    const db = getDb();
    const now = new Date().toISOString();
    return db.get(
      `SELECT s.id AS session_id, s.expires_at, s.created_at AS session_created_at,
              u.id, u.email, u.display_name, u.role, u.last_login_at
       FROM admin_sessions s
       JOIN admin_users u ON u.id = s.user_id
       WHERE s.token_hash = ? AND s.expires_at > ?`,
      [tokenHash, now]
    );
  },

  async deleteSessionByTokenHash(tokenHash) {
    const db = getDb();
    await db.run('DELETE FROM admin_sessions WHERE token_hash = ?', [tokenHash]);
  },

  async deleteUserSessions(userId, keepSessionId = null) {
    const db = getDb();
    if (keepSessionId) {
      await db.run('DELETE FROM admin_sessions WHERE user_id = ? AND id != ?', [userId, keepSessionId]);
    } else {
      await db.run('DELETE FROM admin_sessions WHERE user_id = ?', [userId]);
    }
  },

  async purgeExpiredSessions() {
    const db = getDb();
    await db.run('DELETE FROM admin_sessions WHERE expires_at <= ?', [new Date().toISOString()]);
  },

  async listUserSessions(userId) {
    const db = getDb();
    return db.all(
      'SELECT id, ip_address, user_agent, expires_at, created_at FROM admin_sessions WHERE user_id = ? AND expires_at > ? ORDER BY created_at DESC',
      [userId, new Date().toISOString()]
    );
  },
};

module.exports = { authRepository };
