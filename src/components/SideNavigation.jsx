'use client';

import {
  LayoutDashboard,
  BarChart3,
  Building2,
  Droplets,
  Bell,
  Settings,
  Leaf,
} from 'lucide-react';

const SIDE_NAV_ITEMS = [
  { icon: LayoutDashboard, label: 'Overview', active: true },
  { icon: BarChart3, label: 'Analytics' },
  { icon: Building2, label: 'Buildings' },
  { icon: Droplets, label: 'Water' },
  { icon: Bell, label: 'Alerts' },
  { icon: Settings, label: 'Settings' },
];

export default function SideNavigation() {
  return (
    <div
      className="fixed left-4 lg:left-5 top-1/2 -translate-y-1/2 z-30 hidden lg:flex flex-col items-center gap-3 anim-slide-in-left"
      style={{ animationDelay: '0.3s', pointerEvents: 'auto' }}
    >
      {/* Navigation rail */}
      <div className="bg-white/[0.04] backdrop-blur-xl rounded-2xl border border-white/[0.08] p-2 flex flex-col items-center gap-1 shadow-2xl shadow-black/30">
        {SIDE_NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.label}
              title={item.label}
              className={`group relative w-10 h-10 rounded-xl flex items-center justify-center transition-all duration-300 ${
                item.active
                  ? 'bg-spark-dark text-spark-mint shadow-lg shadow-spark-dark/50'
                  : 'text-white/40 hover:text-white/80 hover:bg-white/[0.06]'
              }`}
            >
              <Icon className="w-[18px] h-[18px]" />
              {/* Tooltip */}
              <span className="absolute left-full ml-3 px-3 py-1.5 bg-spark-forest/95 backdrop-blur text-white text-xs font-medium rounded-lg opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity duration-200 whitespace-nowrap border border-white/10 shadow-xl">
                {item.label}
              </span>
            </button>
          );
        })}
      </div>

      {/* Go Green Together */}
      <div className="flex flex-col items-center gap-1.5 mt-1">
        <div className="w-9 h-9 rounded-full bg-spark-dark/50 border border-spark-mint/15 flex items-center justify-center">
          <Leaf className="w-4 h-4 text-spark-mint/70" />
        </div>
        <div className="text-center leading-none">
          <span className="block text-[9px] text-spark-mint/40 font-medium tracking-[0.12em] uppercase">
            Go Green
          </span>
          <span className="block text-[9px] text-spark-mint/40 font-medium tracking-[0.12em] uppercase">
            Together
          </span>
        </div>
      </div>
    </div>
  );
}
