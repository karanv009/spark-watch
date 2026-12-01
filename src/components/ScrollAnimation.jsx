'use client';

import { useRef, useEffect, useState } from 'react';
import { Droplets, Zap } from 'lucide-react';

/* ─── Frame manifest ─────────────────────────── */
const FRAMES = [];
for (let i = 1; i <= 300; i++)
  FRAMES.push(`/phase1frame/ezgif-frame-${String(i).padStart(3, '0')}.jpg`);
for (let i = 1; i <= 270; i++)
  FRAMES.push(`/phase2frame/ezgif-frame-${String(i).padStart(3, '0')}.jpg`);
for (let i = 1; i <= 277; i++)
  FRAMES.push(`/phase3frame/ezgif-frame-${String(i).padStart(3, '0')}.jpg`);

const TOTAL_FRAMES = FRAMES.length; // 847
const BATCH_SIZE = 20;
const HERO_FADE_DISTANCE = 800; // px of scroll before hero UI fully fades

// Zero-based canvas frames around the straight-on view of Hostel B.
const HOSTEL_EXTERIOR_START = 86;
const HOSTEL_EXTERIOR_END = 165;
const HOSTEL_EXTERIOR_FADE_FRAMES = 18;

function getHostelExteriorOpacity(frame) {
  return Math.max(0, Math.min(
    1,
    (frame - HOSTEL_EXTERIOR_START) / HOSTEL_EXTERIOR_FADE_FRAMES,
    (HOSTEL_EXTERIOR_END - frame) / HOSTEL_EXTERIOR_FADE_FRAMES,
  ));
}

// The lobby transitions into the hallway around this canvas frame.
const HALLWAY_START_FRAME = 400;
const CURSOR_LINGER_MS = 2600;

function useSmokeCursor(cursorRef, sceneFrameRef, loaded) {
  useEffect(() => {
    if (!loaded) return;

    const canvas = cursorRef.current;
    const context = canvas.getContext('2d');
    if (!context) return;

    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const points = [];
    let animation = null;

    function clear() {
      if (animation !== null) cancelAnimationFrame(animation);
      animation = null;
      points.length = 0;
      context.clearRect(0, 0, canvas.width, canvas.height);
    }

    function resize() {
      clear();
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    }

    function render(now) {
      animation = null;
      if (motion.matches || sceneFrameRef.current >= HALLWAY_START_FRAME) {
        clear();
        return;
      }

      while (points.length && now - points[0].time >= CURSOR_LINGER_MS) {
        points.shift();
      }
      context.clearRect(0, 0, canvas.width, canvas.height);
      for (const point of points) {
        const age = Math.max(0, (now - point.time) / CURSOR_LINGER_MS);
        const radius = (point.burst ? 38 : 13) + age * 22;
        const x = point.x + point.drift * age;
        const y = point.y - age * 15;
        const glow = context.createRadialGradient(x, y, 0, x, y, radius);
        glow.addColorStop(0, 'rgba(255, 255, 255, 0.34)');
        glow.addColorStop(0.18, 'rgba(255, 255, 255, 0.17)');
        glow.addColorStop(0.52, 'rgba(154, 154, 168, 0.08)');
        glow.addColorStop(1, 'rgba(154, 154, 168, 0)');
        context.globalAlpha = (1 - age) ** 2;
        context.fillStyle = glow;
        context.fillRect(x - radius, y - radius, radius * 2, radius * 2);
      }
      context.globalAlpha = 1;
      if (points.length) animation = requestAnimationFrame(render);
    }

    function addPoint(event) {
      if (event.pointerType !== 'mouse' || motion.matches ||
          sceneFrameRef.current >= HALLWAY_START_FRAME) return;

      const burst = event.type === 'pointerdown';
      const previous = points[points.length - 1];
      if (!burst && previous &&
          Math.hypot(event.clientX - previous.x, event.clientY - previous.y) < 3) return;
      points.push({
        x: event.clientX,
        y: event.clientY,
        time: performance.now(),
        drift: (Math.random() - 0.5) * 22,
        burst,
      });
      if (points.length > 140) points.shift();
      if (animation === null) animation = requestAnimationFrame(render);
    }

    resize();
    window.addEventListener('resize', resize);
    window.addEventListener('pointermove', addPoint, { passive: true });
    window.addEventListener('pointerdown', addPoint, { passive: true });
    motion.addEventListener('change', clear);
    return () => {
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', addPoint);
      window.removeEventListener('pointerdown', addPoint);
      motion.removeEventListener('change', clear);
      clear();
    };
  }, [cursorRef, sceneFrameRef, loaded]);
}

export default function ScrollAnimation() {
  const canvasRef = useRef(null);
  const cursorRef = useRef(null);
  const sceneFrameRef = useRef(0);
  const hostelExteriorRef = useRef(null);
  const stateRef = useRef({
    images: new Array(TOTAL_FRAMES).fill(null),
    currentFrame: 0,
    targetFrame: 0,
    raf: null,
  });
  const [progress, setProgress] = useState(0);
  const [loaded, setLoaded] = useState(false);
  useSmokeCursor(cursorRef, sceneFrameRef, loaded);

  useEffect(() => {
    if (!loaded) return;

    // Start the title reveal as the loading overlay clears.
    const timer = window.setTimeout(() => {
      window.dispatchEvent(new Event('spark-watch:campus-ready'));
    }, 350);
    return () => window.clearTimeout(timer);
  }, [loaded]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    const state = stateRef.current;

    /* ── Draw a single frame (cover-fit) ── */
    function drawFrame(index) {
      const img = state.images[index];
      if (!img || !ctx) return;

      const cw = canvas.width;
      const ch = canvas.height;
      const iw = img.naturalWidth;
      const ih = img.naturalHeight;

      const scale = Math.max(cw / iw, ch / ih);
      const dw = iw * scale;
      const dh = ih * scale;
      const dx = (cw - dw) / 2;
      const dy = (ch - dh) / 2;

      ctx.clearRect(0, 0, cw, ch);
      ctx.drawImage(img, dx, dy, dw, dh);
      sceneFrameRef.current = index;

      const overlay = hostelExteriorRef.current;
      if (overlay) {
        const opacity = getHostelExteriorOpacity(index);
        overlay.style.opacity = String(opacity);
        overlay.style.visibility = opacity > 0 ? 'visible' : 'hidden';
      }
    }

    /* ── Smooth interpolation loop ── */
    function animate() {
      const diff = state.targetFrame - state.currentFrame;
      if (Math.abs(diff) > 0.5) {
        state.currentFrame += diff * 0.15;
        drawFrame(Math.round(state.currentFrame));
      } else {
        state.currentFrame = state.targetFrame;
        drawFrame(state.targetFrame);
      }
      state.raf = requestAnimationFrame(animate);
    }

    /* ── Resize canvas to viewport ── */
    function resize() {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      drawFrame(Math.round(state.currentFrame));
    }

    /* ── Scroll handler: maps scroll position → frame index
         and sets the --hero-fade CSS custom property ── */
    function onScroll() {
      const scrollTop = window.scrollY;
      const maxScroll = document.body.scrollHeight - window.innerHeight;
      const fraction = maxScroll > 0
        ? Math.max(0, Math.min(1, scrollTop / maxScroll))
        : 0;
      state.targetFrame = Math.min(
        TOTAL_FRAMES - 1,
        Math.floor(fraction * TOTAL_FRAMES),
      );

      // Drive the hero overlay fade via a CSS custom property
      const heroFade = Math.max(0, 1 - scrollTop / HERO_FADE_DISTANCE);
      document.documentElement.style.setProperty(
        '--hero-fade',
        heroFade.toFixed(4),
      );
    }

    /* ── Load images in batches ── */
    let loadedCount = 0;
    function loadBatch(batchIndex) {
      const start = batchIndex * BATCH_SIZE;
      const end = Math.min(start + BATCH_SIZE, TOTAL_FRAMES);
      const promises = [];

      for (let i = start; i < end; i++) {
        promises.push(
          new Promise((resolve) => {
            const img = new Image();
            img.onload = () => {
              state.images[i] = img;
              loadedCount++;
              setProgress(loadedCount / TOTAL_FRAMES);
              resolve();
            };
            img.onerror = () => {
              loadedCount++;
              setProgress(loadedCount / TOTAL_FRAMES);
              resolve();
            };
            img.src = FRAMES[i];
          }),
        );
      }

      Promise.all(promises).then(() => {
        if ((batchIndex + 1) * BATCH_SIZE < TOTAL_FRAMES) {
          setTimeout(() => loadBatch(batchIndex + 1), 0);
        } else {
          setLoaded(true);
        }
      });
    }

    /* ── Initialise ── */
    resize();
    window.addEventListener('resize', resize);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    loadBatch(0);

    // Start animation loop once the first frame is ready
    const checkFirst = setInterval(() => {
      if (state.images[0]) {
        drawFrame(0);
        clearInterval(checkFirst);
        state.raf = requestAnimationFrame(animate);
      }
    }, 50);

    /* ── Cleanup ── */
    return () => {
      window.removeEventListener('resize', resize);
      window.removeEventListener('scroll', onScroll);
      clearInterval(checkFirst);
      if (state.raf) cancelAnimationFrame(state.raf);
    };
  }, []); // runs once on mount

  return (
    <>
      {/* ── Loading overlay ── */}
      <div
        className={`fixed inset-0 z-50 flex items-center justify-center bg-black transition-opacity duration-500 ${
          loaded ? 'opacity-0 pointer-events-none' : ''
        }`}
      >
        <div className="flex flex-col items-center gap-4">
          <div className="text-white/60 text-sm font-medium tracking-widest uppercase">
            Loading Campus
          </div>
          <div className="w-72 h-1 bg-white/10 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-spark-mint to-spark-amber rounded-full transition-all duration-150 ease-out"
              style={{ width: `${progress * 100}%` }}
            />
          </div>
          <div className="text-white/30 text-xs">
            {Math.round(progress * 100)}%
          </div>
        </div>
      </div>

      <section
        ref={hostelExteriorRef}
        aria-labelledby="hostel-exterior-title"
        className="pointer-events-none fixed inset-x-0 bottom-20 z-10 px-5 text-white md:bottom-14 md:px-0 md:pl-28"
        style={{ opacity: 0, visibility: 'hidden' }}
      >
        <div className="max-w-xs rounded-2xl border border-white/15 bg-black/75 p-4 shadow-xl backdrop-blur-md md:max-w-sm md:p-6">
          <p className="text-sm font-medium text-spark-mint">MNNIT Allahabad</p>
          <h2
            id="hostel-exterior-title"
            className="mt-1 text-2xl font-semibold tracking-tight md:text-4xl"
          >
            Explore Hostel B
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-white/90">
            Follow the hostel’s electricity and water supply to the meters that record usage.
          </p>

          <dl className="mt-4 grid grid-cols-2 gap-2">
            <div className="rounded-xl bg-spark-amber/10 p-3">
              <dt className="flex items-center gap-2 text-sm font-semibold text-spark-amber">
                <Zap aria-hidden="true" className="h-4 w-4 shrink-0" />
                Electricity
              </dt>
              <dd className="mt-1 text-xs text-white/80">Energy used · kWh</dd>
            </div>
            <div className="rounded-xl bg-spark-water/10 p-3">
              <dt className="flex items-center gap-2 text-sm font-semibold text-spark-water">
                <Droplets aria-hidden="true" className="h-4 w-4 shrink-0" />
                Water
              </dt>
              <dd className="mt-1 text-xs text-white/80">Volume used · L</dd>
            </div>
          </dl>

          <p className="mt-4 flex items-center gap-2 text-sm font-medium text-spark-mint">
            Scroll to go inside <span aria-hidden="true">↓</span>
          </p>
        </div>
      </section>

      <canvas
        ref={cursorRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-40 h-full w-full"
      />

      {/* ── Canvas (fixed viewport background) ── */}
      <canvas
        ref={canvasRef}
        className="fixed top-0 left-0 w-screen h-screen block"
        style={{ zIndex: 0 }}
      />
    </>
  );
}
