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
    iconBg: 'bg-spark-mint/15',
    iconColor: 'text-spark-mint',
    cardBg: 'bg-spark-mint/[0.06]',
    borderColor: 'border-spark-mint/15',
  },
  {
    id: 'energy',
    icon: Zap,
    value: '8.4k',
    label: 'Energy (kWh)',
    iconBg: 'bg-spark-amber/15',
    iconColor: 'text-spark-amber',
    cardBg: 'bg-spark-amber/[0.06]',
    borderColor: 'border-spark-amber/15',
  },
  {
    id: 'water',
    icon: Droplets,
    value: '12.6k',
    label: 'Water (L)',
    iconBg: 'bg-spark-water/15',
    iconColor: 'text-spark-water',
    cardBg: 'bg-spark-water/[0.06]',
    borderColor: 'border-spark-water/15',
  },
];

export default function CampusStatistics() {
  return (
    <div className="fixed bottom-6 sm:bottom-8 left-6 md:left-20 lg:left-28 z-20 pointer-events-none hero-fade">
      <div className="flex flex-wrap gap-3">
        {STATS_DATA.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <div
              key={stat.id}
              data-spark-pointer={stat.id === 'energy' ? '' : undefined}
              className={`${stat.cardBg} backdrop-blur-xl rounded-2xl border ${stat.borderColor} p-3.5 sm:p-4 min-w-[100px] sm:min-w-[120px] shadow-xl shadow-black/20 anim-slide-up`}
              style={{
                animationDelay: `${1.5 + index * 0.12}s`,
                pointerEvents: 'auto',
              }}
            >
              <div
                className={`w-7 h-7 sm:w-8 sm:h-8 rounded-lg ${stat.iconBg} flex items-center justify-center mb-2`}
              >
                <Icon className={`w-3.5 h-3.5 sm:w-4 sm:h-4 ${stat.iconColor}`} />
              </div>
              <div className="text-xl sm:text-2xl font-bold text-white leading-none">
                {stat.value}
              </div>
              <div className="text-[11px] sm:text-xs text-white/40 mt-1">
                {stat.label}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
