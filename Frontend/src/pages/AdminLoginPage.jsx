import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FaArrowLeft, FaEye, FaEyeSlash, FaLock, FaTerminal } from 'react-icons/fa';
import { authApi } from '../lib/api';

export default function AdminLoginPage() {
  const navigate = useNavigate();
  const [setupRequired, setSetupRequired] = useState(false);
  const [checking, setChecking] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    document.title = 'Admin Sign In — Portfolio CMS';
    let mounted = true;
    (async () => {
      try {
        const [status, me] = await Promise.allSettled([authApi.status(), authApi.me()]);
        if (!mounted) return;
        if (me.status === 'fulfilled' && me.value?.user) {
          navigate('/admin', { replace: true });
          return;
        }
        if (status.status === 'fulfilled') {
          setSetupRequired(Boolean(status.value?.setupRequired));
        }
      } finally {
        if (mounted) setChecking(false);
      }
    })();
    return () => {
      mounted = false;
    };
  }, [navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await authApi.login({ email, password });
      navigate('/admin', { replace: true });
    } catch (err) {
      setError(err.message || 'Sign in failed.');
      if (err.data?.setupRequired) {
        setSetupRequired(true);
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#060910] bg-grid-mesh px-5 py-12">
      <div className="w-full max-w-md">
        <Link
          to="/"
          className="mb-6 inline-flex items-center gap-2 text-xs font-medium text-slate-400 transition-colors hover:text-cyan-300"
        >
          <FaArrowLeft className="h-3 w-3" />
          Back to Public Portfolio
        </Link>

        <div className="glass-panel rounded-3xl p-7 shadow-panel sm:p-8">
          <div className="mb-6 flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl border border-cyan-400/30 bg-cyan-400/10 text-cyan-300">
              <FaLock className="h-4 w-4" />
            </span>
            <div>
              <h1 className="font-display text-2xl font-bold text-white">Admin Studio</h1>
              <p className="text-xs text-slate-400">Sign in to manage your portfolio content</p>
            </div>
          </div>

          {checking ? (
            <div className="space-y-3 py-6">
              <div className="h-10 animate-pulse rounded-xl bg-slate-800/70" />
              <div className="h-10 animate-pulse rounded-xl bg-slate-800/70" />
            </div>
          ) : setupRequired ? (
            <div className="space-y-4 rounded-2xl border border-amber-400/30 bg-amber-500/10 p-5 text-sm text-amber-100">
              <div className="flex items-center gap-2 font-display font-semibold text-amber-200">
                <FaTerminal className="h-4 w-4" />
                First-Run Setup Required
              </div>
              <p className="text-xs leading-relaxed text-amber-100/90">
                For security, no default admin account or password exists. Create your own admin
                account from your terminal:
              </p>
              <pre className="overflow-x-auto rounded-xl bg-slate-950/90 p-3 font-mono text-xs text-cyan-300">
{`cd Backend
npm run admin:setup`}
              </pre>
              <p className="text-xs text-amber-100/80">
                Once created, refresh this page to sign in.
              </p>
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="btn-secondary w-full !text-xs"
              >
                Refresh Status
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label htmlFor="admin-email" className="label-text">
                  Email Address
                </label>
                <input
                  id="admin-email"
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="input-field"
                />
              </div>

              <div>
                <label htmlFor="admin-password" className="label-text">
                  Password
                </label>
                <div className="relative">
                  <input
                    id="admin-password"
                    type={showPassword ? 'text' : 'password'}
                    required
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    className="input-field pr-11"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
                  >
                    {showPassword ? <FaEyeSlash className="h-4 w-4" /> : <FaEye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              {error && (
                <p
                  role="alert"
                  className="rounded-xl border border-rose-500/40 bg-rose-950/60 px-3.5 py-2.5 text-sm text-rose-200"
                >
                  {error}
                </p>
              )}

              <button type="submit" disabled={submitting} className="btn-primary w-full !py-3">
                {submitting ? 'Signing in...' : 'Sign In'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
