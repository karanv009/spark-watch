'use client';

import { useEffect, useRef } from 'react';
import { motion, useMotionTemplate, useReducedMotion, useSpring } from 'motion/react';

const CAMPUS_READY_EVENT = 'spark-watch:campus-ready';
const TITLE = 'Smart Campus';
const GATHER_DURATION = 1600;
const SCATTER_PADDING = 48;

function ParticleTitle() {
  const textRef = useRef(null);
  const canvasRef = useRef(null);

  useEffect(() => {
    const text = textRef.current;
    const canvas = canvasRef.current;
    const context = canvas.getContext('2d');
    const mask = document.createElement('canvas');
    const maskContext = mask.getContext('2d', { willReadFrequently: true });
    if (!context || !maskContext) return;

    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let animation;
    let introStart = null;

    function renderTitle() {
      cancelAnimationFrame(animation);
      canvas.style.visibility = 'hidden';
      text.style.opacity = '';
      if (motion.matches) return;

      const { width, height } = text.getBoundingClientRect();
      if (!width || !height) return;
      const style = window.getComputedStyle(text);
      mask.width = Math.ceil(width);
      mask.height = Math.ceil(height);
      maskContext.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
      maskContext.textBaseline = 'alphabetic';
      const metrics = maskContext.measureText(TITLE);
      const glyphHeight = metrics.actualBoundingBoxAscent + metrics.actualBoundingBoxDescent;
      const baseline = (height - glyphHeight) / 2 + metrics.actualBoundingBoxAscent;
      maskContext.fillText(TITLE, 0, baseline);

      const pixels = maskContext.getImageData(0, 0, mask.width, mask.height).data;
      const step = Math.max(2, Math.round(parseFloat(style.fontSize) / 22));
      const particles = [];
      for (let y = 1; y < mask.height; y += step) {
        for (let x = 1; x < mask.width; x += step) {
          if (pixels[(y * mask.width + x) * 4 + 3] < 150) continue;
          particles.push({
            x: x + SCATTER_PADDING,
            y: y + SCATTER_PADDING,
            scatterX: (Math.random() * 2 - 1) * SCATTER_PADDING,
            scatterY: (Math.random() * 2 - 1) * SCATTER_PADDING,
            accent: Math.random() < 0.14,
          });
        }
      }
      if (!particles.length) return;

      const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
      const canvasWidth = width + SCATTER_PADDING * 2;
      const canvasHeight = height + SCATTER_PADDING * 2;
      canvas.width = Math.ceil(canvasWidth * pixelRatio);
      canvas.height = Math.ceil(canvasHeight * pixelRatio);
      canvas.style.width = `${canvasWidth}px`;
      canvas.style.height = `${canvasHeight}px`;
      context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
      canvas.style.visibility = 'visible';
      text.style.opacity = '0';

      function draw(now) {
        const progress = introStart === null
          ? 1
          : Math.min(1, (now - introStart) / GATHER_DURATION);
        const remaining = (1 - progress) ** 3;
        context.clearRect(0, 0, canvasWidth, canvasHeight);
        context.globalAlpha = 0.35 + 0.65 * progress;

        for (const accent of [false, true]) {
          context.fillStyle = accent ? '#93e11a' : '#ffffff';
          context.beginPath();
          for (const particle of particles) {
            if (particle.accent !== accent) continue;
            const x = particle.x + particle.scatterX * remaining;
            const y = particle.y + particle.scatterY * remaining;
            const radius = step * 0.33;
            context.moveTo(x + radius, y);
            context.arc(x, y, radius, 0, Math.PI * 2);
          }
          context.fill();
        }
        if (progress < 1) animation = requestAnimationFrame(draw);
      }

      draw(performance.now());
    }

    function gather() {
      introStart = performance.now();
      renderTitle();
    }

    const observer = new ResizeObserver(renderTitle);
    observer.observe(text);
    motion.addEventListener('change', renderTitle);
    window.addEventListener(CAMPUS_READY_EVENT, gather);

    return () => {
      observer.disconnect();
      motion.removeEventListener('change', renderTitle);
      window.removeEventListener(CAMPUS_READY_EVENT, gather);
      cancelAnimationFrame(animation);
      text.style.opacity = '';
    };
  }, []);

  return (
    <span className="relative inline-block whitespace-nowrap tracking-normal">
      <span ref={textRef} className="inline-block">{TITLE}</span>
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none invisible absolute max-w-none"
        style={{ top: -SCATTER_PADDING, left: -SCATTER_PADDING }}
      />
    </span>
  );
}

function ExploreCampusButton() {
  const reducedMotion = useReducedMotion();
  const lightX = useSpring(100, { stiffness: 220, damping: 30 });
  const lightY = useSpring(100, { stiffness: 220, damping: 30 });
  const light = useMotionTemplate`radial-gradient(ellipse 55% 125% at ${lightX}% ${lightY}%, rgba(238, 255, 244, 0.98), rgba(181, 236, 203, 0.4) 45%, transparent 83%)`;
  const sheen = useMotionTemplate`radial-gradient(ellipse 65% 150% at ${lightX}% ${lightY}%, rgba(216, 243, 223, 0.25), transparent 78%)`;

  function moveLight(event) {
    if (reducedMotion || event.pointerType === 'touch') return;
    const { left, top, width, height } = event.currentTarget.getBoundingClientRect();
    lightX.set((event.clientX - left) / width * 100);
    lightY.set((event.clientY - top) / height * 100);
  }

  return (
    <button
      type="button"
      onClick={() => window.scrollTo({
        top: window.innerHeight,
        behavior: reducedMotion ? 'instant' : 'smooth',
      })}
      data-spark-pointer=""
      onPointerMove={moveLight}
      onPointerLeave={() => {
        lightX.set(100);
        lightY.set(100);
      }}
      className="relative isolate flex items-center gap-2 rounded-full border border-spark-mint/30 bg-spark-dark/85 px-6 py-2.5 text-sm font-semibold text-white shadow-lg shadow-spark-dark/40 backdrop-blur-md focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-spark-mint sm:px-7 sm:py-3"
    >
      <motion.span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 rounded-[inherit]"
        style={{ background: sheen }}
      />
      <motion.span
        aria-hidden="true"
        className="pointer-events-none absolute -inset-px rounded-[inherit] p-px"
        style={{
          background: light,
          mask: 'linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)',
          maskComposite: 'exclude',
        }}
      />
      Explore Campus
      <span aria-hidden="true" className="text-spark-mint">↓</span>
    </button>
  );
}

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
          <ParticleTitle />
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
        <ExploreCampusButton />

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
