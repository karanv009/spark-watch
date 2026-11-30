'use client';

export default function GradientBlobCard({
  children,
  className = '',
  style,
}) {
  return (
    <div
      className={`relative overflow-hidden isolate rounded-2xl bg-white/[0.04] backdrop-blur-xl border border-white/[0.08] shadow-2xl shadow-black/30 ${className}`}
      style={style}
    >
      {/* Background layer: animated gradient blob */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-1/2 z-0 w-36 h-36 rounded-full bg-gradient-to-r from-emerald-400 via-teal-400 to-green-300 opacity-35 blur-[24px] shadow-[0_0_32px_rgba(34,211,238,0.2)] anim-spark-blob"
      />

      {/* Glass layer: subtle translucent overlay for text legibility */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[1] bg-spark-forest/30 backdrop-blur-xl"
      />

      {/* Content layer */}
      <div className="relative z-10">{children}</div>
    </div>
  );
}
