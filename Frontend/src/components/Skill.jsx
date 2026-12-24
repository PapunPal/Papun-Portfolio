import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { FaArrowUpRightFromSquare } from 'react-icons/fa6';
import { EDITORIAL_EASE, RevealBlock, SectionHeader } from './motion/MotionPrimitives';

export default function Skill({ skills = [], section, index = '02' }) {
  const [activeCategory, setActiveCategory] = useState('All');

  const categories = useMemo(() => {
    const unique = Array.from(new Set(skills.map((s) => s.category || 'Technical')));
    return ['All', ...unique];
  }, [skills]);

  const filtered = useMemo(
    () =>
      activeCategory === 'All'
        ? skills
        : skills.filter((s) => (s.category || 'Technical') === activeCategory),
    [skills, activeCategory]
  );

  const avgProficiency = useMemo(() => {
    if (!filtered.length) return 0;
    const sum = filtered.reduce((acc, s) => acc + (s.proficiency ?? 80), 0);
    return Math.round(sum / filtered.length);
  }, [filtered]);

  if (!skills.length) return null;

  return (
    <section id="skills" className="relative py-24 sm:py-32">
      {/* Subtle section lighting */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-0 top-1/3 h-[420px] w-[420px] rounded-full bg-cyan-500/[0.06] blur-[140px]"
      />

      <div className="relative mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">
        <SectionHeader
          index={index}
          eyebrow={section?.eyebrow || 'Capabilities'}
          title={section?.title || 'Skills & Tools'}
          subtitle={section?.subtitle}
          rightSlot={
            <div className="flex items-center gap-6">
              <div>
                <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-slate-400">
                  Stack Depth
                </div>
                <div className="mt-1 font-display text-3xl font-semibold text-gradient-aurora">
                  {avgProficiency}
                  <span className="font-serif-editorial ml-0.5 text-2xl italic text-[#f3d299]">
                    %
                  </span>
                </div>
              </div>
              <div className="h-10 w-px bg-white/10" aria-hidden="true" />
              <div>
                <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-slate-400">
                  Showing
                </div>
                <div className="mt-1 font-display text-3xl font-semibold text-white">
                  {String(filtered.length).padStart(2, '0')}
                </div>
              </div>
            </div>
          }
        />

        {/* Animated Category Filter Tabs */}
        {categories.length > 2 && (
          <RevealBlock className="mb-10">
            <div
              className="flex flex-wrap gap-2"
              role="tablist"
              aria-label="Filter skills by category"
            >
              {categories.map((cat) => {
                const isActive = activeCategory === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setActiveCategory(cat)}
                    className={`relative rounded-full px-4 py-2 text-xs font-medium transition-colors duration-200 sm:text-[13px] ${
                      isActive ? 'text-slate-950' : 'text-slate-300 hover:text-white'
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="skills-filter-pill"
                        transition={{ type: 'spring', stiffness: 400, damping: 32 }}
                        className="absolute inset-0 rounded-full bg-gradient-to-r from-cyan-300 to-emerald-300 shadow-[0_0_24px_-6px_rgba(34,211,238,0.55)]"
                      />
                    )}
                    {!isActive && (
                      <span className="absolute inset-0 rounded-full border border-white/10 bg-white/[0.025]" />
                    )}
                    <span className="relative z-10">{cat}</span>
                  </button>
                );
              })}
            </div>
          </RevealBlock>
        )}

        {/* Editorial Capabilities Ledger (open hairline rows instead of uniform boxes) */}
        <div className="divide-y divide-white/[0.08] border-y border-white/[0.08]">
          <AnimatePresence mode="popLayout">
            {filtered.map((skill, idx) => {
              const pct = Math.max(10, Math.min(100, skill.proficiency ?? 80));
              return (
                <motion.article
                  key={skill.id}
                  layout
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{
                    duration: 0.42,
                    delay: Math.min(idx * 0.03, 0.2),
                    ease: EDITORIAL_EASE,
                  }}
                  className="group relative grid gap-4 px-2 py-6 transition-colors duration-300 hover:bg-white/[0.025] sm:px-4 md:grid-cols-12 md:items-center md:gap-6 lg:py-7"
                >
                  {/* Hover left accent edge */}
                  <span
                    aria-hidden="true"
                    className="absolute inset-y-2 left-0 w-[2px] origin-center scale-y-0 rounded-full bg-gradient-to-b from-cyan-300 to-emerald-300 transition-transform duration-300 group-hover:scale-y-100"
                  />

                  {/* Index + Title */}
                  <div className="flex items-baseline gap-4 md:col-span-4">
                    <span className="font-mono text-[11px] text-[#f3d299]/75">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <div>
                      <h3 className="font-display text-xl font-semibold tracking-tight text-white transition-colors duration-200 group-hover:text-cyan-200 sm:text-2xl">
                        {skill.title}
                      </h3>
                      <span className="mt-0.5 inline-block font-mono text-[10px] uppercase tracking-[0.2em] text-slate-400 md:hidden">
                        {skill.category || 'Technical'}
                      </span>
                    </div>
                  </div>

                  {/* Description */}
                  <div className="md:col-span-4">
                    <p className="text-sm leading-relaxed text-slate-400 transition-colors duration-200 group-hover:text-slate-300">
                      {skill.description || skill.category}
                    </p>
                  </div>

                  {/* Category + Precision Meter + Optional Link */}
                  <div className="flex items-center justify-between gap-4 md:col-span-4">
                    <div className="flex-1">
                      <div className="mb-2 flex items-center justify-between gap-2">
                        <span className="hidden font-mono text-[10px] uppercase tracking-[0.18em] text-cyan-300/85 md:inline">
                          {skill.category || 'Technical'}
                        </span>
                        <span className="font-mono text-xs font-medium text-white">
                          {pct}%
                        </span>
                      </div>
                      <div className="h-[3px] w-full overflow-hidden rounded-full bg-white/[0.08]">
                        <motion.div
                          initial={{ width: 0 }}
                          whileInView={{ width: `${pct}%` }}
                          viewport={{ once: true, amount: 'some' }}
                          transition={{ duration: 0.9, delay: 0.08, ease: EDITORIAL_EASE }}
                          className="h-full rounded-full bg-gradient-to-r from-cyan-400 via-emerald-300 to-[#f3d299]"
                        />
                      </div>
                    </div>

                    {skill.link ? (
                      <a
                        href={skill.link}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`View ${skill.title} reference`}
                        title="Open reference"
                        className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-full border border-white/10 text-slate-400 transition-all duration-300 hover:border-cyan-300/60 hover:bg-cyan-400/10 hover:text-cyan-200"
                      >
                        <FaArrowUpRightFromSquare className="h-3 w-3 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                      </a>
                    ) : (
                      <span className="hidden h-9 w-9 flex-shrink-0 md:block" aria-hidden="true" />
                    )}
                  </div>
                </motion.article>
              );
            })}
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
