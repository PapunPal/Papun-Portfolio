import { useEffect, useRef, useState } from 'react';
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
} from 'framer-motion';

export const EDITORIAL_EASE = [0.22, 1, 0.36, 1];

/**
 * Hairline scroll progress beam anchored at the very top of the viewport.
 */
export function ScrollProgressBar() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 30,
    restDelta: 0.001,
  });

  return (
    <motion.div
      aria-hidden="true"
      style={{ scaleX }}
      className="pointer-events-none fixed inset-x-0 top-0 z-[60] h-[2px] origin-left bg-gradient-to-r from-cyan-400 via-emerald-300 to-[#f3d299]"
    />
  );
}

/**
 * Subtle precision ring cursor shown only on fine-pointer desktop devices.
 */
export function AmbientCursor() {
  const reduced = useReducedMotion();
  const [enabled, setEnabled] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [visible, setVisible] = useState(false);

  const cursorX = useMotionValue(-100);
  const cursorY = useMotionValue(-100);
  const springX = useSpring(cursorX, { stiffness: 360, damping: 32, mass: 0.45 });
  const springY = useSpring(cursorY, { stiffness: 360, damping: 32, mass: 0.45 });

  useEffect(() => {
    if (reduced || typeof window === 'undefined') return undefined;
    const finePointer = window.matchMedia('(pointer: fine)').matches;
    if (!finePointer) return undefined;
    setEnabled(true);

    const onMove = (e) => {
      cursorX.set(e.clientX);
      cursorY.set(e.clientY);
      setVisible(true);
      const target = e.target;
      const interactive = Boolean(
        target?.closest?.('a, button, input, textarea, select, [role="tab"], [data-cursor="expand"]')
      );
      setHovered(interactive);
    };

    const onLeave = () => setVisible(false);

    window.addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('pointerleave', onLeave);
    return () => {
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('pointerleave', onLeave);
    };
  }, [cursorX, cursorY, reduced]);

  if (!enabled) return null;

  return (
    <motion.div
      aria-hidden="true"
      style={{ x: springX, y: springY }}
      animate={{
        opacity: visible ? 1 : 0,
        scale: hovered ? 1.85 : 1,
      }}
      transition={{ duration: 0.2, ease: EDITORIAL_EASE }}
      className="pointer-events-none fixed left-0 top-0 z-[55] -ml-4 -mt-4 hidden h-8 w-8 rounded-full border border-cyan-300/45 bg-cyan-300/[0.04] backdrop-blur-[1px] lg:block"
    />
  );
}

/**
 * Spring-attracted magnetic button/link wrapper for tactile desktop CTAs.
 */
export function MagneticButton({ children, className = '', strength = 0.28 }) {
  const ref = useRef(null);
  const reduced = useReducedMotion();
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 260, damping: 20, mass: 0.4 });
  const sy = useSpring(y, { stiffness: 260, damping: 20, mass: 0.4 });

  const handleMove = (e) => {
    if (reduced || !ref.current) return;
    if (!window.matchMedia('(pointer: fine)').matches) return;
    const rect = ref.current.getBoundingClientRect();
    const dx = e.clientX - (rect.left + rect.width / 2);
    const dy = e.clientY - (rect.top + rect.height / 2);
    x.set(dx * strength);
    y.set(dy * strength);
  };

  const handleLeave = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <motion.div
      ref={ref}
      style={{ x: sx, y: sy }}
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
      className={`inline-flex ${className}`}
    >
      {children}
    </motion.div>
  );
}

/**
 * Interactive card surface with a soft radial spotlight following the pointer.
 */
export function SpotlightCard({ children, className = '', spotlightColor = 'rgba(34, 211, 238, 0.14)' }) {
  const mouseX = useMotionValue(-300);
  const mouseY = useMotionValue(-300);

  const background = useMotionTemplate`radial-gradient(420px circle at ${mouseX}px ${mouseY}px, ${spotlightColor}, transparent 70%)`;

  const handleMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    mouseX.set(e.clientX - rect.left);
    mouseY.set(e.clientY - rect.top);
  };

  return (
    <div
      onPointerMove={handleMove}
      className={`group relative overflow-hidden ${className}`}
    >
      <motion.div
        aria-hidden="true"
        style={{ background }}
        className="pointer-events-none absolute -inset-px rounded-[inherit] opacity-0 transition-opacity duration-300 group-hover:opacity-100"
      />
      {children}
    </div>
  );
}

/**
 * Smooth scroll-triggered entrance animation block.
 */
export function RevealBlock({ children, delay = 0, y = 26, className = '' }) {
  const reduced = useReducedMotion();
  if (reduced) return <div className={className}>{children}</div>;

  return (
    <motion.div
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 'some' }}
      transition={{ duration: 0.72, delay, ease: EDITORIAL_EASE }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/**
 * Masked editorial headline reveal that rises cleanly from an invisible baseline.
 */
export function TextMaskReveal({ children, delay = 0, className = '' }) {
  const reduced = useReducedMotion();
  if (reduced) return <div className={className}>{children}</div>;

  return (
    <span className={`block overflow-hidden ${className}`}>
      <motion.span
        className="block"
        initial={{ y: '108%', opacity: 0.01 }}
        animate={{ y: '0%', opacity: 1 }}
        transition={{ duration: 0.85, delay, ease: EDITORIAL_EASE }}
      >
        {children}
      </motion.span>
    </span>
  );
}

/**
 * Consistent editorial chapter heading with numbered index, mixed serif accent, and hairline rule.
 */
function splitTitleAccent(text = '') {
  const words = text.trim().split(/\s+/).filter(Boolean);
  if (words.length < 2) return { lead: text, tail: '' };
  return {
    lead: words.slice(0, -1).join(' '),
    tail: words[words.length - 1],
  };
}

export function SectionHeader({ index, eyebrow, title, serifAccent, subtitle, rightSlot, className = '' }) {
  const autoSplit = serifAccent === undefined ? splitTitleAccent(title || '') : null;
  const displayLead = autoSplit ? autoSplit.lead : title;
  const displayAccent = autoSplit ? autoSplit.tail : serifAccent;

  return (
    <RevealBlock className={`mb-14 lg:mb-20 ${className}`}>
      <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-3xl">
          <div className="flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.22em]">
            {index && <span className="text-[#f3d299]">{index}</span>}
            <span className="h-px w-8 bg-white/20" aria-hidden="true" />
            <span className="text-cyan-300/90">{eyebrow}</span>
          </div>

          <h2 className="mt-5 font-display text-4xl font-semibold leading-[1.03] tracking-[-0.03em] text-white sm:text-5xl lg:text-6xl">
            {displayLead}
            {displayAccent && (
              <span className="font-serif-editorial ml-3 font-normal italic text-gradient-champagne">
                {displayAccent}
              </span>
            )}
          </h2>

          {subtitle && (
            <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-400 sm:text-[17px]">
              {subtitle}
            </p>
          )}
        </div>

        {rightSlot && <div className="flex-shrink-0">{rightSlot}</div>}
      </div>

      <div className="editorial-hairline mt-8 h-px w-full opacity-70" aria-hidden="true" />
    </RevealBlock>
  );
}

/**
 * Seamless horizontal infinite marquee strip.
 */
export function MarqueeRibbon({ items = [], className = '' }) {
  if (!items.length) return null;
  const track = [...items, ...items];

  return (
    <div
      className={`marquee-group marquee-mask relative w-full overflow-hidden border-y border-white/[0.07] bg-white/[0.015] py-4 ${className}`}
    >
      <div className="animate-marquee flex w-max items-center gap-8 whitespace-nowrap will-change-transform">
        {track.map((item, idx) => (
          <div key={`${item}-${idx}`} className="flex items-center gap-8">
            <span className="font-mono text-xs uppercase tracking-[0.22em] text-slate-300/90">
              {item}
            </span>
            <span className="h-1 w-1 rounded-full bg-cyan-400/70" aria-hidden="true" />
          </div>
        ))}
      </div>
    </div>
  );
}
