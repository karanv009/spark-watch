'use client';

import { useRef, useEffect, useState } from 'react';
import { motion, useMotionTemplate, useReducedMotion, useSpring, useTransform } from 'motion/react';
import WalkthroughScenes from '@/components/WalkthroughScenes';
import { getSceneAnimation, LATER_SCENES, WALKTHROUGH_STEPS } from '@/lib/walkthrough';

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

function clampProgress(value) {
  return Math.max(0, Math.min(1, value));
}

function getHostelSceneProgress(frame) {
  return {
    entryOffset: 1 - clampProgress((frame - HOSTEL_EXTERIOR_START) / HOSTEL_EXTERIOR_FADE_FRAMES),
    exitOffset: 1 - clampProgress((HOSTEL_EXTERIOR_END - frame) / HOSTEL_EXTERIOR_FADE_FRAMES),
  };
}

const HOSTEL_CARDS = [
  { title: 'Building overview', image: FRAMES[107], detail: 'Compare electricity and water use across buildings.' },
  { title: 'Lobby & common areas', image: FRAMES[284], detail: 'Check after-hours lighting use in shared spaces.' },
  { title: 'Electrical room', electricity: true, image: FRAMES[567], detail: 'Compare daily energy use in kWh to spot peaks.' },
  { title: 'Water management room', image: FRAMES[829], detail: 'Track litres used and flag days above the water limit.' },
];

const CARD_DISTANCE = 70;
const VERTICAL_DISTANCE = 50;
const CARD_DEPTH = 175;
const CARD_DELAY = 4000;

function HostelCardStack() {
  const reducedMotion = useReducedMotion();
  const [active, setActive] = useState(0);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [dragging, setDragging] = useState(false);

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
      className="hostel-scroll hostel-stack pointer-events-auto w-[min(70vw,355px)] self-start md:self-end md:order-last"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => {
        setHovered(false);
      }}
      onFocus={() => setFocused(true)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false);
      }}
    >
      <motion.div
        className="relative h-44 sm:h-52 md:h-64"
        style={{ perspective: 850, transformPerspective: 850 }}
      >
        {HOSTEL_CARDS.map((card, index) => {
          const position = (index - active + HOSTEL_CARDS.length) % HOSTEL_CARDS.length;
          const front = position === 0;
          const spread = hovered && !reducedMotion ? 1.12 : 1;

          return (
            <motion.article
              key={card.title}
              aria-hidden={!front}
              data-spark-pointer={front && card.electricity ? '' : undefined}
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
              className="absolute inset-0 flex flex-col overflow-hidden rounded-[32px] border border-spark-mint/20 bg-[#111c19]/90 shadow-2xl"
            >
              <h3 className="relative px-4 py-2 text-sm font-semibold text-spark-mint md:px-5 md:py-3">
                {card.title}
              </h3>
              <img
                src={card.image}
                alt=""
                draggable={false}
                className="min-h-0 w-full flex-1 object-cover"
              />
              <p className="relative px-4 py-2 text-xs leading-snug text-white/90 md:px-5 md:py-3 md:text-sm">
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
  const reducedMotion = useReducedMotion();
  const cardX = useSpring(0, { stiffness: 200, damping: 26 });
  const cardY = useSpring(0, { stiffness: 200, damping: 26 });
  const glowVisible = useSpring(0, { stiffness: 200, damping: 26 });
  const cardRotateX = useTransform(cardY, (value) => -value * 8);
  const cardRotateY = useTransform(cardX, (value) => value * 10);
  const glowX = useTransform(cardX, [-1, 1], [0, 100]);
  const glowY = useTransform(cardY, [-1, 1], [0, 100]);
  const cardGlow = useMotionTemplate`radial-gradient(circle at ${glowX}% ${glowY}%, rgba(193, 255, 216, 0.2), transparent 65%)`;

  const canvasRef = useRef(null);
  const hostelExteriorRef = useRef(null);
  const laterScenesRef = useRef(null);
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
    let lastSceneStep = -1;
    let activeScenePanel;
    let lastPaintedImage;

    function drawFrame(step) {
      const index = Math.min(step, TOTAL_FRAMES - 1);
      const img = state.images[index];
      if (!img || !ctx) return;

      if (img !== lastPaintedImage) {
        const cw = canvas.width;
        const ch = canvas.height;
        const scale = Math.max(cw / img.naturalWidth, ch / img.naturalHeight);
        const width = img.naturalWidth * scale;
        const height = img.naturalHeight * scale;

        ctx.clearRect(0, 0, cw, ch);
        ctx.drawImage(img, (cw - width) / 2, (ch - height) / 2, width, height);
        lastPaintedImage = img;
      }

      if (step === lastSceneStep) return;
      lastSceneStep = step;

      const showCards = index > HOSTEL_EXTERIOR_START && index < HOSTEL_EXTERIOR_END;
      if (showCards !== state.showHostelCards) {
        state.showHostelCards = showCards;
        setShowHostelCards(showCards);
      }

      const overlay = hostelExteriorRef.current;
      if (overlay) {
        const { entryOffset, exitOffset } = getHostelSceneProgress(index);
        overlay.style.setProperty('--hostel-entry', String(entryOffset));
        overlay.style.setProperty('--hostel-exit', String(exitOffset));
        overlay.style.visibility = showCards ? 'visible' : 'hidden';
      }

      const sceneIndex = LATER_SCENES.findIndex(({ start, end }) =>
        step > start && (end === undefined || step < end),
      );
      const scenePanel = laterScenesRef.current?.children[sceneIndex];
      if (activeScenePanel && activeScenePanel !== scenePanel) activeScenePanel.hidden = true;
      activeScenePanel = scenePanel;

      if (scenePanel) {
        const { enter, exit } = getSceneAnimation(step, LATER_SCENES[sceneIndex]);
        scenePanel.style.setProperty('--scene-enter', String(enter));
        scenePanel.style.setProperty('--scene-exit', String(exit));
        scenePanel.hidden = false;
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
      lastPaintedImage = undefined;
      drawFrame(Math.round(state.currentFrame));
      onScroll();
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
        WALKTHROUGH_STEPS - 1,
        Math.floor(fraction * WALKTHROUGH_STEPS),
      );

      // Drive the hero overlay fade via a CSS custom property
      const heroFade = Math.max(0, 1 - scrollTop / HERO_FADE_DISTANCE);
      document.documentElement.style.setProperty(
        '--hero-fade',
        heroFade.toFixed(4),
      );
      document.documentElement.style.setProperty(
        '--hero-visibility',
        heroFade > 0 ? 'visible' : 'hidden',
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
        className="pointer-events-none fixed inset-x-0 bottom-20 z-10 flex flex-col gap-7 px-5 text-white md:bottom-8 md:flex-row md:items-end md:justify-between md:pl-28 md:pr-8 lg:pr-10"
        style={{ visibility: 'hidden' }}
      >
        <motion.div
          className="hostel-scroll hostel-panel pointer-events-auto max-w-xs md:order-first md:max-w-sm"
          onPointerMove={(event) => {
            if (reducedMotion || event.pointerType !== 'mouse') return;
            const bounds = event.currentTarget.getBoundingClientRect();
            cardX.set(clampProgress((event.clientX - bounds.left) / bounds.width) * 2 - 1);
            cardY.set(clampProgress((event.clientY - bounds.top) / bounds.height) * 2 - 1);
            glowVisible.set(1);
          }}
          onPointerLeave={() => {
            cardX.set(0);
            cardY.set(0);
            glowVisible.set(0);
          }}
          style={{ transformPerspective: 850, rotateX: reducedMotion ? 0 : cardRotateX, rotateY: reducedMotion ? 0 : cardRotateY }}
        >
          <div className="relative isolate rounded-2xl border border-spark-mint/20 bg-[#101d18]/80 p-4 text-white shadow-xl backdrop-blur-md md:p-6">
            <motion.span aria-hidden="true" className="pointer-events-none absolute inset-0 rounded-[inherit]" style={{ background: cardGlow, opacity: reducedMotion ? 0 : glowVisible }} />
          <p className="hostel-scroll hostel-label text-sm font-medium text-spark-mint">MNNIT Allahabad</p>
          <h2
            id="hostel-exterior-title"
            className="hostel-scroll hostel-title mt-1 text-2xl font-semibold tracking-tight md:text-4xl"
          >
            Explore Hostel B
          </h2>
          <p className="hostel-scroll hostel-description mt-2 text-sm leading-relaxed text-white/90">
            Follow the hostel’s electricity and water supply to the meters that record usage.
          </p>

          <p className="hostel-scroll hostel-cue mt-4 hidden items-center gap-2 text-sm font-medium text-spark-mint md:flex">
            Scroll to go inside <span aria-hidden="true">↓</span>
          </p>
          </div>
        </motion.div>
        {loaded && showHostelCards && <HostelCardStack />}
      </section>

      <WalkthroughScenes ref={laterScenesRef} />

      {/* ── Canvas (fixed viewport background) ── */}
      <canvas
        ref={canvasRef}
        className="fixed top-0 left-0 w-screen h-screen block"
        style={{ zIndex: 0 }}
      />
    </>
  );
}
