import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { FaCertificate, FaExpand, FaExternalLinkAlt, FaFilePdf, FaTimes } from 'react-icons/fa';
import { resolveAssetUrl } from '../lib/api';
import {
  EDITORIAL_EASE,
  RevealBlock,
  SectionHeader,
  SpotlightCard,
} from './motion/MotionPrimitives';

export default function Certificates({ certificates = [], section, index = '05' }) {
  const [preview, setPreview] = useState(null);

  useEffect(() => {
    if (!preview) return undefined;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e) => {
      if (e.key === 'Escape') setPreview(null);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKey);
    };
  }, [preview]);

  if (!certificates.length) return null;

  return (
    <section id="certificates" className="relative py-24 sm:py-32">
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">
        <SectionHeader
          index={index}
          eyebrow={section?.eyebrow || 'Credentials'}
          title={section?.title || 'Certificates'}
          subtitle={section?.subtitle}
          rightSlot={
            <span className="font-mono text-xs uppercase tracking-[0.2em] text-slate-400">
              {String(certificates.length).padStart(2, '0')} Verified
            </span>
          }
        />

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {certificates.map((cert, idx) => {
            const fileUrl = resolveAssetUrl(cert.fileUrl);
            const isPdf = cert.fileType === 'pdf' || cert.fileUrl?.toLowerCase().endsWith('.pdf');

            return (
              <RevealBlock key={cert.id} delay={Math.min(idx * 0.04, 0.24)}>
                <SpotlightCard
                  spotlightColor="rgba(243, 210, 153, 0.12)"
                  className="studio-surface flex h-full flex-col rounded-[1.5rem] transition-transform duration-300 hover:-translate-y-1"
                >
                  <button
                    type="button"
                    onClick={() => fileUrl && setPreview({ ...cert, resolvedUrl: fileUrl, isPdf })}
                    disabled={!fileUrl}
                    data-cursor={fileUrl ? 'expand' : undefined}
                    className="relative block aspect-[4/3] w-full overflow-hidden bg-[#0a101d] text-left disabled:cursor-default"
                  >
                    {fileUrl && !isPdf ? (
                      <img
                        src={fileUrl}
                        alt={cert.title}
                        loading="lazy"
                        decoding="async"
                        className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                      />
                    ) : (
                      <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-gradient-to-br from-slate-800/80 to-[#050912] p-4 text-center">
                        {isPdf ? (
                          <FaFilePdf className="h-10 w-10 text-rose-400" />
                        ) : (
                          <FaCertificate className="h-10 w-10 text-[#f3d299]/80" />
                        )}
                        <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-slate-400">
                          {isPdf ? 'PDF Credential' : 'Verified'}
                        </span>
                      </div>
                    )}

                    {fileUrl && (
                      <div className="absolute inset-0 flex items-center justify-center bg-black/45 opacity-0 backdrop-blur-[2px] transition-opacity duration-300 group-hover:opacity-100">
                        <span className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-black/70 px-3.5 py-1.5 font-mono text-[10px] uppercase tracking-[0.18em] text-white">
                          <FaExpand className="h-2.5 w-2.5" />
                          Inspect
                        </span>
                      </div>
                    )}
                  </button>

                  <div className="relative z-10 flex flex-1 flex-col p-5">
                    <div className="flex items-center justify-between gap-2 font-mono text-[10px] uppercase tracking-[0.18em]">
                      <span className="truncate text-[#f3d299]">{cert.issuer}</span>
                      {cert.issueDate && (
                        <span className="flex-shrink-0 text-slate-400">{cert.issueDate}</span>
                      )}
                    </div>

                    <h3 className="mt-2.5 font-display text-[17px] font-semibold leading-snug text-white">
                      {cert.title}
                    </h3>

                    {cert.description && (
                      <p className="mt-2 line-clamp-2 flex-1 text-xs leading-relaxed text-slate-400">
                        {cert.description}
                      </p>
                    )}

                    <div className="mt-4 flex items-center justify-between gap-2 border-t border-white/[0.08] pt-3.5">
                      {fileUrl ? (
                        <button
                          type="button"
                          onClick={() => setPreview({ ...cert, resolvedUrl: fileUrl, isPdf })}
                          className="font-mono text-[10px] uppercase tracking-[0.18em] text-slate-300 transition-colors hover:text-white"
                        >
                          Preview
                        </button>
                      ) : (
                        <span />
                      )}
                      {cert.credentialUrl && (
                        <a
                          href={cert.credentialUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.18em] text-cyan-300 transition-colors hover:text-cyan-200"
                        >
                          Verify
                          <FaExternalLinkAlt className="h-2.5 w-2.5" />
                        </a>
                      )}
                    </div>
                  </div>
                </SpotlightCard>
              </RevealBlock>
            );
          })}
        </div>
      </div>

      {/* Animated Lightbox Modal */}
      <AnimatePresence>
        {preview && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="cert-modal-title"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/88 p-4 backdrop-blur-md"
            onClick={() => setPreview(null)}
          >
            <motion.div
              initial={{ opacity: 0, y: 24, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 16, scale: 0.97 }}
              transition={{ duration: 0.32, ease: EDITORIAL_EASE }}
              className="studio-surface relative flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-[2rem] p-5 sm:p-6"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="mb-4 flex items-start justify-between gap-4">
                <div>
                  <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#f3d299]">
                    {preview.issuer}
                    {preview.issueDate ? ` / ${preview.issueDate}` : ''}
                  </p>
                  <h3
                    id="cert-modal-title"
                    className="mt-1 font-display text-xl font-semibold text-white sm:text-2xl"
                  >
                    {preview.title}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setPreview(null)}
                  aria-label="Close certificate preview"
                  className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full border border-white/15 bg-black/60 text-slate-200 transition-colors hover:border-cyan-300/60 hover:text-white"
                >
                  <FaTimes />
                </button>
              </div>

              <div className="flex-1 overflow-auto rounded-2xl border border-white/10 bg-[#03050a]">
                {preview.isPdf ? (
                  <iframe
                    src={preview.resolvedUrl}
                    title={preview.title}
                    className="h-[68vh] w-full"
                  />
                ) : (
                  <img
                    src={preview.resolvedUrl}
                    alt={preview.title}
                    className="mx-auto max-h-[70vh] w-auto object-contain"
                  />
                )}
              </div>

              <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
                <p className="max-w-xl text-xs leading-relaxed text-slate-400">
                  {preview.description}
                </p>
                <div className="flex gap-2.5">
                  <a
                    href={preview.resolvedUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-secondary !rounded-full !px-4 !py-2 !text-xs"
                  >
                    Open File
                  </a>
                  {preview.credentialUrl && (
                    <a
                      href={preview.credentialUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-primary !rounded-full !px-4 !py-2 !text-xs"
                    >
                      Verify Credential
                      <FaExternalLinkAlt className="h-2.5 w-2.5" />
                    </a>
                  )}
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
