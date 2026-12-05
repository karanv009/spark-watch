'use client';

import { useState, useEffect, useRef } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { Zap, Search, Menu, X, House, BarChart3, Building2, CircleHelp, Info, Mail, Monitor } from 'lucide-react';

// Match the opening scene's scroll-out range.
const OPENING_SCENE_END = 800;

const NAV_LINKS = [
  { label: 'Home', href: '#home', icon: House },
  { label: 'Analytics', href: '/analytics', icon: BarChart3 },
  { label: 'Buildings', href: '#facilities', icon: Building2 },
  { label: 'Savings', href: '#savings', icon: CircleHelp },
  { label: 'About', href: '/about', icon: Info },
  { label: 'Contact', href: '/contact', icon: Mail },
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

  const logoClass = 'flex h-11 w-11 items-center justify-center rounded-full border border-white/45 bg-white/15 shadow-inner shadow-white/20';
  const logoIcon = <span className="relative grid h-8 w-8 place-items-center"><Zap aria-hidden="true" className="h-7 w-7 -translate-x-1 text-amber-300 drop-shadow-[0_0_8px_rgba(255,203,97,0.45)]" /><span aria-hidden="true" className="absolute bottom-0 right-0 h-3.5 w-3.5 -rotate-12 rounded-bl-xl rounded-tr-xl bg-emerald-300 shadow-[0_0_8px_rgba(110,231,183,0.55)]" /></span>;

  return (
    <nav
      className="absolute inset-x-0 top-0 z-40 px-3 pt-3 transition-all duration-500 anim-fade-in-down sm:px-5 sm:pt-4"
      style={{ pointerEvents: 'auto' }}
    >
      <div className={`mx-auto flex max-w-[1360px] items-center justify-between gap-3 rounded-full border border-white/45 px-4 py-2.5 shadow-[0_12px_40px_rgba(8,18,28,0.2)] backdrop-blur-2xl transition-all duration-500 sm:px-7 ${scrolled ? 'bg-slate-950/55' : 'bg-slate-100/15'}`}>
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
                Follow electricity and water from campus buildings to individual meters. The walkthrough uses sample readings to show how usage trends and alerts can help spot waste.
              </p>
              <a href="/about" className="mt-3 inline-block text-sm font-semibold text-emerald-200 hover:underline">Read more about Spark Watch</a>
            </section>
          )}
          <div className="hidden xl:block">
            <div className="text-white font-bold text-base tracking-wide leading-tight drop-shadow-sm sm:text-[17px]">
              SPARK-WATCH
            </div>
            <div className="text-white/90 text-[9px] tracking-[0.11em] uppercase leading-tight sm:text-[10px] sm:tracking-[0.13em]">
              Smart Campus Monitoring
            </div>
          </div>
        </div>

        <div aria-hidden="true" className="hidden h-8 w-px bg-white/35 lg:block" />

        <div className="hidden items-center gap-1.5 rounded-full lg:flex">
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              aria-current={activeHref === link.href ? 'location' : undefined}
              onClick={() => setActiveHref(link.href)}
              className={`group relative isolate flex items-center gap-1.5 rounded-full border px-3 py-2 text-xs font-semibold text-white transition-colors duration-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-200 lg:gap-2 lg:px-3.5 lg:text-sm ${activeHref === link.href ? 'border-emerald-100/40 bg-emerald-200/25 text-white shadow-[inset_0_0_18px_rgba(110,231,183,0.22)]' : 'border-transparent hover:border-white/20 hover:bg-white/10'}`}
            >
              <span aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 overflow-hidden rounded-full">
                <span className="absolute inset-0 translate-y-full rounded-full bg-emerald-200/75 transition-transform duration-300 ease-out group-hover:translate-y-0 group-focus-visible:translate-y-0 motion-reduce:transition-none" />
              </span>
              <link.icon aria-hidden="true" className={`h-4 w-4 shrink-0 transition-colors duration-300 group-hover:text-slate-900 group-focus-visible:text-slate-900 ${activeHref === link.href ? 'text-emerald-100' : 'text-white/80'}`} />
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
                  className="pointer-events-none absolute inset-x-0 bottom-1 mx-auto h-1 w-1 rounded-full bg-emerald-100 group-hover:bg-slate-900 group-focus-visible:bg-slate-900"
                />
              )}
            </a>
          ))}
        </div>

        {/* ── Right: Actions ── */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <a href="/gallery" aria-label="Open gallery" title="Gallery" className="flex h-9 w-9 items-center justify-center rounded-full border border-white/30 bg-white/10 text-white/95 transition-all duration-300 hover:bg-white/20">
            <Search className="w-4 h-4" />
          </a>
          <a
            href="#live-monitoring"
            className="hidden lg:inline-flex items-center gap-2 rounded-full border border-emerald-100/40 bg-emerald-950/90 px-4 py-2.5 text-xs font-semibold text-white shadow-[0_5px_20px_rgba(16,90,59,0.3)] transition-all duration-300 hover:border-emerald-100/50 hover:bg-emerald-900 lg:px-5 lg:text-sm"
          >
            Monitor Campus
            <Monitor aria-hidden="true" className="h-4 w-4 text-emerald-100" />
            <span className="text-emerald-100">→</span>
          </a>

          {/* Mobile menu toggle */}
          <button
            className="flex h-9 w-9 items-center justify-center rounded-full border border-white/25 bg-white/10 text-white lg:hidden"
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
        <div className="relative isolate mt-2 overflow-hidden rounded-3xl border border-white/25 bg-slate-950/85 px-4 py-4 shadow-xl backdrop-blur-2xl lg:hidden">
          {/* Gradient blob layer */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-1/2 z-0 w-36 h-36 rounded-full bg-gradient-to-r from-emerald-400 via-teal-400 to-green-300 opacity-30 blur-[26px] anim-navbar-blob"
          />
          {/* Glass layer */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-[1] bg-slate-950/30 backdrop-blur-xl"
          />
          {NAV_LINKS.map((link) => (
            <a
              key={link.label}
              href={link.href}
              className={`relative z-10 block px-4 py-2.5 rounded-xl text-sm font-medium transition-all duration-300 ${
                activeHref === link.href
                  ? 'bg-emerald-300/20 text-white'
                  : 'text-white/85 hover:text-white hover:bg-white/10'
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
              className="block rounded-xl px-4 py-2.5 text-sm font-semibold text-emerald-100"
            >
              Monitor Campus →
            </a>
          </div>
        </div>
      )}
    </nav>
  );
}
