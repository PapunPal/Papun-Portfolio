import { useState } from 'react';
import { FaKey, FaShieldAlt, FaSignOutAlt } from 'react-icons/fa';
import { authApi } from '../../lib/api';

export default function SecurityPanel({ admin, sessions = [], onToast, onLogout, onRefresh }) {
  const [form, setForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (form.newPassword.length < 10) {
      setError('New password must be at least 10 characters long.');
      return;
    }
    if (form.newPassword !== form.confirmPassword) {
      setError('New passwords do not match.');
      return;
    }

    setSaving(true);
    try {
      const res = await authApi.changePassword({
        currentPassword: form.currentPassword,
        newPassword: form.newPassword,
      });
      setForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
      onToast?.({ type: 'success', message: res.message || 'Password updated.' });
      onRefresh?.();
    } catch (err) {
      setError(err.message || 'Could not change password.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-2xl font-bold text-white">Security &amp; Account</h2>
        <p className="mt-1 text-sm text-slate-400">
          Authentication is isolated from portfolio content so you can switch auth providers later.
        </p>
      </div>

      <div className="glass-panel rounded-2xl p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-wider text-cyan-300">
              Signed In As
            </p>
            <h3 className="mt-1 font-display text-lg font-bold text-white">
              {admin?.displayName || 'Admin'}
            </h3>
            <p className="break-all text-sm text-slate-400">{admin?.email}</p>
          </div>
          <button type="button" onClick={onLogout} className="btn-secondary self-start sm:self-auto">
            <FaSignOutAlt className="h-3.5 w-3.5" />
            Sign Out
          </button>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="glass-panel max-w-xl space-y-4 rounded-2xl p-6">
        <h3 className="flex items-center gap-2 font-display text-lg font-semibold text-white">
          <FaKey className="h-4 w-4 text-cyan-400" />
          Change Password
        </h3>

        <div>
          <label htmlFor="sec-cur" className="label-text">
            Current Password
          </label>
          <input
            id="sec-cur"
            type="password"
            required
            autoComplete="current-password"
            value={form.currentPassword}
            onChange={(e) => setForm((p) => ({ ...p, currentPassword: e.target.value }))}
            className="input-field"
          />
        </div>
        <div>
          <label htmlFor="sec-new" className="label-text">
            New Password (min 10 chars, letters + numbers)
          </label>
          <input
            id="sec-new"
            type="password"
            required
            autoComplete="new-password"
            value={form.newPassword}
            onChange={(e) => setForm((p) => ({ ...p, newPassword: e.target.value }))}
            className="input-field"
          />
        </div>
        <div>
          <label htmlFor="sec-confirm" className="label-text">
            Confirm New Password
          </label>
          <input
            id="sec-confirm"
            type="password"
            required
            autoComplete="new-password"
            value={form.confirmPassword}
            onChange={(e) => setForm((p) => ({ ...p, confirmPassword: e.target.value }))}
            className="input-field"
          />
        </div>

        {error && (
          <p role="alert" className="rounded-xl border border-rose-500/40 bg-rose-950/50 px-3.5 py-2.5 text-sm text-rose-200">
            {error}
          </p>
        )}

        <button type="submit" disabled={saving} className="btn-primary">
          {saving ? 'Updating...' : 'Update Password'}
        </button>

        <p className="text-xs text-slate-500">
          Forgot your password locally? Run{' '}
          <code className="rounded bg-slate-900 px-1.5 py-0.5 font-mono text-cyan-300">
            npm run admin:reset-password
          </code>{' '}
          inside the <code className="font-mono text-slate-300">Backend</code> directory.
        </p>
      </form>

      <div className="glass-panel rounded-2xl p-6">
        <h3 className="flex items-center gap-2 font-display text-lg font-semibold text-white">
          <FaShieldAlt className="h-4 w-4 text-emerald-400" />
          Active Sessions ({sessions.length})
        </h3>
        <div className="mt-4 space-y-2.5">
          {sessions.map((s) => (
            <div
              key={s.id}
              className="flex flex-col justify-between gap-2 rounded-xl border border-slate-800 bg-slate-950/60 px-4 py-3 text-xs sm:flex-row sm:items-center"
            >
              <div className="min-w-0 flex-1">
                <p
                  title={s.userAgent || 'Browser session'}
                  className="truncate font-mono text-slate-200"
                >
                  {s.userAgent || 'Browser session'}
                  {s.current && (
                    <span className="ml-2 rounded-full bg-emerald-400/15 px-2 py-0.5 text-[10px] text-emerald-300">
                      Current
                    </span>
                  )}
                </p>
                <p className="mt-0.5 text-slate-500">
                  Signed in {new Date(s.createdAt).toLocaleString()}
                </p>
              </div>
              <span className="flex-shrink-0 whitespace-nowrap font-mono text-[10px] text-slate-500">
                Expires {new Date(s.expiresAt).toLocaleDateString()}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
