import { useRef } from 'react';
import { motion, useScroll, useSpring } from 'framer-motion';
import { FaBriefcase, FaExternalLinkAlt, FaGraduationCap, FaMapMarkerAlt } from 'react-icons/fa';
import { RevealBlock, SectionHeader } from './motion/MotionPrimitives';

export default function ExperienceEducation({
  experiences = [],
  education = [],
  section,
  index = '04',
}) {
  const timelineRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: timelineRef,
    offset: ['start 75%', 'end 75%'],
  });
  const lineScaleY = useSpring(scrollYProgress, { stiffness: 120, damping: 24, restDelta: 0.001 });

  if (!experiences.length && !education.length) return null;

  return (
    <section id="experience" className="relative py-24 sm:py-32">
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">
        <SectionHeader
          index={index}
          eyebrow={section?.eyebrow || 'Timeline'}
          title={section?.title || 'Experience & Education'}
          subtitle={section?.subtitle}
        />

        {/* Work Experience — Scroll-Drawn Timeline */}
        {experiences.length > 0 && (
          <div className="grid gap-10 lg:grid-cols-12 lg:gap-12">
            <RevealBlock className="lg:sticky lg:top-28 lg:col-span-4 lg:self-start">
              <div className="flex items-center gap-2.5 font-mono text-[11px] uppercase tracking-[0.22em] text-cyan-300">
                <FaBriefcase className="h-3.5 w-3.5" />
                Work &amp; Training
              </div>
              <h3 className="mt-4 font-display text-3xl font-semibold tracking-tight text-white">
                Professional{' '}
                <span className="font-serif-editorial font-normal italic text-gradient-champagne">
                  Experience
                </span>
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-slate-400">
                Hands-on internships and engineering programs shaping my full-stack craft.
              </p>
            </RevealBlock>

            <div ref={timelineRef} className="relative pl-8 lg:col-span-8 lg:pl-10">
              {/* Background static track */}
              <div
                aria-hidden="true"
                className="absolute bottom-2 left-[7px] top-2 w-px bg-white/10"
              />
              {/* Scroll-drawn luminous beam */}
              <motion.div
                aria-hidden="true"
                style={{ scaleY: lineScaleY }}
                className="absolute bottom-2 left-[7px] top-2 w-[2px] origin-top -translate-x-[0.5px] bg-gradient-to-b from-cyan-300 via-emerald-300 to-[#f3d299]"
              />

              <div className="space-y-10">
                {experiences.map((exp, idx) => (
                  <RevealBlock key={exp.id} delay={idx * 0.07}>
                    <article className="group relative border-b border-white/[0.08] pb-10 last:border-b-0 last:pb-0">
                      {/* Glowing node */}
                      <span
                        aria-hidden="true"
                        className="absolute -left-[32px] top-2 flex h-4 w-4 items-center justify-center rounded-full border border-cyan-300/60 bg-[#04070d] lg:-left-[40px]"
                      >
                        <span className="h-1.5 w-1.5 rounded-full bg-cyan-300 shadow-[0_0_12px_rgba(34,211,238,0.9)]" />
                      </span>

                      <div className="flex flex-wrap items-center gap-3">
                        <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#f3d299]">
                          {exp.startDate || '—'}
                          {(exp.isCurrent || exp.endDate) &&
                            ` — ${exp.isCurrent ? 'Present' : exp.endDate}`}
                        </span>
                        {exp.employmentType && (
                          <span className="rounded-full border border-white/[0.12] bg-white/[0.04] px-3 py-0.5 font-mono text-[10px] uppercase tracking-[0.14em] text-slate-300">
                            {exp.employmentType}
                          </span>
                        )}
                      </div>

                      <h4 className="mt-3 font-display text-2xl font-semibold tracking-tight text-white transition-colors group-hover:text-cyan-200 sm:text-[28px]">
                        {exp.role}
                      </h4>

                      <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
                        {exp.companyUrl ? (
                          <a
                            href={exp.companyUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 font-medium text-emerald-300 transition-colors hover:text-emerald-200"
                          >
                            {exp.company}
                            <FaExternalLinkAlt className="h-2.5 w-2.5" />
                          </a>
                        ) : (
                          <span className="font-medium text-emerald-300">{exp.company}</span>
                        )}
                        {exp.location && (
                          <span className="inline-flex items-center gap-1.5 text-xs text-slate-400">
                            <FaMapMarkerAlt className="h-2.5 w-2.5" />
                            {exp.location}
                          </span>
                        )}
                      </div>

                      {exp.description && (
                        <p className="mt-4 max-w-2xl text-sm leading-[1.78] text-slate-300/90 sm:text-[15px]">
                          {exp.description}
                        </p>
                      )}

                      {exp.highlights?.length > 0 && (
                        <ul className="mt-4 space-y-2 text-sm text-slate-400">
                          {exp.highlights.map((h, i) => (
                            <li key={i} className="flex gap-3 leading-relaxed">
                              <span className="mt-2.5 h-px w-3 flex-shrink-0 bg-cyan-400/70" />
                              <span>{h}</span>
                            </li>
                          ))}
                        </ul>
                      )}
                    </article>
                  </RevealBlock>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Education — Distinct Architectural Horizontal Ledger */}
        {education.length > 0 && (
          <div className={experiences.length > 0 ? 'mt-24 pt-16 lg:mt-32 lg:border-t lg:border-white/[0.07]' : ''}>
            <RevealBlock className="mb-10 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <div className="flex items-center gap-2.5 font-mono text-[11px] uppercase tracking-[0.22em] text-emerald-300">
                  <FaGraduationCap className="h-4 w-4" />
                  Academic Foundation
                </div>
                <h3 className="mt-3 font-display text-3xl font-semibold tracking-tight text-white">
                  Education &amp;{' '}
                  <span className="font-serif-editorial font-normal italic text-cyan-200">
                    Studies
                  </span>
                </h3>
              </div>
              <span className="font-mono text-xs text-slate-400">
                {String(education.length).padStart(2, '0')} Milestones
              </span>
            </RevealBlock>

            <div className="divide-y divide-white/[0.08] border-y border-white/[0.08]">
              {education.map((edu, idx) => (
                <RevealBlock key={edu.id} delay={idx * 0.05}>
                  <article className="group grid gap-4 py-7 transition-colors duration-300 hover:bg-white/[0.02] sm:px-3 md:grid-cols-12 md:items-start md:gap-6">
                    {/* Index & Dates */}
                    <div className="md:col-span-3">
                      <span className="font-serif-editorial text-4xl italic leading-none text-white/[0.2] transition-colors group-hover:text-[#f3d299]/70">
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      {(edu.startDate || edu.endDate) && (
                        <p className="mt-2 font-mono text-[11px] uppercase tracking-[0.18em] text-emerald-300">
                          {[edu.startDate, edu.endDate].filter(Boolean).join(' — ')}
                        </p>
                      )}
                    </div>

                    {/* Degree & Institution */}
                    <div className="md:col-span-5">
                      <h4 className="font-display text-xl font-semibold tracking-tight text-white transition-colors group-hover:text-cyan-200 sm:text-2xl">
                        {edu.degree}
                      </h4>
                      <p className="mt-1.5 text-sm font-medium text-cyan-300/90">
                        {edu.institution}
                      </p>
                      <div className="mt-1.5 flex flex-wrap items-center gap-3 text-xs text-slate-400">
                        {edu.fieldOfStudy && <span>{edu.fieldOfStudy}</span>}
                        {edu.location && (
                          <span className="inline-flex items-center gap-1">
                            <FaMapMarkerAlt className="h-2.5 w-2.5" />
                            {edu.location}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Description & Grade */}
                    <div className="md:col-span-4">
                      {edu.grade && (
                        <span className="mb-2 inline-block rounded-full border border-emerald-400/30 bg-emerald-400/10 px-3 py-0.5 font-mono text-[10px] uppercase tracking-[0.14em] text-emerald-200">
                          {edu.grade}
                        </span>
                      )}
                      {edu.description && (
                        <p className="text-sm leading-relaxed text-slate-400">
                          {edu.description}
                        </p>
                      )}
                    </div>
                  </article>
                </RevealBlock>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
