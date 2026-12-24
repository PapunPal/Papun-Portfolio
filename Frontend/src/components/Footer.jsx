import { useState } from 'react';
import { Link } from 'react-router-dom';
import { FaArrowUp, FaGlobeAmericas, FaLock, FaMapMarkerAlt } from 'react-icons/fa';
import { portfolioApi } from '../lib/api';
import SocialIcon from './SocialIcon';

export default function Footer({ profile, socialLinks = [] }) {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState({ type: 'idle', text: '' });

  const handleSubscribe = async (e) => {
    e.preventDefault();
    if (!email.trim()) return;
    setStatus({ type: 'loading', text: '' });
    try {
      const res = await portfolioApi.subscribe(email.trim());
      setStatus({ type: 'success', text: res.message || 'Subscribed!' });
      setEmail('');
    } catch (err) {
      setStatus({ type: 'error', text: err.message || 'Could not subscribe.' });
    }
  };

  const brand = profile?.brandName || 'Papun';

  return (
    <footer className="relative z-10 overflow-hidden border-t border-white/[0.08] bg-[#03050a]">
      <div className="mx-auto max-w-7xl px-5 pt-16 sm:px-8 lg:px-12">
        <div className="grid gap-10 md:grid-cols-12 md:items-end">
          <div className="md:col-span-6">
            <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#f3d299]">
              Portfolio Edition {new Date().getFullYear()}
            </p>
            <p className="mt-3 max-w-md text-sm leading-relaxed text-slate-400 sm:text-[15px]">
              {profile?.footerTagline ||
                'Full-Stack Developer specializing in modern web applications and software.'}
            </p>
            {(profile?.location || profile?.availabilityBadge) && (
              <div className="mt-4 flex flex-wrap items-center gap-2.5 text-xs">
                {profile.location && (
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-white/[0.1] bg-white/[0.03] px-3 py-1 text-slate-200">
                    <FaMapMarkerAlt aria-hidden="true" className="h-3 w-3 text-[#f3d299]" />
                    {profile.location}
                  </span>
                )}
                {profile.availabilityBadge && (
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/25 bg-emerald-400/[0.07] px-3 py-1 text-emerald-200">
                    <FaGlobeAmericas
                      aria-hidden="true"
                      className="h-3 w-3 text-cyan-300 animate-spin-slow"
                    />
                    {profile.availabilityBadge}
                  </span>
                )}
              </div>
            )}
          </div>

          <div className="md:col-span-6">
            <p className="mb-3 font-mono text-[10px] uppercase tracking-[0.22em] text-slate-400">
              Occasional Notes &amp; Launches
            </p>
            <form onSubmit={handleSubscribe} className="flex flex-col gap-2.5 sm:flex-row">
              <label htmlFor="newsletter-email" className="sr-only">
                Email address
              </label>
              <input
                id="newsletter-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="flex-1 rounded-full border border-white/[0.12] bg-white/[0.03] px-5 py-3 text-sm text-white placeholder:text-slate-500 transition-colors focus:border-cyan-300/60 focus:outline-none"
              />
              <button
                type="submit"
                disabled={status.type === 'loading'}
                className="btn-primary whitespace-nowrap !rounded-full !px-6 !py-3"
              >
                {status.type === 'loading' ? 'Saving...' : 'Subscribe'}
              </button>
            </form>
            {status.text && (
              <p
                role="status"
                className={`mt-2.5 text-xs ${
                  status.type === 'error' ? 'text-rose-300' : 'text-emerald-300'
                }`}
              >
                {status.text}
              </p>
            )}
          </div>
        </div>

        {/* Oversized Subtle Architectural Wordmark */}
        <div
          aria-hidden="true"
          className="pointer-events-none mt-14 select-none overflow-hidden text-center"
        >
          <span className="block font-display text-[clamp(4.5rem,18vw,14rem)] font-bold uppercase leading-[0.82] tracking-[-0.06em] text-white/[0.035]">
            {brand}
            <span className="font-serif-editorial italic text-[#f3d299]/[0.08]">.</span>
          </span>
        </div>

        {/* Bottom Legal & Controls Bar */}
        <div className="mt-4 flex flex-col items-center justify-between gap-4 border-t border-white/[0.08] py-7 text-xs text-slate-400 sm:flex-row">
          <p>
            &copy; {new Date().getFullYear()} {profile?.fullName || 'Papun Pal'}. Crafted with
            precision.
          </p>

          <div className="flex items-center gap-4">
            {socialLinks.map((social) => (
              <a
                key={social.id}
                href={social.url}
                target={social.url.startsWith('mailto:') ? undefined : '_blank'}
                rel={social.url.startsWith('mailto:') ? undefined : 'noopener noreferrer'}
                aria-label={social.label}
                className="text-slate-400 transition-colors hover:text-cyan-300"
              >
                <SocialIcon platform={social.platform} className="h-4 w-4" />
              </a>
            ))}
          </div>

          <div className="flex items-center gap-2.5">
            <a
              href="#home"
              aria-label="Back to top"
              className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/[0.12] text-slate-300 transition-colors hover:border-cyan-300/60 hover:text-cyan-200"
            >
              <FaArrowUp className="h-3 w-3" />
            </a>
            <Link
              to="/admin"
              className="inline-flex items-center gap-1.5 rounded-full border border-white/[0.1] px-3.5 py-1.5 font-mono text-[10px] uppercase tracking-[0.16em] text-slate-400 transition-colors hover:border-cyan-300/40 hover:text-cyan-200"
            >
              <FaLock className="h-2.5 w-2.5" />
              Admin
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
