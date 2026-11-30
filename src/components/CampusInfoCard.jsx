'use client';

import { ArrowUpRight } from 'lucide-react';

export default function CampusInfoCard() {
  return (
    <div className="fixed bottom-6 sm:bottom-8 right-6 sm:right-8 z-20 pointer-events-none hero-fade hidden md:block">
      <div
        className="bg-white/[0.04] backdrop-blur-xl rounded-full border border-white/[0.08] pl-3 pr-4 py-2.5 flex items-center gap-3 shadow-xl shadow-black/20 anim-fade-in"
        style={{ animationDelay: '1.8s', pointerEvents: 'auto' }}
      >
        {/* Campus initial */}
        <div className="w-9 h-9 rounded-full bg-spark-dark/70 border border-spark-mint/20 flex items-center justify-center">
          <span className="text-spark-mint text-xs font-bold tracking-wide">
            M
          </span>
        </div>

        {/* Text */}
        <div className="min-w-0">
          <div className="text-white text-sm font-medium leading-tight truncate">
            MNNIT Allahabad
          </div>
          <div className="text-white/35 text-[11px] leading-tight">
            Smart Campus Initiative
          </div>
        </div>

        {/* Arrow */}
        <div className="w-7 h-7 rounded-full bg-white/[0.06] flex items-center justify-center ml-1 shrink-0">
          <ArrowUpRight className="w-3.5 h-3.5 text-white/50" />
        </div>
      </div>
    </div>
  );
}
