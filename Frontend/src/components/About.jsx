import { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { FaBookOpen, FaGlobeAmericas, FaHeart, FaMapMarkerAlt } from 'react-icons/fa';
import { resolveAssetUrl } from '../lib/api';
import { RevealBlock, SectionHeader } from './motion/MotionPrimitives';

export default function About({ profile, section, index = '01' }) {
  const imageWrapRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: imageWrapRef,
    offset: ['start end', 'end start'],
  });
  const imgY = useTransform(scrollYProgress, [0, 1], ['-4%', '4%']);

  if (!profile) return null;
  const paragraphs = Array.isArray(profile.aboutParagraphs) ? profile.aboutParagraphs : [];
  const aboutImg = resolveAssetUrl(profile.aboutImageUrl || profile.heroImageUrl);

  return (
    <section id="about" className="relative py-24 sm:py-32">
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">
        <SectionHeader
          index={index}
          eyebrow={section?.eyebrow || 'Profile'}
          title={section?.title || 'About Me'}
          subtitle={section?.subtitle}
        />

        <div className="grid items-start gap-12 lg:grid-cols-12 lg:gap-16">
          {/* Asymmetrical Editorial Portrait Column */}
          <RevealBlock className="lg:sticky lg:top-28 lg:col-span-5">
            <div ref={imageWrapRef} className="relative mx-auto max-w-md lg:mx-0">
              {/* Background editorial frame accent */}
              <div
                aria-hidden="true"
                className="absolute -left-3 -top-3 bottom-6 right-6 rounded-[2rem] border border-cyan-400/20"
              />

              <div className="studio-surface relative overflow-hidden rounded-[2rem] p-2.5">
                <div className="relative aspect-[4/5] w-full overflow-hidden rounded-[1.5rem] bg-[#0a101d]">
                  {aboutImg ? (
                    <motion.img
                      style={{ y: imgY, scale: 1.09 }}
                      src={aboutImg}
                      alt={`${profile.fullName} portrait`}
                      loading="lazy"
                      decoding="async"
                      className="h-full w-full object-cover object-top"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center font-serif-editorial text-5xl italic text-slate-500">
                      {profile.fullName?.slice(0, 1) || 'P'}
                    </div>
                  )}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#04070d]/80 via-transparent to-transparent"
                  />

                  {(profile.location || profile.availabilityBadge) && (
                    <div className="absolute inset-x-4 bottom-4 space-y-2 rounded-2xl border border-white/15 bg-black/60 px-4 py-3 backdrop-blur-xl">
                      {profile.location && (
                        <div className="flex items-center justify-between gap-2">
                          <span className="flex items-center gap-2 text-xs font-medium text-white">
                            <FaMapMarkerAlt aria-hidden="true" className="h-3.5 w-3.5 flex-shrink-0 text-[#f3d299]" />
                            {profile.location}
                          </span>
                          <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-slate-300/80">
                            Current Base
                          </span>
                        </div>
                      )}
                      {profile.availabilityBadge && (
                        <div className="flex items-center gap-2 border-t border-white/10 pt-2 text-[11px] font-medium text-emerald-200">
                          <FaGlobeAmericas
                            aria-hidden="true"
                            className="h-3 w-3 flex-shrink-0 text-cyan-300 animate-spin-slow"
                          />
                          <span>{profile.availabilityBadge}</span>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </RevealBlock>

          {/* Editorial Narrative Column */}
          <div className="lg:col-span-7">
            <RevealBlock delay={0.08}>
              {profile.shortBio && (
                <p className="font-serif-editorial text-3xl italic leading-[1.22] text-slate-100 sm:text-4xl lg:text-[42px]">
                  &ldquo;{profile.shortBio}&rdquo;
                </p>
              )}
            </RevealBlock>

            <RevealBlock delay={0.14}>
              <div className="mt-9 space-y-6 text-base leading-[1.82] text-slate-300/95 sm:text-[17px]">
                {paragraphs.map((para, i) => (
                  <p key={i} className={i === 0 ? 'editorial-dropcap' : ''}>
                    {para}
                  </p>
                ))}
              </div>
            </RevealBlock>

            {/* Open Hairline Metadata Rows (no boxy cards) */}
            {(profile.coursework || profile.interests || profile.email) && (
              <RevealBlock delay={0.2}>
                <div className="mt-12 divide-y divide-white/[0.09] border-y border-white/[0.09]">
                  {(profile.location || profile.availabilityBadge) && (
                    <div className="grid gap-3 py-6 sm:grid-cols-12 sm:items-start">
                      <div className="flex items-center gap-2.5 font-mono text-[11px] uppercase tracking-[0.2em] text-emerald-300 sm:col-span-4">
                        <FaGlobeAmericas aria-hidden="true" className="h-3.5 w-3.5 flex-shrink-0" />
                        <span>Location &amp; Mobility</span>
                      </div>
                      <p className="text-sm leading-relaxed text-slate-200 sm:col-span-8 sm:text-[15px]">
                        {profile.location && (
                          <span className="font-medium text-white">{profile.location}</span>
                        )}
                        {profile.location && profile.availabilityBadge && (
                          <span className="mx-2 text-white/30">•</span>
                        )}
                        {profile.availabilityBadge && (
                          <span className="text-emerald-200">{profile.availabilityBadge}</span>
                        )}
                        <span className="mt-1 block text-xs text-slate-400">
                          Originally from West Bengal, India — open to opportunities across India and internationally.
                        </span>
                      </p>
                    </div>
                  )}

                  {profile.coursework && (
                    <div className="grid gap-3 py-6 sm:grid-cols-12 sm:items-start">
                      <div className="flex items-center gap-2.5 font-mono text-[11px] uppercase tracking-[0.2em] text-cyan-300 sm:col-span-4">
                        <FaBookOpen className="h-3.5 w-3.5 flex-shrink-0" />
                        <span>Foundations</span>
                      </div>
                      <p className="text-sm leading-relaxed text-slate-200 sm:col-span-8 sm:text-[15px]">
                        {profile.coursework}
                      </p>
                    </div>
                  )}

                  {profile.interests && (
                    <div className="grid gap-3 py-6 sm:grid-cols-12 sm:items-start">
                      <div className="flex items-center gap-2.5 font-mono text-[11px] uppercase tracking-[0.2em] text-[#f3d299] sm:col-span-4">
                        <FaHeart className="h-3.5 w-3.5 flex-shrink-0" />
                        <span>Beyond Code</span>
                      </div>
                      <p className="text-sm leading-relaxed text-slate-200 sm:col-span-8 sm:text-[15px]">
                        {profile.interests}
                      </p>
                    </div>
                  )}
                </div>
              </RevealBlock>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
