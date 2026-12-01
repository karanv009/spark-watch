'use client';

import { useState, useEffect, useRef } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { Zap, Search, Menu, X } from 'lucide-react';

// Match the opening scene's scroll-out range.
const OPENING_SCENE_END = 800;

const NAV_LINKS = [
  { label: 'Home', href: '#home' },
  { label: 'Analytics', href: '#live-monitoring' },
  { label: 'Buildings', href: '#facilities' },
  { label: 'Savings', href: '#savings' },
  { label: 'Contact', href: '#contact' },
];

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [openingScene, setOpeningScene] = useState(true);
  const [projectOpen, setProjectOpen] = useState(false);
  const projectRef = useRef(null);
  const logoRef = useRef(null);
  const [activeHref, setActiveHref] = useState('#home');
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    function syncActiveLink() {
      const hash = window.location.hash;
      setActiveHref(NAV_LINKS.some((link) => link.href === hash) ? hash : '#home');
    }

    syncActiveLink();
    window.addEventListener('hashchange', syncActiveLink);
    return () => window.removeEventListener('hashchange', syncActiveLink);
  }, []);

  useEffect(() => {
    function handleScroll() {
      const scrollTop = window.scrollY;
      setScrolled(scrollTop > 50);
      setOpeningScene(scrollTop < OPENING_SCENE_END);
      if (scrollTop >= OPENING_SCENE_END) setProjectOpen(false);
    }
    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    if (!projectOpen) return;

    function dismissOnOutsidePress(event) {
      if (!projectRef.current?.contains(event.target)) setProjectOpen(false);
    }

    function dismissOnEscape(event) {
      if (event.key !== 'Escape') return;
      setProjectOpen(false);
      logoRef.current?.focus();
    }

    document.addEventListener('pointerdown', dismissOnOutsidePress);
    document.addEventListener('keydown', dismissOnEscape);
    return () => {
      document.removeEventListener('pointerdown', dismissOnOutsidePress);
      document.removeEventListener('keydown', dismissOnEscape);
    };
  }, [projectOpen]);

  const logoClass = 'flex h-9 w-9 items-center justify-center rounded-xl border border-spark-mint/30 bg-spark-dark/80 shadow-lg shadow-spark-dark/40';
  const logoIcon = <Zap aria-hidden="true" className="h-5 w-5 text-spark-amber" />;

  return (
    <nav
      className={`fixed top-0 left-0 right-0 z-40 transition-all duration-500 anim-fade-in-down ${
        scrolled
          ? 'bg-spark-forest/80 backdrop-blur-xl border-b border-white/10 shadow-xl shadow-black/20'
          : 'bg-white/[0.03] backdrop-blur-md border-b border-white/[0.06]'
      }`}
      style={{ pointerEvents: 'auto' }}
    >
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-3 flex items-center justify-between">
        {/* ── Left: Logo + Brand ── */}
        <div ref={projectRef} className="relative flex shrink-0 items-center gap-3">
          {openingScene ? (
            <button
              ref={logoRef}
              type="button"
              aria-label="About Spark Watch"
              aria-expanded={projectOpen}
              aria-controls="spark-watch-project"
              onClick={() => {
                if (window.scrollY >= OPENING_SCENE_END) return;
                setMobileOpen(false);
                setProjectOpen((open) => !open);
              }}
              className={`${logoClass} hover:bg-spark-forest focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-spark-mint`}
            >
              {logoIcon}
            </button>
          ) : (
            <div className={logoClass}>{logoIcon}</div>
          )}
          {openingScene && (
            <section
              id="spark-watch-project"
              aria-labelledby="spark-watch-project-title"
              hidden={!projectOpen}
              className="absolute left-0 top-full z-50 mt-3 w-[min(20rem,calc(100vw-2rem))] rounded-2xl border border-spark-mint/20 bg-[#101d18]/95 p-5 text-white shadow-2xl backdrop-blur-md"
            >
              <h2 id="spark-watch-project-title" className="text-lg font-semibold">About Spark Watch</h2>
              <p className="mt-2 text-sm leading-relaxed text-white/90">
                A sustainability and energy monitoring prototype for MNNIT Allahabad.
              </p>
              <p className="mt-2 text-sm leading-relaxed text-white/80">
                Follow electricity and water from campus buildings to individual meters. The walkthrough uses demo data to show how usage trends and alerts can help spot waste.
              </p>
            </section>
          )}
          <div className="hidden xs:block">
            <div className="text-white font-bold text-sm tracking-wide leading-tight">
              SPARK-WATCH
            </div>
            <div className="text-spark-muted text-[10px] tracking-[0.15em] uppercase leading-tight">
              Smart Campus Monitoring
            </div>
          </div>
        </div>

        <div className="hidden items-center gap-1 rounded-full border border-white/15 bg-spark-dark/70 p-1 shadow-lg shadow-black/20 backdrop-blur-md md:flex">
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              aria-current={activeHref === link.href ? 'location' : undefined}
              onClick={() => setActiveHref(link.href)}
              className="group relative isolate rounded-full border border-white/10 bg-white/[0.06] px-3 py-2 text-sm font-medium text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-spark-mint lg:px-4"
            >
              <span aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 overflow-hidden rounded-full">
                <span className="absolute inset-0 translate-y-full rounded-full bg-spark-mint transition-transform duration-300 ease-out group-hover:translate-y-0 group-focus-visible:translate-y-0 motion-reduce:transition-none" />
              </span>
              <span className="relative block h-5 overflow-hidden leading-5">
                <span className="block transition-transform duration-300 ease-out group-hover:-translate-y-full group-focus-visible:-translate-y-full motion-reduce:transition-none">
                  {link.label}
                </span>
                <span aria-hidden="true" className="absolute inset-x-0 top-full text-spark-dark transition-transform duration-300 ease-out group-hover:-translate-y-full group-focus-visible:-translate-y-full motion-reduce:transition-none">
                  {link.label}
                </span>
              </span>
              {activeHref === link.href && (
                <motion.span
                  aria-hidden="true"
                  layoutId={reducedMotion ? undefined : 'campus-nav-active-dot'}
                  transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                  className="pointer-events-none absolute inset-x-0 bottom-1 mx-auto h-1 w-1 rounded-full bg-spark-mint group-hover:bg-spark-dark group-focus-visible:bg-spark-dark"
                />
              )}
            </a>
          ))}
        </div>

        {/* ── Right: Actions ── */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <button className="hidden sm:flex w-9 h-9 rounded-full bg-white/[0.04] border border-white/[0.08] items-center justify-center text-white/60 hover:text-white hover:bg-white/[0.08] transition-all duration-300">
            <Search className="w-4 h-4" />
          </button>
          <a
            href="#live-monitoring"
            className="hidden md:inline-flex items-center gap-2 px-5 py-2 rounded-full bg-spark-dark text-white text-sm font-semibold border border-spark-mint/20 hover:bg-spark-forest hover:border-spark-mint/40 transition-all duration-300 shadow-lg shadow-spark-dark/30"
          >
            Monitor Campus
            <span className="text-spark-mint">→</span>
          </a>

          {/* Mobile menu toggle */}
          <button
            className="md:hidden w-9 h-9 rounded-full bg-white/[0.06] border border-white/10 flex items-center justify-center text-white"
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label="Toggle menu"
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? (
              <X className="w-4 h-4" />
            ) : (
              <Menu className="w-4 h-4" />
            )}
          </button>
        </div>
      </div>

      {/* ── Mobile nav dropdown ── */}
      {mobileOpen && (
        <div className="relative overflow-hidden isolate md:hidden bg-spark-forest/90 backdrop-blur-xl border-t border-white/10 px-4 py-4 space-y-1">
          {/* Gradient blob layer */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-1/2 z-0 w-36 h-36 rounded-full bg-gradient-to-r from-emerald-400 via-teal-400 to-green-300 opacity-30 blur-[26px] anim-navbar-blob"
          />
          {/* Glass layer */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-[1] bg-spark-forest/35 backdrop-blur-xl"
          />
          {NAV_LINKS.map((link) => (
            <a
              key={link.label}
              href={link.href}
              className={`relative z-10 block px-4 py-2.5 rounded-xl text-sm font-medium transition-all duration-300 ${
                activeHref === link.href
                  ? 'bg-spark-dark text-white'
                  : 'text-white/60 hover:text-white hover:bg-white/[0.08]'
              }`}
              aria-current={activeHref === link.href ? 'location' : undefined}
              onClick={() => {
                setActiveHref(link.href);
                setMobileOpen(false);
              }}
            >
              {link.label}
            </a>
          ))}
          <div className="relative z-10 pt-2 border-t border-white/10">
            <a
              href="#live-monitoring"
              onClick={() => setMobileOpen(false)}
              className="block px-4 py-2.5 rounded-xl text-sm font-semibold text-spark-mint"
            >
              Monitor Campus →
            </a>
          </div>
        </div>
      )}
    </nav>
  );
}
