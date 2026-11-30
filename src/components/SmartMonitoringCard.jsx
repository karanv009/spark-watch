'use client';

import { Activity, Leaf } from 'lucide-react';

export default function SmartMonitoringCard() {
  return (
    <div className="fixed bottom-28 sm:bottom-32 right-6 sm:right-8 z-20 pointer-events-none hero-fade hidden md:block">
      <div
        className="bg-white/[0.04] backdrop-blur-xl rounded-2xl border border-white/[0.08] p-5 sm:p-6 max-w-[280px] shadow-2xl shadow-black/30 anim-slide-in-right"
        style={{ animationDelay: '1.6s', pointerEvents: 'auto' }}
      >
        <div className="flex items-start gap-4">
          {/* Text content */}
          <div className="flex-1 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-spark-mint/10 border border-spark-mint/15 flex items-center justify-center mb-3">
              <Activity className="w-5 h-5 text-spark-mint" />
            </div>
            <h3 className="text-white font-semibold text-[15px] leading-tight mb-1.5">
              Smart Monitoring
            </h3>
            <p className="text-white/40 text-sm leading-relaxed">
              Track consumption, detect anomalies and promote resource
              efficiency.
            </p>
          </div>

          {/* Decorative sustainability circle */}
          <div className="relative w-14 h-14 flex-shrink-0 mt-1">
            <div className="absolute inset-0 rounded-full border-2 border-spark-mint/15 anim-spin-slow" />
            <div className="absolute inset-[6px] rounded-full border border-dashed border-spark-mint/10" />
            <div className="absolute inset-0 flex items-center justify-center">
              <Leaf className="w-5 h-5 text-spark-mint drop-shadow-[0_0_10px_rgba(216,243,223,0.35)]" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
