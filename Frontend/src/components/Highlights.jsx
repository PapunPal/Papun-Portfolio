import { FaArrowUpRightFromSquare, FaTrophy } from 'react-icons/fa6';
import { resolveAssetUrl } from '../lib/api';
import { RevealBlock, SectionHeader } from './motion/MotionPrimitives';

export default function Highlights({
  achievements = [],
  testimonials = [],
  section,
  index = '06',
}) {
  if (!achievements.length && !testimonials.length) return null;

  return (
    <section id="highlights" className="relative py-24 sm:py-32">
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">
        <SectionHeader
          index={index}
          eyebrow={section?.eyebrow || 'Recognition'}
          title={section?.title || 'Achievements & Testimonials'}
          subtitle={section?.subtitle}
        />

        {/* Editorial Honour Roll */}
        {achievements.length > 0 && (
          <div className="divide-y divide-white/[0.08] border-y border-white/[0.08]">
            {achievements.map((item, idx) => (
              <RevealBlock key={item.id} delay={idx * 0.05}>
                <article className="group grid gap-4 py-8 transition-colors duration-300 hover:bg-white/[0.02] sm:px-4 md:grid-cols-12 md:items-center md:gap-6">
                  <div className="flex items-center gap-4 md:col-span-5">
                    <span className="font-serif-editorial text-5xl italic leading-none text-white/[0.16] transition-colors duration-300 group-hover:text-[#f3d299]">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <div>
                      <div className="flex items-center gap-2">
                        <FaTrophy className="h-3.5 w-3.5 text-[#f3d299]" />
                        {item.issuer && (
                          <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-cyan-300">
                            {item.issuer}
                          </span>
                        )}
                      </div>
                      <h3 className="mt-1.5 font-display text-xl font-semibold tracking-tight text-white transition-colors group-hover:text-cyan-200 sm:text-2xl">
                        {item.title}
                      </h3>
                    </div>
                  </div>

                  <p className="text-sm leading-relaxed text-slate-400 transition-colors group-hover:text-slate-300 md:col-span-5 sm:text-[15px]">
                    {item.description}
                  </p>

                  <div className="flex items-center justify-between gap-4 md:col-span-2 md:justify-end">
                    {item.date && (
                      <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-slate-400">
                        {item.date}
                      </span>
                    )}
                    {item.link && (
                      <a
                        href={item.link}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`View ${item.title}`}
                        className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full border border-white/15 bg-white/[0.03] text-slate-200 transition-all duration-300 hover:border-[#f3d299]/60 hover:bg-[#f3d299]/10 hover:text-[#f3d299]"
                      >
                        <FaArrowUpRightFromSquare className="h-3 w-3 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                      </a>
                    )}
                  </div>
                </article>
              </RevealBlock>
            ))}
          </div>
        )}

        {/* Expressive Pull-Quote Testimonials */}
        {testimonials.length > 0 && (
          <div className={`${achievements.length ? 'mt-20' : ''} grid gap-8 md:grid-cols-2`}>
            {testimonials.map((t, idx) => (
              <RevealBlock key={t.id} delay={idx * 0.08}>
                <figure className="studio-surface flex h-full flex-col justify-between rounded-[2rem] p-8 sm:p-10">
                  <blockquote className="font-serif-editorial text-2xl italic leading-[1.35] text-slate-100 sm:text-3xl">
                    &ldquo;{t.quote}&rdquo;
                  </blockquote>
                  <figcaption className="mt-8 flex items-center gap-4 border-t border-white/[0.08] pt-5">
                    {t.avatarUrl ? (
                      <img
                        src={resolveAssetUrl(t.avatarUrl)}
                        alt={t.authorName}
                        loading="lazy"
                        decoding="async"
                        className="h-12 w-12 rounded-full border border-white/15 object-cover"
                      />
                    ) : (
                      <span className="flex h-12 w-12 items-center justify-center rounded-full border border-cyan-300/35 bg-cyan-400/10 font-serif-editorial text-xl italic text-cyan-200">
                        {t.authorName?.slice(0, 1).toUpperCase()}
                      </span>
                    )}
                    <div>
                      <div className="font-display text-sm font-semibold text-white">
                        {t.authorName}
                      </div>
                      <div className="font-mono text-[10px] uppercase tracking-[0.16em] text-slate-400">
                        {[t.authorRole, t.organization].filter(Boolean).join(' / ')}
                      </div>
                    </div>
                  </figcaption>
                </figure>
              </RevealBlock>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
