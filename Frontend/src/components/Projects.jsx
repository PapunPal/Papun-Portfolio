import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { FaArrowRight, FaExternalLinkAlt, FaGithub, FaStar, FaTimes } from 'react-icons/fa';
import { resolveAssetUrl } from '../lib/api';
import {
  EDITORIAL_EASE,
  MagneticButton,
  RevealBlock,
  SectionHeader,
  SpotlightCard,
} from './motion/MotionPrimitives';

function FeaturedShowcaseRow({ project, rowIndex, onOpen }) {
  const reversed = rowIndex % 2 === 1;
  const imgUrl = resolveAssetUrl(project.imageUrl);
  const dateRange = [
    project.startDate,
    project.endDate && project.endDate !== project.startDate ? project.endDate : '',
  ]
    .filter(Boolean)
    .join(' — ');

  return (
    <RevealBlock delay={0.05}>
      <article className="group grid items-center gap-8 lg:grid-cols-12 lg:gap-12">
        {/* Large Cinematic Preview Canvas (~60%) */}
        <div className={`lg:col-span-7 ${reversed ? 'lg:order-2' : ''}`}>
          <button
            type="button"
            onClick={() => onOpen(project)}
            data-cursor="expand"
            className="studio-surface relative block w-full overflow-hidden rounded-[2rem] p-2.5 text-left transition-transform duration-500 hover:-translate-y-1"
          >
            {/* Subtle Browser Chrome Header */}
            <div className="mb-2 flex items-center justify-between px-2.5 py-1">
              <div className="flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-white/20" />
                <span className="h-2 w-2 rounded-full bg-white/15" />
                <span className="h-2 w-2 rounded-full bg-white/10" />
              </div>
              <span className="truncate font-mono text-[10px] uppercase tracking-[0.2em] text-slate-400">
                {project.category || 'Project'}
              </span>
              <span className="inline-flex items-center gap-1 font-mono text-[10px] uppercase tracking-[0.16em] text-[#f3d299]">
                <FaStar className="h-2.5 w-2.5" />
                Featured
              </span>
            </div>

            <div className="relative aspect-[16/10] w-full overflow-hidden rounded-[1.4rem] bg-[#0a101d]">
              {imgUrl ? (
                <img
                  src={imgUrl}
                  alt={project.title}
                  loading="lazy"
                  decoding="async"
                  className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.06]"
                />
              ) : (
                <div className="flex h-full items-center justify-center bg-gradient-to-br from-slate-800 to-slate-950 font-serif-editorial text-4xl italic text-slate-500">
                  {project.title}
                </div>
              )}

              {/* Subtle gradient veil + floating hover pill */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#04070d]/70 via-transparent to-transparent opacity-60 transition-opacity duration-500 group-hover:opacity-90"
              />
              <div className="absolute bottom-4 right-4 translate-y-2 rounded-full border border-white/25 bg-black/65 px-4 py-2 font-mono text-[11px] uppercase tracking-[0.16em] text-white opacity-0 backdrop-blur-xl transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100">
                Inspect Case Study &rarr;
              </div>
            </div>
          </button>
        </div>

        {/* Asymmetrical Editorial Details (~40%) */}
        <div className={`lg:col-span-5 ${reversed ? 'lg:order-1' : ''}`}>
          <div className="flex items-baseline justify-between gap-4">
            <span className="font-serif-editorial text-6xl italic leading-none text-white/[0.16] transition-colors duration-500 group-hover:text-[#f3d299]/60 sm:text-7xl">
              {String(rowIndex + 1).padStart(2, '0')}
            </span>
            {dateRange && (
              <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-slate-400">
                {dateRange}
              </span>
            )}
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-2 font-mono text-[11px] uppercase tracking-[0.18em]">
            <span className="text-cyan-300">{project.category}</span>
            {project.role && (
              <>
                <span className="text-white/25">/</span>
                <span className="text-emerald-300">{project.role}</span>
              </>
            )}
          </div>

          <h3 className="mt-3 font-display text-3xl font-semibold leading-[1.08] tracking-[-0.025em] text-white sm:text-4xl">
            <button
              type="button"
              onClick={() => onOpen(project)}
              className="text-left transition-colors duration-200 hover:text-cyan-200"
            >
              {project.title}
            </button>
          </h3>

          <p className="mt-4 text-base leading-relaxed text-slate-300/90">
            {project.shortDescription || project.description}
          </p>

          {project.technologies?.length > 0 && (
            <div className="mt-6 flex flex-wrap gap-2">
              {project.technologies.map((tech) => (
                <span
                  key={tech}
                  className="rounded-full border border-white/[0.1] bg-white/[0.03] px-3 py-1 font-mono text-[11px] text-slate-300"
                >
                  {tech}
                </span>
              ))}
            </div>
          )}

          <div className="mt-8 flex flex-wrap items-center gap-3">
            {project.liveUrl && (
              <MagneticButton strength={0.22}>
                <a
                  href={project.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-cyan-300 to-emerald-300 px-5 py-2.5 text-xs font-semibold text-slate-950 shadow-[0_0_28px_-8px_rgba(34,211,238,0.6)] transition-all hover:brightness-110"
                >
                  Live Demo
                  <FaExternalLinkAlt className="h-2.5 w-2.5" />
                </a>
              </MagneticButton>
            )}
            {project.githubUrl && (
              <MagneticButton strength={0.2}>
                <a
                  href={project.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.04] px-5 py-2.5 text-xs font-medium text-white transition-colors hover:border-cyan-300/50 hover:bg-white/[0.08]"
                >
                  <FaGithub className="h-3.5 w-3.5" />
                  Source Code
                </a>
              </MagneticButton>
            )}
            <button
              type="button"
              onClick={() => onOpen(project)}
              className="group/btn ml-auto inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.18em] text-slate-300 transition-colors hover:text-[#f3d299]"
            >
              Details
              <FaArrowRight className="h-2.5 w-2.5 transition-transform duration-300 group-hover/btn:translate-x-1" />
            </button>
          </div>
        </div>
      </article>
    </RevealBlock>
  );
}

export default function Projects({ projects = [], section, index = '03' }) {
  const [filter, setFilter] = useState('All');
  const [selected, setSelected] = useState(null);
  const [activeImage, setActiveImage] = useState('');

  const categories = useMemo(() => {
    const list = Array.from(new Set(projects.map((p) => p.category || 'Web App')));
    return ['All', ...list];
  }, [projects]);

  const filtered = useMemo(
    () =>
      filter === 'All'
        ? projects
        : projects.filter((p) => (p.category || 'Web App') === filter),
    [projects, filter]
  );

  const featured = filter === 'All' ? filtered.filter((p) => p.isFeatured) : [];
  const archive = filter === 'All' ? filtered.filter((p) => !p.isFeatured) : filtered;

  const openModal = (project) => {
    setSelected(project);
    setActiveImage(project.imageUrl || project.gallery?.[0] || '');
  };

  useEffect(() => {
    if (!selected) return undefined;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e) => {
      if (e.key === 'Escape') setSelected(null);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKey);
    };
  }, [selected]);

  if (!projects.length) return null;

  const modalGallery = selected
    ? Array.from(new Set([selected.imageUrl, ...(selected.gallery || [])].filter(Boolean)))
    : [];

  return (
    <section id="projects" className="relative py-24 sm:py-32">
      {/* Subtle warm+cyan atmospheric accent */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-24 top-1/4 h-[520px] w-[520px] rounded-full bg-emerald-400/[0.05] blur-[150px]"
      />

      <div className="relative mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">
        <SectionHeader
          index={index}
          eyebrow={section?.eyebrow || 'Selected Work'}
          title={section?.title || 'Featured Projects'}
          subtitle={section?.subtitle}
        />

        {/* Category Filter Tabs */}
        {categories.length > 2 && (
          <RevealBlock className="mb-14">
            <div
              className="flex flex-wrap gap-2"
              role="tablist"
              aria-label="Filter projects by category"
            >
              {categories.map((cat) => {
                const isActive = filter === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setFilter(cat)}
                    className={`relative rounded-full px-4 py-2 text-xs font-medium transition-colors duration-200 sm:text-[13px] ${
                      isActive ? 'text-slate-950' : 'text-slate-300 hover:text-white'
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="projects-filter-pill"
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

        {/* Flagship Alternating Editorial Case-Study Spreads */}
        {featured.length > 0 && (
          <div className="space-y-20 lg:space-y-28">
            {featured.map((project, idx) => (
              <FeaturedShowcaseRow
                key={project.id}
                project={project}
                rowIndex={idx}
                onOpen={openModal}
              />
            ))}
          </div>
        )}

        {/* Curated Asymmetrical Archive Bento */}
        {archive.length > 0 && (
          <div className={featured.length > 0 ? 'mt-24 lg:mt-32' : ''}>
            {featured.length > 0 && (
              <RevealBlock className="mb-10 flex items-end justify-between gap-4">
                <div>
                  <span className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#f3d299]">
                    More Experiments &amp; Builds
                  </span>
                  <h3 className="mt-2 font-display text-2xl font-semibold text-white sm:text-3xl">
                    Project{' '}
                    <span className="font-serif-editorial font-normal italic text-cyan-200">
                      Archive
                    </span>
                  </h3>
                </div>
                <span className="font-mono text-xs text-slate-400">
                  {String(archive.length).padStart(2, '0')} items
                </span>
              </RevealBlock>
            )}

            <div className="grid gap-6 md:grid-cols-12">
              {archive.map((project, idx) => {
                // Magazine rhythm: wide hero card on pattern (0, 5, ...) for visual variety
                const isWide = archive.length >= 4 && (idx % 5 === 0 || idx % 5 === 3);
                const colSpan = isWide ? 'md:col-span-7' : 'md:col-span-5';
                const imgUrl = resolveAssetUrl(project.imageUrl);

                return (
                  <RevealBlock key={project.id} delay={Math.min(idx * 0.04, 0.2)} className={colSpan}>
                    <SpotlightCard
                      spotlightColor="rgba(34, 211, 238, 0.12)"
                      className="studio-surface flex h-full flex-col rounded-[1.75rem] transition-transform duration-300 hover:-translate-y-1"
                    >
                      <button
                        type="button"
                        onClick={() => openModal(project)}
                        data-cursor="expand"
                        className={`relative block w-full overflow-hidden bg-[#0a101d] text-left ${
                          isWide ? 'aspect-[16/9]' : 'aspect-[16/10]'
                        }`}
                      >
                        {imgUrl ? (
                          <img
                            src={imgUrl}
                            alt={project.title}
                            loading="lazy"
                            decoding="async"
                            className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                          />
                        ) : (
                          <div className="flex h-full items-center justify-center font-serif-editorial text-2xl italic text-slate-500">
                            {project.title}
                          </div>
                        )}
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#04070d]/75 via-transparent to-transparent"
                        />
                        <div className="absolute left-4 top-4 rounded-full border border-white/15 bg-black/55 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.18em] text-cyan-200 backdrop-blur-md">
                          {project.category}
                        </div>
                        {project.startDate && (
                          <div className="absolute right-4 top-4 font-mono text-[10px] tracking-[0.18em] text-white/80">
                            {project.startDate}
                          </div>
                        )}
                      </button>

                      <div className="relative z-10 flex flex-1 flex-col p-6">
                        <h4 className="font-display text-xl font-semibold tracking-tight text-white sm:text-2xl">
                          <button
                            type="button"
                            onClick={() => openModal(project)}
                            className="text-left transition-colors hover:text-cyan-200"
                          >
                            {project.title}
                          </button>
                        </h4>

                        <p className="mt-2.5 line-clamp-2 flex-1 text-sm leading-relaxed text-slate-400">
                          {project.shortDescription || project.description}
                        </p>

                        {project.technologies?.length > 0 && (
                          <div className="mt-4 flex flex-wrap gap-1.5">
                            {project.technologies.slice(0, 4).map((tech) => (
                              <span
                                key={tech}
                                className="rounded-full border border-white/[0.08] bg-white/[0.03] px-2.5 py-0.5 font-mono text-[10px] text-slate-300"
                              >
                                {tech}
                              </span>
                            ))}
                          </div>
                        )}

                        <div className="mt-5 flex items-center gap-4 border-t border-white/[0.08] pt-4 text-xs">
                          {project.githubUrl && (
                            <a
                              href={project.githubUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1.5 font-medium text-slate-300 transition-colors hover:text-white"
                            >
                              <FaGithub className="h-3.5 w-3.5" />
                              Code
                            </a>
                          )}
                          {project.liveUrl && (
                            <a
                              href={project.liveUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1.5 font-medium text-cyan-300 transition-colors hover:text-cyan-200"
                            >
                              Live Demo
                              <FaExternalLinkAlt className="h-2.5 w-2.5" />
                            </a>
                          )}
                          <button
                            type="button"
                            onClick={() => openModal(project)}
                            className="ml-auto font-mono text-[11px] uppercase tracking-[0.16em] text-slate-400 transition-colors hover:text-[#f3d299]"
                          >
                            View &rarr;
                          </button>
                        </div>
                      </div>
                    </SpotlightCard>
                  </RevealBlock>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Animated Case Study Detail Modal */}
      <AnimatePresence>
        {selected && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="project-modal-title"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-md"
            onClick={() => setSelected(null)}
          >
            <motion.div
              initial={{ opacity: 0, y: 28, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 20, scale: 0.97 }}
              transition={{ duration: 0.35, ease: EDITORIAL_EASE }}
              className="studio-surface relative max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-[2rem] p-6 sm:p-8"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                onClick={() => setSelected(null)}
                aria-label="Close project details"
                className="absolute right-5 top-5 z-10 flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-black/70 text-slate-200 backdrop-blur-md transition-colors hover:border-cyan-300/60 hover:text-white"
              >
                <FaTimes />
              </button>

              {activeImage && (
                <div className="mb-6">
                  <div className="aspect-[16/9] overflow-hidden rounded-2xl border border-white/10 bg-[#0a101d]">
                    <img
                      src={resolveAssetUrl(activeImage)}
                      alt={selected.title}
                      className="h-full w-full object-cover"
                    />
                  </div>
                  {modalGallery.length > 1 && (
                    <div className="mt-3 flex gap-2 overflow-x-auto pb-1">
                      {modalGallery.map((gUrl) => (
                        <button
                          key={gUrl}
                          type="button"
                          onClick={() => setActiveImage(gUrl)}
                          className={`h-14 w-20 flex-shrink-0 overflow-hidden rounded-lg border transition-all ${
                            activeImage === gUrl
                              ? 'border-cyan-300 opacity-100'
                              : 'border-white/10 opacity-60 hover:opacity-100'
                          }`}
                        >
                          <img
                            src={resolveAssetUrl(gUrl)}
                            alt=""
                            className="h-full w-full object-cover"
                          />
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}

              <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] uppercase tracking-[0.2em]">
                <span className="text-cyan-300">{selected.category}</span>
                {selected.role && <span className="text-slate-500">/ {selected.role}</span>}
                {selected.startDate && (
                  <span className="text-slate-500">
                    / {selected.startDate}
                    {selected.endDate && selected.endDate !== selected.startDate
                      ? ` — ${selected.endDate}`
                      : ''}
                  </span>
                )}
              </div>

              <h3
                id="project-modal-title"
                className="mt-3 font-display text-3xl font-semibold tracking-tight text-white sm:text-4xl"
              >
                {selected.title}
              </h3>

              <p className="mt-5 whitespace-pre-line text-sm leading-[1.8] text-slate-300 sm:text-base">
                {selected.description || selected.shortDescription}
              </p>

              {selected.technologies?.length > 0 && (
                <div className="mt-6 flex flex-wrap gap-2">
                  {selected.technologies.map((tech) => (
                    <span
                      key={tech}
                      className="rounded-full border border-white/15 bg-white/[0.04] px-3.5 py-1 font-mono text-xs text-cyan-200"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              )}

              <div className="mt-8 flex flex-wrap gap-3 border-t border-white/10 pt-6">
                {selected.liveUrl && (
                  <a
                    href={selected.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-primary !rounded-full !px-6 !py-3"
                  >
                    Open Live Project
                    <FaExternalLinkAlt className="h-3 w-3" />
                  </a>
                )}
                {selected.githubUrl && (
                  <a
                    href={selected.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-secondary !rounded-full !px-6 !py-3"
                  >
                    <FaGithub />
                    View Repository
                  </a>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
