'use client';

import { motion, useMotionTemplate, useReducedMotion, useSpring, useTransform } from 'motion/react';

const spring = { stiffness: 200, damping: 26 };

export default function CometSurface({ children, className, surfaceClassName, style }) {
  const reducedMotion = useReducedMotion();
  const pointerX = useSpring(0, spring);
  const pointerY = useSpring(0, spring);
  const shine = useSpring(0, spring);
  const rotateX = useTransform(pointerY, [-1, 1], [8, -8]);
  const rotateY = useTransform(pointerX, [-1, 1], [-10, 10]);
  const lightX = useTransform(pointerX, [-1, 1], [0, 100]);
  const lightY = useTransform(pointerY, [-1, 1], [0, 100]);
  const glow = useMotionTemplate`radial-gradient(ellipse at ${lightX}% ${lightY}%, rgb(var(--comet-accent, 193 255 216) / 0.26), transparent 70%)`;
  const edge = useMotionTemplate`radial-gradient(ellipse at ${lightX}% ${lightY}%, rgb(var(--comet-accent, 193 255 216) / 0.8), transparent 72%)`;

  function moveLight(event) {
    if (reducedMotion || event.pointerType !== 'mouse') return;

    const { left, top, width, height } = event.currentTarget.getBoundingClientRect();
    pointerX.set(Math.max(-1, Math.min(1, (event.clientX - left) / width * 2 - 1)));
    pointerY.set(Math.max(-1, Math.min(1, (event.clientY - top) / height * 2 - 1)));
    shine.set(1);
  }

  function resetLight() {
    pointerX.set(0);
    pointerY.set(0);
    shine.set(0);
  }

  return (
    <div
      className={className}
      style={style}
      onPointerMove={moveLight}
      onPointerLeave={resetLight}
      onPointerCancel={resetLight}
    >
      <motion.div
        className={`relative isolate ${surfaceClassName}`}
        style={{
          transformPerspective: reducedMotion ? 0 : 850,
          rotateX: reducedMotion ? 0 : rotateX,
          rotateY: reducedMotion ? 0 : rotateY,
        }}
      >
        <motion.div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10 rounded-[inherit]"
          style={{ background: glow, opacity: reducedMotion ? 0 : shine }}
        />
        <motion.div
          aria-hidden="true"
          className="pointer-events-none absolute inset-[-1px] z-10 rounded-[inherit] p-px"
          style={{
            background: edge,
            opacity: reducedMotion ? 0 : shine,
            mask: 'linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)',
            maskComposite: 'exclude',
          }}
        />
        {children}
      </motion.div>
    </div>
  );
}
