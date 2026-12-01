'use client';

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
  return (
    <aside
      aria-labelledby="campus-snapshot-title"
      className="hero-scroll hero-snapshot w-full max-w-sm rounded-2xl border border-white/15 bg-[#101d18]/90 p-3 text-white shadow-xl backdrop-blur-md sm:p-4 lg:rounded-3xl lg:p-5"
    >
      <div className="flex items-center justify-between gap-3">
        <h2 id="campus-snapshot-title" className="text-sm font-semibold sm:text-base">
          Campus snapshot
        </h2>
        <span className="text-xs text-spark-mint">Demo data</span>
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
    </aside>
  );
}
