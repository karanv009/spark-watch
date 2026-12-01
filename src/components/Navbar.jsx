'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Zap, Search, Menu, X } from 'lucide-react';

const NAV_LINKS = [
  { label: 'Home', href: '#', active: true },
  { label: 'Analytics', href: '#analytics' },
  { label: 'Buildings', href: '#buildings' },
  { label: 'About', href: '#about' },
  { label: 'Contact', href: '#contact' },
];

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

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
        <div className="flex items-center gap-3 shrink-0">
          <div className="w-9 h-9 rounded-xl bg-spark-dark/80 border border-spark-mint/30 flex items-center justify-center shadow-lg shadow-spark-dark/40">
            <Zap className="w-5 h-5 text-spark-amber" />
          </div>
          <div className="hidden xs:block">
            <div className="text-white font-bold text-sm tracking-wide leading-tight">
              SPARK-WATCH
            </div>
            <div className="text-spark-muted text-[10px] tracking-[0.15em] uppercase leading-tight">
              Smart Campus Monitoring
            </div>
          </div>
        </div>

        {/* ── Center: Navigation pill (desktop) ── */}
        <div className="relative overflow-hidden isolate hidden md:flex items-center bg-white/[0.04] backdrop-blur-sm rounded-full px-1.5 py-1 border border-white/[0.08]">
          {/* Gradient blob layer */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-1/2 z-0 w-24 h-24 lg:w-32 lg:h-32 rounded-full bg-gradient-to-r from-emerald-400 via-teal-400 to-green-300 opacity-35 blur-[22px] anim-navbar-blob"
          />
          {/* Glass layer */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-[1] rounded-full bg-spark-forest/25 backdrop-blur-sm"
          />
          {NAV_LINKS.map((link) => (
            <a
              key={link.label}
              href={link.href}
              className={`relative z-10 px-4 py-1.5 rounded-full text-sm font-medium transition-all duration-300 ${
                link.active
                  ? 'bg-spark-dark text-white shadow-lg shadow-spark-dark/40'
                  : 'text-white/60 hover:text-white hover:bg-white/[0.08]'
              }`}
            >
              {link.label}
            </a>
          ))}
        </div>

        {/* ── Right: Actions ── */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <button className="hidden sm:flex w-9 h-9 rounded-full bg-white/[0.04] border border-white/[0.08] items-center justify-center text-white/60 hover:text-white hover:bg-white/[0.08] transition-all duration-300">
            <Search className="w-4 h-4" />
          </button>
          <Link
            href="/login"
            className="hidden md:inline-flex items-center px-4 py-2 rounded-full bg-white/[0.06] text-white/90 text-sm font-medium border border-white/10 hover:bg-white/[0.12] hover:text-white transition-all duration-300"
          >
            Login
          </Link>
          <a
            href="#explore"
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
                link.active
                  ? 'bg-spark-dark text-white'
                  : 'text-white/60 hover:text-white hover:bg-white/[0.08]'
              }`}
              onClick={() => setMobileOpen(false)}
            >
              {link.label}
            </a>
          ))}
          <div className="relative z-10 pt-2 border-t border-white/10 space-y-1">
            <Link
              href="/login"
              onClick={() => setMobileOpen(false)}
              className="block px-4 py-2.5 rounded-xl text-sm font-medium text-white/90 hover:bg-white/[0.08]"
            >
              Login
            </Link>
            <a
              href="#explore"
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
