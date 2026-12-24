import { useState } from 'react';
import { FaCheck, FaCopy, FaGlobeAmericas, FaMapMarkerAlt, FaPaperPlane, FaPhone } from 'react-icons/fa';
import { portfolioApi } from '../lib/api';
import SocialIcon from './SocialIcon';
import { MagneticButton, RevealBlock } from './motion/MotionPrimitives';

export default function Contact({ profile, socialLinks = [], section, index = '07' }) {
  const [formData, setFormData] = useState({ name: '', email: '', subject: '', message: '' });
  const [status, setStatus] = useState({ type: 'idle', text: '' });
  const [copied, setCopied] = useState(false);

  const handleChange = (e) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleCopyEmail = async () => {
    if (!profile?.email) return;
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      // Clipboard fallback ignored
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name.trim() || !formData.email.trim() || formData.message.trim().length < 5) {
      setStatus({ type: 'error', text: 'Please fill in your name, email, and a short message.' });
      return;
    }

    setStatus({ type: 'loading', text: 'Sending your message...' });
    try {
      const res = await portfolioApi.sendContact(formData);
      setStatus({ type: 'success', text: res.message || 'Message sent successfully!' });
      setFormData({ name: '', email: '', subject: '', message: '' });
    } catch (err) {
      setStatus({ type: 'error', text: err.message || 'Failed to send message. Please try again.' });
    }
  };

  return (
    <section id="contact" className="relative overflow-hidden py-24 sm:py-32">
      {/* Subtle finale ambient glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 left-1/2 h-[420px] w-[900px] -translate-x-1/2 rounded-full bg-gradient-to-t from-cyan-500/[0.12] via-emerald-400/[0.06] to-transparent blur-[130px]"
      />

      <div className="relative mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">
        {/* Dramatic Editorial Finale Header */}
        <RevealBlock className="mb-16">
          <div className="flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.22em]">
            <span className="text-[#f3d299]">{index}</span>
            <span className="h-px w-8 bg-white/20" aria-hidden="true" />
            <span className="text-cyan-300/90">{section?.eyebrow || 'Get in Touch'}</span>
          </div>

          <h2 className="mt-6 max-w-4xl font-display text-4xl font-semibold leading-[0.98] tracking-[-0.035em] text-white sm:text-6xl lg:text-7xl">
            {(() => {
              const titleText = section?.title || "Let's Build Something Extraordinary";
              const words = titleText.trim().split(/\s+/).filter(Boolean);
              if (words.length < 2) return titleText;
              const lead = words.slice(0, -1).join(' ');
              const tail = words[words.length - 1];
              return (
                <>
                  {lead}{' '}
                  <span className="font-serif-editorial font-normal italic text-gradient-champagne">
                    {tail}
                  </span>
                </>
              );
            })()}
          </h2>

          {section?.subtitle && (
            <p className="mt-6 max-w-xl text-base leading-relaxed text-slate-300/90 sm:text-lg">
              {section.subtitle}
            </p>
          )}
        </RevealBlock>

        <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
          {/* Left Direct Channels */}
          <RevealBlock className="flex flex-col justify-between gap-10 lg:col-span-5">
            <div className="space-y-8">
              {/* Oversized Interactive Email Copy CTA */}
              {profile?.email && (
                <div>
                  <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-slate-400">
                    Direct Email
                  </p>
                  <button
                    type="button"
                    onClick={handleCopyEmail}
                    className="group mt-3 flex w-full items-center justify-between gap-3 border-b border-white/15 pb-4 text-left transition-colors hover:border-cyan-300/70"
                  >
                    <span className="truncate font-display text-xl font-medium text-white transition-colors group-hover:text-cyan-200 sm:text-2xl">
                      {profile.email}
                    </span>
                    <span className="inline-flex flex-shrink-0 items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.04] px-3 py-1 font-mono text-[10px] uppercase tracking-[0.16em] text-slate-300 transition-colors group-hover:border-cyan-300/50 group-hover:text-cyan-200">
                      {copied ? (
                        <>
                          <FaCheck className="h-2.5 w-2.5 text-emerald-300" />
                          Copied
                        </>
                      ) : (
                        <>
                          <FaCopy className="h-2.5 w-2.5" />
                          Copy
                        </>
                      )}
                    </span>
                  </button>
                </div>
              )}

              <div className="divide-y divide-white/[0.08]">
                {profile?.phone && (
                  <div className="flex items-center justify-between gap-4 py-4">
                    <span className="flex items-center gap-2.5 font-mono text-[11px] uppercase tracking-[0.2em] text-slate-400">
                      <FaPhone className="h-3 w-3 text-emerald-300" />
                      Phone
                    </span>
                    <a
                      href={`tel:${profile.phone}`}
                      className="text-sm font-medium text-white transition-colors hover:text-emerald-300"
                    >
                      {profile.phone}
                    </a>
                  </div>
                )}

                {profile?.location && (
                  <div className="flex items-center justify-between gap-4 py-4">
                    <span className="flex items-center gap-2.5 font-mono text-[11px] uppercase tracking-[0.2em] text-slate-400">
                      <FaMapMarkerAlt aria-hidden="true" className="h-3 w-3 text-[#f3d299]" />
                      Based In
                    </span>
                    <span className="text-right text-sm font-medium text-white">
                      {profile.location}
                    </span>
                  </div>
                )}

                {profile?.availabilityBadge && (
                  <div className="flex items-center justify-between gap-4 py-4">
                    <span className="flex items-center gap-2.5 font-mono text-[11px] uppercase tracking-[0.2em] text-slate-400">
                      <FaGlobeAmericas
                        aria-hidden="true"
                        className="h-3.5 w-3.5 text-cyan-300 animate-spin-slow"
                      />
                      Relocation
                    </span>
                    <span className="text-right text-sm font-medium text-emerald-200">
                      {profile.availabilityBadge}
                    </span>
                  </div>
                )}
              </div>
            </div>

            {socialLinks.length > 0 && (
              <div>
                <p className="mb-4 font-mono text-[10px] uppercase tracking-[0.22em] text-slate-400">
                  Elsewhere Online
                </p>
                <div className="flex flex-wrap gap-2.5">
                  {socialLinks.map((social) => (
                    <MagneticButton key={social.id} strength={0.2}>
                      <a
                        href={social.url}
                        target={social.url.startsWith('mailto:') ? undefined : '_blank'}
                        rel={social.url.startsWith('mailto:') ? undefined : 'noopener noreferrer'}
                        className="inline-flex items-center gap-2 rounded-full border border-white/[0.12] bg-white/[0.03] px-4 py-2 text-xs font-medium text-slate-200 backdrop-blur-md transition-all duration-300 hover:border-cyan-300/60 hover:bg-cyan-400/10 hover:text-cyan-200"
                      >
                        <SocialIcon platform={social.platform} className="h-3.5 w-3.5" />
                        {social.label}
                      </a>
                    </MagneticButton>
                  ))}
                </div>
              </div>
            )}
          </RevealBlock>

          {/* Right Studio Underline Form */}
          <RevealBlock delay={0.1} className="lg:col-span-7">
            <form
              onSubmit={handleSubmit}
              className="studio-surface space-y-7 rounded-[2rem] p-7 sm:p-10"
            >
              <div className="grid gap-7 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="contact-name"
                    className="block font-mono text-[10px] uppercase tracking-[0.22em] text-cyan-300/90"
                  >
                    01 / Your Name
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    name="name"
                    required
                    value={formData.name}
                    onChange={handleChange}
                    placeholder="Alex Sharma"
                    className="studio-input"
                  />
                </div>

                <div>
                  <label
                    htmlFor="contact-email"
                    className="block font-mono text-[10px] uppercase tracking-[0.22em] text-cyan-300/90"
                  >
                    02 / Email Address
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    name="email"
                    required
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="you@example.com"
                    className="studio-input"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="contact-subject"
                  className="block font-mono text-[10px] uppercase tracking-[0.22em] text-cyan-300/90"
                >
                  03 / Subject (Optional)
                </label>
                <input
                  id="contact-subject"
                  type="text"
                  name="subject"
                  value={formData.subject}
                  onChange={handleChange}
                  placeholder="Project inquiry, collaboration, or full-time role"
                  className="studio-input"
                />
              </div>

              <div>
                <label
                  htmlFor="contact-message"
                  className="block font-mono text-[10px] uppercase tracking-[0.22em] text-cyan-300/90"
                >
                  04 / Your Message
                </label>
                <textarea
                  id="contact-message"
                  name="message"
                  required
                  rows={4}
                  value={formData.message}
                  onChange={handleChange}
                  placeholder="Tell me about what you're building or how I can help..."
                  className="studio-input resize-y"
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
                <MagneticButton strength={0.22}>
                  <button
                    type="submit"
                    disabled={status.type === 'loading'}
                    className="inline-flex items-center gap-2.5 rounded-full bg-gradient-to-r from-cyan-300 via-cyan-400 to-emerald-300 px-8 py-3.5 text-sm font-semibold text-slate-950 shadow-[0_0_40px_-10px_rgba(34,211,238,0.65)] transition-all duration-300 hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    <FaPaperPlane className="h-3.5 w-3.5" />
                    {status.type === 'loading' ? 'Sending...' : 'Send Message'}
                  </button>
                </MagneticButton>

                {status.text && (
                  <p
                    role="status"
                    aria-live="polite"
                    className={`text-sm font-medium ${
                      status.type === 'error'
                        ? 'text-rose-300'
                        : status.type === 'success'
                          ? 'text-emerald-300'
                          : 'text-cyan-300'
                    }`}
                  >
                    {status.text}
                  </p>
                )}
              </div>
            </form>
          </RevealBlock>
        </div>
      </div>
    </section>
  );
}
