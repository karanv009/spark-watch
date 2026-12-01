'use client';

import { motion, useMotionTemplate, useReducedMotion, useSpring, useTransform } from 'motion/react';
import { Building2, Zap, Droplets } from 'lucide-react';

/**
 * Illustrative campus statistics.
 * Stored in a central config object so they can later be
 * replaced with real backend data.
 */
const STATS_DATA = [
  {
    id: 'buildings',
    icon: Building2,
    value: '12',
    label: 'Buildings',
    iconColor: 'text-spark-mint',
  },
  {
    id: 'energy',
    icon: Zap,
    value: '8.4k',
    label: 'Energy (kWh)',
    iconColor: 'text-spark-amber',
  },
  {
    id: 'water',
    icon: Droplets,
    value: '12.6k',
    label: 'Water (L)',
    iconColor: 'text-spark-water',
  },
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
  const glow = useMotionTemplate`radial-gradient(circle at ${glowX}% ${glowY}%, rgba(193, 255, 216, 0.22), transparent 65%)`;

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
      className="hero-scroll hero-snapshot pointer-events-auto w-full max-w-sm"
      onPointerMove={moveCard}
      onPointerLeave={resetCard}
      onPointerCancel={resetCard}
    >
      <motion.div
        className="relative isolate rounded-2xl border border-spark-mint/20 bg-gradient-to-br from-[#21382e]/85 to-[#0c1713]/90 p-3 text-white shadow-2xl backdrop-blur-sm sm:p-4 lg:rounded-3xl lg:p-5"
        style={{
          transformPerspective: 850,
          rotateX: reducedMotion ? 0 : rotateX,
          rotateY: reducedMotion ? 0 : rotateY,
        }}
      >
        <motion.div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10 rounded-[inherit]"
          style={{ background: glow, opacity: reducedMotion ? 0 : glowOpacity }}
        />
        <div className="flex items-center justify-between gap-3">
          <h2 id="campus-snapshot-title" className="text-sm font-semibold sm:text-base">
            Campus snapshot
          </h2>
          <span className="text-xs text-spark-mint">Sample data</span>
        </div>
        <dl className="mt-2 grid grid-cols-3 gap-2 lg:mt-4 lg:grid-cols-1 lg:gap-0">
          {STATS_DATA.map(({ id, icon: Icon, value, label, iconColor }) => (
            <div
              key={id}
              data-spark-pointer={id === 'energy' ? '' : undefined}
              className="min-w-0 border-t border-white/10 pt-2 lg:flex lg:items-center lg:justify-between lg:gap-3 lg:py-3"
              style={id === 'energy' ? { pointerEvents: 'auto' } : undefined}
            >
              <dt className="flex items-center gap-1 text-[11px] text-white/80 sm:text-xs lg:gap-2 lg:text-sm">
                <Icon aria-hidden="true" className={`h-3.5 w-3.5 shrink-0 lg:h-4 lg:w-4 ${iconColor}`} />
                {label}
              </dt>
              <dd className="mt-0.5 text-base font-semibold tabular-nums sm:text-lg lg:mt-0 lg:text-xl">
                {value}
              </dd>
            </div>
          ))}
        </dl>
      </motion.div>
    </aside>
  );
}
