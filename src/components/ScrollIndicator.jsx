'use client';

import { ChevronDown } from 'lucide-react';

export default function ScrollIndicator() {
  return (
    <div className="fixed bottom-6 sm:bottom-8 left-1/2 -translate-x-1/2 z-20 pointer-events-none hero-fade hidden sm:block">
      <div
        className="flex flex-col items-center gap-2 anim-fade-in"
        style={{ animationDelay: '2s' }}
      >
        <span className="text-white/35 text-[10px] tracking-[0.25em] uppercase font-medium">
          Scroll to Explore
        </span>

        {/* Scroll mouse icon */}
        <div className="w-[22px] h-9 rounded-full border border-white/15 flex items-start justify-center pt-1.5">
          <div className="w-[3px] h-[6px] rounded-full bg-white/50 anim-scroll-dot" />
        </div>

        <ChevronDown className="w-4 h-4 text-white/25 -mt-0.5 anim-bounce-gentle" />
      </div>
    </div>
  );
}
