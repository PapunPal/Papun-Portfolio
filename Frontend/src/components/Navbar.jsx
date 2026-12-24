import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { FaArrowUpRightFromSquare } from 'react-icons/fa6';
import { HiMenuAlt3, HiX } from 'react-icons/hi';
import { EDITORIAL_EASE, MagneticButton } from './motion/MotionPrimitives';

export default function Navbar({ brandName = 'Papun', navItems = [] }) {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [activeHref, setActiveHref] = useState('#home');

  const regularLinks = useMemo(() => navItems.filter((item) => !item.isCta), [navItems]);
  const ctaLink = useMemo(() => navItems.find((item) => item.isCta), [navItems]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 28);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Scroll spy to drive the sliding nav pill
  useEffect(() => {
    const ids = regularLinks
      .map((l) => (l.href?.startsWith('#') ? l.href.slice(1) : null))
      .filter(Boolean);
    if (!ids.length) return undefined;

    const elements = ids.map((id) => document.getElementById(id)).filter(Boolean);
    if (!elements.length) return undefined;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]?.target?.id) {
          setActiveHref(`#${visible[0].target.id}`);
        }
      },
      { rootMargin: '-28% 0px -52% 0px', threshold: [0.1, 0.35, 0.65] }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [regularLinks]);

  // Lock body scroll when mobile drawer is open
  useEffect(() => {
    if (!open) return undefined;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKey);
    };
  }, [open]);

  return (
    <>
      <header className="fixed inset-x-0 top-0 z-40 px-4 pt-4 sm:px-6 sm:pt-5">
        <nav
          aria-label="Primary navigation"
          className={`mx-auto flex max-w-7xl items-center justify-between rounded-2xl px-4 py-2.5 transition-all duration-500 sm:px-5 ${
            scrolled
              ? 'border border-white/[0.11] bg-[#060b14]/80 shadow-[0_20px_60px_-24px_rgba(0,0,0,0.9)] backdrop-blur-2xl'
              : 'border border-transparent bg-transparent'
          }`}
        >
          {/* Brand Monogram */}
          <a
            href="#home"
            className="group flex items-center gap-3 font-display text-lg font-semibold tracking-tight text-white"
          >
            <span className="relative flex h-9 w-9 items-center justify-center overflow-hidden rounded-xl border border-white/15 bg-white/[0.04] font-mono text-xs font-semibold text-cyan-300 transition-colors duration-300 group-hover:border-cyan-300/60">
              <span className="relative z-10">{brandName.slice(0, 1).toUpperCase()}</span>
              <span
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-br from-cyan-400/20 via-transparent to-emerald-400/20 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
              />
            </span>
            <span className="tracking-[-0.02em]">
              {brandName}
              <span className="font-serif-editorial text-2xl italic leading-none text-[#f3d299]">
                .
              </span>
            </span>
          </a>

          {/* Center Floating Pill Links */}
          {regularLinks.length > 0 && (
            <div className="hidden items-center gap-0.5 rounded-full border border-white/[0.08] bg-[#0a101d]/70 p-1 backdrop-blur-xl md:flex">
              {regularLinks.map((item) => {
                const isActive = activeHref === item.href;
                return (
                  <a
                    key={item.id}
                    href={item.href}
                    onClick={() => setActiveHref(item.href)}
                    className={`relative rounded-full px-3.5 py-1.5 text-[13px] font-medium transition-colors duration-200 ${
                      isActive ? 'text-white' : 'text-slate-400 hover:text-slate-100'
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="nav-active-pill"
                        transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                        className="absolute inset-0 rounded-full border border-white/15 bg-white/[0.09]"
                      />
                    )}
                    <span className="relative z-10">{item.label}</span>
                  </a>
                );
              })}
            </div>
          )}

          {/* Right Magnetic CTA */}
          <div className="hidden items-center gap-3 md:flex">
            {ctaLink && (
              <MagneticButton strength={0.22}>
                <a
                  href={ctaLink.href}
                  className="group inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-cyan-300 via-cyan-400 to-emerald-300 px-5 py-2 text-[13px] font-semibold text-slate-950 shadow-[0_0_32px_-8px_rgba(34,211,238,0.55)] transition-all duration-300 hover:brightness-110"
                >
                  {ctaLink.label}
                  <FaArrowUpRightFromSquare className="h-2.5 w-2.5 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                </a>
              </MagneticButton>
            )}
          </div>

          {/* Mobile Drawer Trigger */}
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-label="Toggle navigation menu"
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/15 bg-[#0a101d]/80 text-slate-100 backdrop-blur-xl transition-colors hover:border-cyan-300/50 md:hidden"
          >
            {open ? <HiX className="h-5 w-5" /> : <HiMenuAlt3 className="h-5 w-5" />}
          </button>
        </nav>
      </header>

      {/* Full-Height Editorial Mobile Navigation Drawer */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.28 }}
            className="fixed inset-0 z-50 flex flex-col justify-between bg-[#04070d]/95 px-6 py-7 backdrop-blur-2xl md:hidden"
          >
            <div className="flex items-center justify-between">
              <span className="font-display text-lg font-semibold text-white">
                {brandName}
                <span className="font-serif-editorial text-2xl italic text-[#f3d299]">.</span>
              </span>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close navigation menu"
                className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/15 bg-white/[0.04] text-white"
              >
                <HiX className="h-5 w-5" />
              </button>
            </div>

            <div className="my-auto flex flex-col divide-y divide-white/[0.08]">
              {regularLinks.map((item, idx) => (
                <motion.a
                  key={item.id}
                  href={item.href}
                  onClick={() => {
                    setActiveHref(item.href);
                    setOpen(false);
                  }}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.05 + idx * 0.045, duration: 0.4, ease: EDITORIAL_EASE }}
                  className="group flex items-baseline justify-between py-4"
                >
                  <span className="font-display text-3xl font-medium tracking-tight text-white transition-colors group-hover:text-cyan-300">
                    {item.label}
                  </span>
                  <span className="font-mono text-xs text-[#f3d299]/80">
                    0{idx + 1}
                  </span>
                </motion.a>
              ))}
            </div>

            {ctaLink && (
              <motion.a
                href={ctaLink.href}
                onClick={() => setOpen(false)}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3, duration: 0.4, ease: EDITORIAL_EASE }}
                className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-cyan-300 to-emerald-300 px-6 py-4 text-sm font-semibold text-slate-950 shadow-glow"
              >
                {ctaLink.label}
                <FaArrowUpRightFromSquare className="h-3 w-3" />
              </motion.a>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
