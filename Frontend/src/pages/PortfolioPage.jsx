import { useEffect, useState } from 'react';
import { motion, MotionConfig } from 'framer-motion';
import { portfolioApi } from '../lib/api';
import Navbar from '../components/Navbar';
import Hero from '../components/Hero';
import About from '../components/About';
import Skill from '../components/Skill';
import Projects from '../components/Projects';
import ExperienceEducation from '../components/ExperienceEducation';
import Certificates from '../components/Certificate';
import Highlights from '../components/Highlights';
import Contact from '../components/Contact';
import Footer from '../components/Footer';
import { AmbientCursor, ScrollProgressBar } from '../components/motion/MotionPrimitives';

export default function PortfolioPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadPortfolio = async () => {
    setLoading(true);
    setError('');
    try {
      const payload = await portfolioApi.getPublic();
      setData(payload);

      if (payload?.profile?.seoTitle) {
        document.title = payload.profile.seoTitle;
      } else if (payload?.profile?.fullName) {
        document.title = `${payload.profile.fullName} — Portfolio`;
      }
      if (payload?.profile?.seoDescription) {
        let meta = document.querySelector('meta[name="description"]');
        if (!meta) {
          meta = document.createElement('meta');
          meta.setAttribute('name', 'description');
          document.head.appendChild(meta);
        }
        meta.setAttribute('content', payload.profile.seoDescription);
      }
    } catch (err) {
      setError(err.message || 'Could not load portfolio content.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPortfolio();
  }, []);

  if (loading) {
    return (
      <div className="portfolio-canvas relative flex min-h-screen flex-col items-center justify-center overflow-hidden px-5">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 noise-grain opacity-[0.04]"
        />
        <motion.div
          initial={{ opacity: 0, scale: 0.92 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.45 }}
          className="relative flex flex-col items-center gap-6"
        >
          <div className="relative flex h-16 w-16 items-center justify-center rounded-2xl border border-white/15 bg-white/[0.03] backdrop-blur-xl">
            <span className="font-serif-editorial text-3xl italic text-gradient-champagne">P</span>
            <motion.span
              aria-hidden="true"
              animate={{ rotate: 360 }}
              transition={{ duration: 2.2, repeat: Infinity, ease: 'linear' }}
              className="absolute -inset-2 rounded-[1.4rem] border border-transparent border-t-cyan-400/70 border-r-emerald-300/40"
            />
          </div>
          <div className="flex flex-col items-center gap-2">
            <div className="h-[2px] w-40 overflow-hidden rounded-full bg-white/10">
              <motion.div
                initial={{ x: '-100%' }}
                animate={{ x: '100%' }}
                transition={{ duration: 1.1, repeat: Infinity, ease: 'easeInOut' }}
                className="h-full w-1/2 bg-gradient-to-r from-transparent via-cyan-300 to-transparent"
              />
            </div>
            <p className="font-mono text-[10px] uppercase tracking-[0.28em] text-slate-400">
              Loading Experience
            </p>
          </div>
        </motion.div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="portfolio-canvas flex min-h-screen items-center justify-center px-5">
        <div className="studio-surface max-w-md rounded-3xl p-8 text-center">
          <h1 className="font-display text-2xl font-bold text-white">Portfolio Unavailable</h1>
          <p className="mt-3 text-sm text-slate-400">
            {error || 'Make sure the backend API server is running.'}
          </p>
          <button type="button" onClick={loadPortfolio} className="btn-primary mt-6">
            Try Again
          </button>
        </div>
      </div>
    );
  }

  const sectionMap = {};
  for (const s of data.sections || []) {
    sectionMap[s.key] = s;
  }

  const sectionOrder = (data.sections || []).map((s) => s.key);
  let chapterCounter = 0;

  const renderSection = (key) => {
    const meta = sectionMap[key];
    const nextIndex = key === 'hero' ? '' : String(++chapterCounter).padStart(2, '0');

    switch (key) {
      case 'hero':
        return (
          <Hero
            key={key}
            profile={data.profile}
            socialLinks={data.socialLinks}
            skills={data.skills}
          />
        );
      case 'about':
        return <About key={key} profile={data.profile} section={meta} index={nextIndex} />;
      case 'skills':
        return <Skill key={key} skills={data.skills} section={meta} index={nextIndex} />;
      case 'projects':
        return <Projects key={key} projects={data.projects} section={meta} index={nextIndex} />;
      case 'experience':
        return (
          <ExperienceEducation
            key={key}
            experiences={data.experiences}
            education={data.education}
            section={meta}
            index={nextIndex}
          />
        );
      case 'certificates':
        return (
          <Certificates
            key={key}
            certificates={data.certificates}
            section={meta}
            index={nextIndex}
          />
        );
      case 'highlights':
        return (
          <Highlights
            key={key}
            achievements={data.achievements}
            testimonials={data.testimonials}
            section={meta}
            index={nextIndex}
          />
        );
      case 'contact':
        return (
          <Contact
            key={key}
            profile={data.profile}
            socialLinks={data.socialLinks}
            section={meta}
            index={nextIndex}
          />
        );
      default:
        return null;
    }
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="portfolio-canvas relative min-h-screen overflow-x-clip text-slate-100">
        {/* Subtle tactile film grain overlay */}
        <div
          aria-hidden="true"
          className="noise-grain pointer-events-none fixed inset-0 z-[1] opacity-[0.032]"
        />

        <ScrollProgressBar />
        <AmbientCursor />

        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[70] focus:rounded-lg focus:bg-cyan-400 focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-slate-950"
        >
          Skip to content
        </a>

        <Navbar brandName={data.profile?.brandName} navItems={data.navItems} />

        <main id="main-content" className="relative z-10">
          {sectionOrder.map(renderSection)}
        </main>

        <Footer profile={data.profile} socialLinks={data.socialLinks} />
      </div>
    </MotionConfig>
  );
}
