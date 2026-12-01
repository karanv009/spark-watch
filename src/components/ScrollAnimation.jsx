'use client';

import { useRef, useEffect, useState } from 'react';
import { motion, useMotionValue, useReducedMotion, useSpring } from 'motion/react';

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

const HOSTEL_CARDS = [
  { title: 'Building overview', image: FRAMES[107], detail: 'Compare electricity and water use across buildings.' },
  { title: 'Lobby & common areas', image: FRAMES[284], detail: 'Check after-hours lighting use in shared spaces.' },
  { title: 'Electrical room', image: FRAMES[567], detail: 'Compare daily energy use in kWh to spot peaks.' },
  { title: 'Water management room', image: FRAMES[829], detail: 'Track litres used and flag days above the water limit.' },
];

const CARD_DISTANCE = 70;
const VERTICAL_DISTANCE = 50;
const CARD_DEPTH = 175;
const CARD_DELAY = 4000;

function HostelCardStack() {
  const [active, setActive] = useState(0);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [dragging, setDragging] = useState(false);
  const reducedMotion = useReducedMotion();
  const pointerX = useMotionValue(0);
  const parallaxX = useSpring(pointerX, { stiffness: 180, damping: 24 });

  useEffect(() => {
    if (hovered || focused || dragging || reducedMotion) return;

    const timer = window.setTimeout(() => {
      setActive((index) => (index + 1) % HOSTEL_CARDS.length);
    }, CARD_DELAY);
    return () => window.clearTimeout(timer);
  }, [active, hovered, focused, dragging, reducedMotion]);

  function swap(direction) {
    setActive((index) => (index + direction + HOSTEL_CARDS.length) % HOSTEL_CARDS.length);
  }

  return (
    <section
      aria-label="Explore parts of Hostel B"
      className="pointer-events-auto w-[min(70vw,355px)] self-start md:self-end"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => {
        setHovered(false);
        pointerX.set(0);
      }}
      onMouseMove={(event) => {
        if (reducedMotion) return;
        const bounds = event.currentTarget.getBoundingClientRect();
        pointerX.set((event.clientX - bounds.left - bounds.width / 2) * 0.5 * 0.1);
      }}
      onFocus={() => setFocused(true)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false);
      }}
    >
      <motion.div
        className="relative h-44 sm:h-52 md:h-64"
        style={{ perspective: 850, x: parallaxX }}
      >
        {HOSTEL_CARDS.map((card, index) => {
          const position = (index - active + HOSTEL_CARDS.length) % HOSTEL_CARDS.length;
          const front = position === 0;
          const spread = hovered && !reducedMotion ? 1.12 : 1;

          return (
            <motion.article
              key={card.title}
              aria-hidden={!front}
              initial={false}
              animate={{
                x: position * CARD_DISTANCE * spread,
                y: -position * VERTICAL_DISTANCE * spread,
                z: -position * CARD_DEPTH,
                skewY: reducedMotion ? 0 : 6,
                opacity: 1 - position * 0.5 / (HOSTEL_CARDS.length - 1),
              }}
              transition={reducedMotion ? { duration: 0 } : { type: 'spring', duration: 1, bounce: 0.15 }}
              drag={front && !reducedMotion ? 'x' : false}
              dragConstraints={{ left: 0, right: 0 }}
              dragElastic={0.45}
              dragMomentum={false}
              onDragStart={() => setDragging(true)}
              onDragEnd={(_, info) => {
                setDragging(false);
                if (Math.abs(info.offset.x) > 35 || Math.abs(info.velocity.x) > 300) {
                  swap(info.offset.x < 0 ? 1 : -1);
                }
              }}
              style={{
                zIndex: HOSTEL_CARDS.length - position,
                pointerEvents: front ? 'auto' : 'none',
                touchAction: 'pan-y',
              }}
              className="absolute inset-0 flex flex-col overflow-hidden rounded-[32px] border border-white/20 bg-[#111c19] shadow-2xl"
            >
              <h3 className="px-4 py-2 text-sm font-semibold text-spark-mint md:px-5 md:py-3">
                {card.title}
              </h3>
              <img
                src={card.image}
                alt=""
                draggable={false}
                className="min-h-0 w-full flex-1 object-cover"
              />
              <p className="px-4 py-2 text-xs leading-snug text-white/90 md:px-5 md:py-3 md:text-sm">
                {card.detail}
              </p>
            </motion.article>
          );
        })}
      </motion.div>
      <div className="relative z-10 mt-2 flex items-center justify-between gap-2 text-sm">
        <button type="button" onClick={() => swap(-1)} aria-label="Previous hostel card"
          className="rounded-full bg-black/80 px-3 py-1 text-white hover:bg-spark-forest">←</button>
        <span className="rounded-full bg-black/80 px-3 py-1 text-white">
          {active + 1} / {HOSTEL_CARDS.length}
        </span>
        <button type="button" onClick={() => swap(1)} aria-label="Next hostel card"
          className="rounded-full bg-black/80 px-3 py-1 text-white hover:bg-spark-forest">→</button>
      </div>
    </section>
  );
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
    showHostelCards: false,
  });
  const [progress, setProgress] = useState(0);
  const [loaded, setLoaded] = useState(false);
  const [showHostelCards, setShowHostelCards] = useState(false);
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

      const showCards = index > HOSTEL_EXTERIOR_START && index < HOSTEL_EXTERIOR_END;
      if (showCards !== state.showHostelCards) {
        state.showHostelCards = showCards;
        setShowHostelCards(showCards);
      }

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
        className="pointer-events-none fixed inset-x-0 bottom-20 z-10 flex flex-col gap-7 px-5 text-white md:bottom-14 md:flex-row md:items-end md:justify-between md:pl-28 md:pr-[max(6rem,9vw)]"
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

          <p className="mt-4 hidden items-center gap-2 text-sm font-medium text-spark-mint md:flex">
            Scroll to go inside <span aria-hidden="true">↓</span>
          </p>
        </div>
        {loaded && showHostelCards && <HostelCardStack />}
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
