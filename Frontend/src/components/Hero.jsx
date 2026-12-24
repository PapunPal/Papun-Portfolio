import { useRef } from 'react';
import { motion, useMotionTemplate, useMotionValue, useScroll, useTransform } from 'framer-motion';
import { FaArrowDown, FaArrowRight, FaDownload, FaExternalLinkAlt, FaGlobeAmericas, FaMapMarkerAlt } from 'react-icons/fa';
import { resolveAssetUrl } from '../lib/api';
import SocialIcon from './SocialIcon';
import {
  EDITORIAL_EASE,
  MagneticButton,
  MarqueeRibbon,
  TextMaskReveal,
} from './motion/MotionPrimitives';

function splitHeadline(headline = '') {
  const parts = headline.trim().split(/\s+/).filter(Boolean);
  if (parts.length <= 1) return { lead: headline, accent: '' };
  const pivot = Math.ceil(parts.length / 2);
  return {
    lead: parts.slice(0, pivot).join(' '),
    accent: parts.slice(pivot).join(' '),
  };
}

export default function Hero({ profile, socialLinks = [], skills = [] }) {
  const sectionRef = useRef(null);
  const pointerX = useMotionValue(50);
  const pointerY = useMotionValue(30);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end start'],
  });

  const portraitY = useTransform(scrollYProgress, [0, 1], [0, 64]);
  const portraitScale = useTransform(scrollYProgress, [0, 1], [1, 1.06]);
  const ringRotate = useTransform(scrollYProgress, [0, 1], [0, 40]);

  const spotlight = useMotionTemplate`radial-gradient(680px circle at ${pointerX}% ${pointerY}%, rgba(34, 211, 238, 0.13), transparent 62%)`;

  if (!profile) return null;

  const isLocalResume = profile.resumeUrl && profile.resumeUrl.startsWith('/uploads/');
  const resumeHref = isLocalResume
    ? `${resolveAssetUrl(profile.resumeUrl)}?download=1&name=${encodeURIComponent(
        profile.resumeFilename || 'resume.pdf'
      )}`
    : resolveAssetUrl(profile.resumeUrl);

  const heroImage = resolveAssetUrl(profile.heroImageUrl);
  const stats = Array.isArray(profile.stats) ? profile.stats : [];
  const { lead: headlineLead, accent: headlineAccent } = splitHeadline(profile.headline || '');

  const marqueeItems =
    skills.length > 0
      ? skills.slice(0, 14).map((s) => s.title)
      : ['Full-Stack Engineering', 'React.js', 'Node.js', 'PostgreSQL', 'Clean Architecture'];

  const handlePointerMove = (e) => {
    if (!sectionRef.current) return;
    const rect = sectionRef.current.getBoundingClientRect();
    pointerX.set(((e.clientX - rect.left) / rect.width) * 100);
    pointerY.set(((e.clientY - rect.top) / rect.height) * 100);
  };

  return (
    <section
      id="home"
      ref={sectionRef}
      onPointerMove={handlePointerMove}
      className="relative flex min-h-[100svh] flex-col justify-between overflow-hidden pt-24 sm:pt-28"
    >
      {/* Dynamic pointer-reactive spotlight */}
      <motion.div
        aria-hidden="true"
        style={{ background: spotlight }}
        className="pointer-events-none absolute inset-0"
      />

      {/* Ambient drifting aurora orbs */}
      <div
        aria-hidden="true"
        className="animate-aurora-drift pointer-events-none absolute -top-40 left-[12%] h-[520px] w-[520px] rounded-full bg-cyan-500/[0.11] blur-[120px]"
      />
      <div
        aria-hidden="true"
        className="animate-aurora-drift pointer-events-none absolute right-[4%] top-[24%] h-[420px] w-[420px] rounded-full bg-emerald-400/[0.08] blur-[130px]"
        style={{ animationDelay: '-6s' }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-16 left-1/2 h-[320px] w-[760px] -translate-x-1/2 rounded-full bg-[#f3d299]/[0.045] blur-[140px]"
      />

      {/* Subtle hero focal content */}
      <div className="relative mx-auto grid w-full max-w-7xl flex-1 items-center gap-14 px-5 pb-14 pt-6 sm:px-8 lg:grid-cols-12 lg:gap-8 lg:px-12 lg:pb-20">
        {/* Left Editorial Typography Column */}
        <div className="relative z-10 lg:col-span-7">
          {/* Top metadata row */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: EDITORIAL_EASE }}
            className="mb-8 flex flex-wrap items-center gap-3"
          >
            {profile.availabilityBadge && (
              <div className="inline-flex items-center gap-2.5 rounded-full border border-emerald-400/30 bg-emerald-400/[0.08] px-4 py-1.5 text-xs font-medium text-emerald-200 backdrop-blur-md">
                <span className="relative flex h-2 w-2 flex-shrink-0">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
                </span>
                <FaGlobeAmericas
                  aria-hidden="true"
                  className="h-3.5 w-3.5 flex-shrink-0 text-cyan-300 animate-spin-slow"
                />
                <span>{profile.availabilityBadge}</span>
              </div>
            )}
            {profile.location && (
              <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-3.5 py-1.5 font-mono text-[11px] uppercase tracking-[0.16em] text-slate-300 backdrop-blur-md">
                <FaMapMarkerAlt aria-hidden="true" className="h-3 w-3 flex-shrink-0 text-[#f3d299]" />
                {profile.location}
              </span>
            )}
          </motion.div>

          {/* Expressive Giant Headline */}
          <h1 className="font-display font-semibold tracking-[-0.04em] text-white">
            <TextMaskReveal delay={0.08}>
              <span className="block text-[clamp(3.15rem,8.4vw,6.8rem)] leading-[0.94] text-gradient-aurora">
                {profile.fullName}
              </span>
            </TextMaskReveal>

            <TextMaskReveal delay={0.22} className="mt-4">
              <span className="block text-[clamp(1.65rem,3.6vw,3.15rem)] font-medium leading-[1.08] tracking-[-0.025em] text-slate-200">
                {headlineLead}{' '}
                {headlineAccent && (
                  <span className="font-serif-editorial font-normal italic text-gradient-champagne">
                    {headlineAccent}
                  </span>
                )}
              </span>
            </TextMaskReveal>
          </h1>

          {/* Refined Subheadline */}
          {profile.subheadline && (
            <motion.p
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.72, delay: 0.36, ease: EDITORIAL_EASE }}
              className="mt-7 max-w-xl text-base leading-[1.7] text-slate-300/90 sm:text-[18px]"
            >
              {profile.subheadline}
            </motion.p>
          )}

          {/* Magnetic CTA Row */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.72, delay: 0.48, ease: EDITORIAL_EASE }}
            className="mt-10 flex flex-wrap items-center gap-3.5"
          >
            <MagneticButton strength={0.25}>
              <a
                href="#projects"
                className="group inline-flex items-center gap-2.5 rounded-full bg-gradient-to-r from-cyan-300 via-cyan-400 to-emerald-300 px-7 py-3.5 text-sm font-semibold text-slate-950 shadow-[0_0_45px_-10px_rgba(34,211,238,0.65)] transition-all duration-300 hover:brightness-110"
              >
                Explore Selected Work
                <FaArrowRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1" />
              </a>
            </MagneticButton>

            <MagneticButton strength={0.2}>
              <a
                href="#contact"
                className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.04] px-6 py-3.5 text-sm font-medium text-white backdrop-blur-md transition-all duration-300 hover:border-cyan-300/50 hover:bg-white/[0.08]"
              >
                Let&apos;s Talk
              </a>
            </MagneticButton>

            {resumeHref && (
              <MagneticButton strength={0.18}>
                <a
                  href={resumeHref}
                  target={isLocalResume ? undefined : '_blank'}
                  rel={isLocalResume ? undefined : 'noopener noreferrer'}
                  download={isLocalResume ? profile.resumeFilename || 'resume.pdf' : undefined}
                  className="inline-flex items-center gap-2 rounded-full border border-white/10 px-5 py-3.5 font-mono text-xs uppercase tracking-[0.16em] text-slate-300 transition-colors duration-300 hover:border-[#f3d299]/50 hover:text-[#f3d299]"
                >
                  {isLocalResume ? (
                    <FaDownload className="h-3 w-3" />
                  ) : (
                    <FaExternalLinkAlt className="h-2.5 w-2.5" />
                  )}
                  Resume
                </a>
              </MagneticButton>
            )}
          </motion.div>

          {/* Bottom social dock + scroll cue */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.7, delay: 0.62 }}
            className="mt-11 flex flex-wrap items-center gap-6"
          >
            {socialLinks.length > 0 && (
              <div className="flex items-center gap-2">
                {socialLinks.map((social) => (
                  <MagneticButton key={social.id} strength={0.3}>
                    <a
                      href={social.url}
                      target={social.url.startsWith('mailto:') ? undefined : '_blank'}
                      rel={social.url.startsWith('mailto:') ? undefined : 'noopener noreferrer'}
                      aria-label={social.label}
                      title={social.label}
                      className="flex h-10 w-10 items-center justify-center rounded-full border border-white/[0.1] bg-white/[0.03] text-slate-300 backdrop-blur-md transition-all duration-300 hover:border-cyan-300/60 hover:bg-cyan-400/10 hover:text-cyan-200"
                    >
                      <SocialIcon platform={social.platform} className="h-4 w-4" />
                    </a>
                  </MagneticButton>
                ))}
              </div>
            )}

            <a
              href="#about"
              className="hidden items-center gap-2 font-mono text-[11px] uppercase tracking-[0.22em] text-slate-400 transition-colors hover:text-cyan-300 sm:inline-flex"
            >
              <motion.span
                animate={{ y: [0, 4, 0] }}
                transition={{ duration: 1.9, repeat: Infinity, ease: 'easeInOut' }}
              >
                <FaArrowDown className="h-3 w-3 text-cyan-300" />
              </motion.span>
              Scroll to explore
            </a>
          </motion.div>
        </div>

        {/* Right Sculpted Portrait Composition */}
        <div className="relative lg:col-span-5">
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 24 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.95, delay: 0.18, ease: EDITORIAL_EASE }}
            style={{ y: portraitY }}
            className="relative mx-auto max-w-[390px] lg:ml-auto lg:mr-0"
          >
            {/* Subtle orbital dashed ring */}
            <motion.div
              aria-hidden="true"
              style={{ rotate: ringRotate }}
              className="pointer-events-none absolute -inset-8 hidden rounded-full border border-dashed border-cyan-300/15 sm:block"
            >
              <span className="absolute -top-1.5 left-1/2 h-3 w-3 -translate-x-1/2 rounded-full bg-cyan-300/80 shadow-[0_0_20px_rgba(34,211,238,0.9)]" />
            </motion.div>

            {/* Architectural offset backdrop plate */}
            <div
              aria-hidden="true"
              className="absolute -bottom-4 -right-4 top-5 left-5 rounded-[2.2rem] border border-[#f3d299]/20 bg-gradient-to-br from-cyan-400/[0.08] via-transparent to-[#f3d299]/[0.06]"
            />

            {/* Main sculpted image frame */}
            <div className="studio-surface relative overflow-hidden rounded-[2rem] p-2.5">
              {/* Top tiny frame coordinate chrome */}
              <div className="mb-2 flex items-center justify-between px-2 font-mono text-[10px] uppercase tracking-[0.2em] text-slate-400">
                <span className="flex items-center gap-1.5">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                  Live Portfolio
                </span>
                <span>VOL. {new Date().getFullYear()}</span>
              </div>

              <div className="relative aspect-[4/5] w-full overflow-hidden rounded-[1.5rem] bg-[#0a101d]">
                {heroImage ? (
                  <motion.img
                    style={{ scale: portraitScale }}
                    src={heroImage}
                    alt={profile.fullName}
                    className="h-full w-full object-cover object-top"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-slate-800 to-slate-950 font-serif-editorial text-7xl italic text-cyan-200/70">
                    {profile.fullName?.slice(0, 1) || 'P'}
                  </div>
                )}

                {/* Cinematic vignette */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#04070d]/85 via-transparent to-transparent"
                />

                {/* Corner editorial crosshairs */}
                <span aria-hidden="true" className="absolute left-3.5 top-3.5 h-3.5 w-3.5 border-l border-t border-white/50" />
                <span aria-hidden="true" className="absolute right-3.5 top-3.5 h-3.5 w-3.5 border-r border-t border-white/50" />

                {/* Floating name watermark inside frame bottom */}
                <div className="absolute inset-x-4 bottom-4 flex items-end justify-between gap-2">
                  <div>
                    <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-cyan-300">
                      {profile.brandName || 'Papun'} Studio
                    </p>
                    <p className="font-serif-editorial text-2xl italic leading-none text-white">
                      Craft &amp; Code
                    </p>
                  </div>
                  <span className="rounded-full border border-white/20 bg-black/45 px-2.5 py-1 font-mono text-[10px] text-white/90 backdrop-blur-md">
                    {skills.length || '10'}+ Tools
                  </span>
                </div>
              </div>

              {/* Integrated Stat Strip */}
              {stats.length > 0 && (
                <div className="mt-2.5 grid grid-cols-3 divide-x divide-white/[0.08] rounded-[1.2rem] border border-white/[0.07] bg-[#04070d]/70 py-3">
                  {stats.slice(0, 3).map((st, idx) => (
                    <div key={`${st.label}-${idx}`} className="px-2 text-center">
                      <div className="font-display text-xl font-semibold tracking-tight text-gradient-aurora sm:text-2xl">
                        {st.value}
                      </div>
                      <div className="mt-0.5 text-[10px] font-medium uppercase tracking-[0.12em] text-slate-400">
                        {st.label}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </motion.div>
        </div>
      </div>

      {/* Bottom Dynamic Skills Marquee Ribbon */}
      <MarqueeRibbon items={marqueeItems} className="relative z-10" />
    </section>
  );
}
