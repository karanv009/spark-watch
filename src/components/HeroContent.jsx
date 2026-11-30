'use client';

export default function HeroContent() {
  /** Auto-scroll through the animation as a quick "demo" */
  const handleWatchDemo = () => {
    window.scrollTo({ top: 3000, behavior: 'smooth' });
    setTimeout(() => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }, 5000);
  };

  return (
    <div className="fixed left-0 top-0 w-full h-full z-20 pointer-events-none flex flex-col justify-center px-6 md:pl-20 lg:pl-28 hero-fade">
      {/* ── Live campus monitoring label ── */}
      <div
        className="anim-fade-in"
        style={{ animationDelay: '0.5s' }}
      >
        <span className="inline-flex items-center gap-2 text-[11px] sm:text-xs md:text-sm text-spark-mint/80 font-medium tracking-wider uppercase">
          <span className="w-2 h-2 rounded-full bg-spark-mint animate-pulse" />
          Live Campus Monitoring&ensp;|&ensp;MNNIT Allahabad
        </span>
      </div>

      {/* ── Main heading ── */}
      <h1 className="mt-4 sm:mt-5 max-w-2xl">
        <span
          className="block text-3xl sm:text-4xl md:text-5xl lg:text-6xl xl:text-7xl font-bold text-white leading-[1.08] tracking-tight anim-slide-up"
          style={{ animationDelay: '0.7s' }}
        >
          A Smarter Campus.
        </span>
        <span
          className="block text-3xl sm:text-4xl md:text-5xl lg:text-6xl xl:text-7xl font-bold text-spark-mint leading-[1.08] tracking-tight anim-slide-up"
          style={{ animationDelay: '0.9s' }}
        >
          A Sustainable Future.
        </span>
      </h1>

      {/* ── Description ── */}
      <p
        className="mt-5 sm:mt-6 text-sm sm:text-base md:text-lg text-white/50 max-w-md font-light leading-relaxed anim-fade-in"
        style={{ animationDelay: '1.1s' }}
      >
        Monitor. Analyse. Optimise. Make every resource count.
      </p>

      {/* ── CTA buttons ── */}
      <div
        className="mt-6 sm:mt-8 flex flex-wrap gap-3 sm:gap-4 anim-slide-up"
        style={{ animationDelay: '1.3s', pointerEvents: 'auto' }}
      >
        <button
          onClick={() =>
            window.scrollTo({ top: window.innerHeight, behavior: 'smooth' })
          }
          className="px-6 sm:px-7 py-2.5 sm:py-3 rounded-full bg-spark-dark text-white font-semibold text-sm border border-spark-mint/30 hover:bg-spark-forest hover:border-spark-mint/50 transition-all duration-300 shadow-xl shadow-spark-dark/40 flex items-center gap-2"
        >
          Explore Campus
          <span className="text-spark-mint">↓</span>
        </button>

        <button
          onClick={handleWatchDemo}
          className="px-6 sm:px-7 py-2.5 sm:py-3 rounded-full bg-white/[0.04] backdrop-blur-sm text-white/70 font-medium text-sm border border-white/[0.1] hover:bg-white/[0.08] hover:text-white transition-all duration-300 flex items-center gap-2"
        >
          <span className="w-5 h-5 rounded-full bg-white/15 flex items-center justify-center">
            <span className="text-[10px] ml-[1px]">▶</span>
          </span>
          Watch Demo
        </button>
      </div>
    </div>
  );
}
