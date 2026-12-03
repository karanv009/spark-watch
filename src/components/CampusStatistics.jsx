'use client';

import { motion, useMotionTemplate, useReducedMotion, useSpring, useTransform } from 'motion/react';
import { Building2, Landmark, Leaf, Paperclip, Zap, Droplets } from 'lucide-react';

const STATS_DATA = [
  { id: 'buildings', icon: Building2, value: '12', label: 'Buildings', iconColor: 'text-spark-mint' },
  { id: 'energy', icon: Zap, value: '8.4k', label: 'Energy (kWh)', iconColor: 'text-spark-amber' },
  { id: 'water', icon: Droplets, value: '12.6k', label: 'Water (L)', iconColor: 'text-spark-water' },
];

export default function CampusStatistics() {
  const reducedMotion = useReducedMotion();
  const spring = { stiffness: 200, damping: 26 };
  const pointerX = useSpring(0, spring);
  const pointerY = useSpring(0, spring);
  const glowOpacity = useSpring(0, spring);
  const rotateX = useTransform(pointerY, (value) => -value * 9);
  const rotateY = useTransform(pointerX, (value) => value * 11);
  const glowX = useTransform(pointerX, [-1, 1], [0, 100]);
  const glowY = useTransform(pointerY, [-1, 1], [0, 100]);
  const glow = useMotionTemplate`radial-gradient(circle at ${glowX}% ${glowY}%, rgba(193, 255, 216, 0.24), transparent 67%)`;
  const edge = useMotionTemplate`radial-gradient(ellipse at ${glowX}% ${glowY}%, rgba(215, 255, 231, 0.85), transparent 72%)`;

  function moveCard(event) {
    if (reducedMotion || event.pointerType !== 'mouse') return;
    const { left, top, width, height } = event.currentTarget.getBoundingClientRect();
    pointerX.set((event.clientX - left) / width * 2 - 1);
    pointerY.set((event.clientY - top) / height * 2 - 1);
    glowOpacity.set(1);
  }

  function resetCard() {
    pointerX.set(0);
    pointerY.set(0);
    glowOpacity.set(0);
  }

  return (
    <aside
      aria-labelledby="campus-snapshot-title"
      className="hero-scroll hero-snapshot pointer-events-auto w-full max-w-sm origin-bottom-right lg:[transform:skewY(9deg)]"
      onPointerMove={moveCard}
      onPointerLeave={resetCard}
      onPointerCancel={resetCard}
    >
      <motion.div
        className="relative isolate p-2"
        style={{
          transformPerspective: 850,
          rotateX: reducedMotion ? 0 : rotateX,
          rotateY: reducedMotion ? 0 : rotateY,
        }}
      >
        <span aria-hidden="true" className="campus-snapshot-sheet campus-snapshot-sheet-back" />
        <span aria-hidden="true" className="campus-snapshot-sheet campus-snapshot-sheet-mid" />
        <section className="campus-snapshot-surface relative z-10 rounded-2xl border p-4 text-white shadow-2xl backdrop-blur-xl sm:p-5">
          <Paperclip aria-hidden="true" className="campus-snapshot-clip campus-snapshot-clip-left" />
          <Paperclip aria-hidden="true" className="campus-snapshot-clip campus-snapshot-clip-right" />

          <div className="flex items-center gap-3 border-b border-emerald-100/25 pb-3">
            <Landmark aria-hidden="true" className="h-8 w-8 shrink-0 text-emerald-200" />
            <span aria-hidden="true" className="h-9 w-px bg-emerald-100/60" />
            <div className="min-w-0">
              <h2 id="campus-snapshot-title" className="text-lg font-bold tracking-tight sm:text-xl">
                Campus Snapshot
              </h2>
              <p className="mt-0.5 text-[10px] font-medium uppercase tracking-[0.16em] text-emerald-50/75">
                MNNIT Allahabad
              </p>
            </div>
          </div>

          <dl className="mt-3 grid gap-2">
            {STATS_DATA.map(({ id, icon: Icon, value, label, iconColor }) => (
              <div
                key={id}
                data-spark-pointer={id === 'energy' ? '' : undefined}
                className="campus-snapshot-row flex min-w-0 items-center gap-2.5 rounded-full border px-3 py-2"
              >
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-white/10 bg-white/[0.06]">
                  <Icon aria-hidden="true" className={'h-5 w-5 ' + iconColor} />
                </span>
                <dt className="min-w-0 flex-1 text-sm font-medium text-white/80">{label}</dt>
                <dd className="campus-snapshot-value min-w-[4.7rem] rounded-full px-3 py-1 text-right text-lg font-bold tabular-nums text-white sm:text-xl">
                  {value}
                </dd>
              </div>
            ))}
          </dl>

          <div className="mt-3 flex items-center justify-between gap-2 border-t border-emerald-100/20 pt-3">
            <p className="flex min-w-0 items-center gap-2 text-[9px] font-semibold uppercase tracking-[0.12em] text-emerald-50/80">
              <Leaf aria-hidden="true" className="h-5 w-5 shrink-0 text-emerald-200" />
              <span>Greener today. Brighter tomorrow.</span>
            </p>
            <span className="shrink-0 text-xs font-semibold italic tracking-wide text-emerald-100">
              Spark Watch
            </span>
          </div>
        </section>

        <motion.span
          aria-hidden="true"
          className="pointer-events-none absolute inset-2 z-20 rounded-2xl"
          style={{ background: glow, opacity: reducedMotion ? 0 : glowOpacity }}
        />
        <motion.span
          aria-hidden="true"
          className="pointer-events-none absolute inset-[7px] z-30 rounded-2xl p-px"
          style={{
            background: edge,
            opacity: reducedMotion ? 0 : glowOpacity,
            mask: 'linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)',
            maskComposite: 'exclude',
          }}
        />
      </motion.div>
    </aside>
  );
}
