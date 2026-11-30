"use client";

import { cn } from "@/lib/utils";
import { AnimatePresence, motion, useMotionValue, useSpring, useTransform } from "motion/react";
import { useRef, useState } from "react";

export const FloatingDock = ({
  items,
  desktopClassName,
  mobileClassName,
  orientation = "horizontal",
  onItemClick,
}) => {
  return (
    <>
      <FloatingDockDesktop
        items={items}
        className={desktopClassName}
        orientation={orientation}
        onItemClick={onItemClick}
      />
      <FloatingDockMobile
        items={items}
        className={mobileClassName}
        onItemClick={onItemClick}
      />
    </>
  );
};

const FloatingDockMobile = ({ items, className, onItemClick }) => {
  return (
    <nav
      aria-label="Campus quick navigation"
      className={cn(
        "flex md:hidden items-center gap-1.5 rounded-2xl bg-black/50 backdrop-blur-xl border border-white/10 px-2.5 py-1.5 shadow-2xl shadow-black/40",
        className
      )}
    >
      {items.map((item) => (
        <a
          key={item.title}
          href={item.href}
          aria-label={item.title}
          title={item.title}
          onClick={(e) => {
            if (onItemClick) {
              onItemClick(e, item);
            }
          }}
          className="group flex h-9 w-9 items-center justify-center rounded-xl bg-white/[0.04] border border-white/[0.06] text-white/80 transition-colors duration-200 hover:bg-sky-500/15 hover:border-sky-400/30 hover:text-sky-400"
        >
          <div className="h-4 w-4">{item.icon}</div>
        </a>
      ))}
    </nav>
  );
};

const FloatingDockDesktop = ({
  items,
  className,
  orientation = "horizontal",
  onItemClick,
}) => {
  const mouseAxis = useMotionValue(Infinity);
  const isVertical = orientation === "vertical";

  return (
    <motion.nav
      aria-label="Campus navigation dock"
      onMouseMove={(e) => mouseAxis.set(isVertical ? e.clientY : e.clientX)}
      onMouseLeave={() => mouseAxis.set(Infinity)}
      className={cn(
        "hidden md:flex rounded-2xl bg-black/40 backdrop-blur-xl border border-white/10 shadow-2xl shadow-black/40",
        isVertical
          ? "flex-col items-center gap-2 py-2.5 px-2"
          : "mx-auto h-16 flex-row items-end gap-4 px-4 pb-3",
        className
      )}
    >
      {items.map((item) => (
        <IconContainer
          mouseAxis={mouseAxis}
          orientation={orientation}
          onItemClick={onItemClick}
          key={item.title}
          {...item}
        />
      ))}
    </motion.nav>
  );
};

function IconContainer({
  mouseAxis,
  orientation,
  onItemClick,
  title,
  icon,
  href,
}) {
  const ref = useRef(null);
  const isVertical = orientation === "vertical";

  const distance = useTransform(mouseAxis, (val) => {
    const bounds = ref.current?.getBoundingClientRect() ?? {
      x: 0,
      y: 0,
      width: 0,
      height: 0,
    };
    return isVertical
      ? val - bounds.y - bounds.height / 2
      : val - bounds.x - bounds.width / 2;
  });

  const baseSize = isVertical ? 36 : 40;
  const maxSize = isVertical ? 54 : 80;
  const baseIcon = isVertical ? 17 : 20;
  const maxIcon = isVertical ? 25 : 40;

  const widthTransform = useTransform(
    distance,
    [-120, 0, 120],
    [baseSize, maxSize, baseSize]
  );
  const heightTransform = useTransform(
    distance,
    [-120, 0, 120],
    [baseSize, maxSize, baseSize]
  );

  const widthTransformIcon = useTransform(
    distance,
    [-120, 0, 120],
    [baseIcon, maxIcon, baseIcon]
  );
  const heightTransformIcon = useTransform(
    distance,
    [-120, 0, 120],
    [baseIcon, maxIcon, baseIcon]
  );

  const springConfig = {
    mass: 0.1,
    stiffness: 150,
    damping: 12,
  };

  const width = useSpring(widthTransform, springConfig);
  const height = useSpring(heightTransform, springConfig);
  const widthIcon = useSpring(widthTransformIcon, springConfig);
  const heightIcon = useSpring(heightTransformIcon, springConfig);

  const [hovered, setHovered] = useState(false);

  return (
    <a
      href={href}
      aria-label={title}
      onClick={(e) => {
        if (onItemClick) {
          onItemClick(e, { title, href });
        }
      }}
    >
      <motion.div
        ref={ref}
        style={{ width, height }}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        className="group relative flex aspect-square items-center justify-center rounded-full bg-white/[0.06] border border-white/[0.08] text-white/80 transition-colors duration-200 hover:bg-sky-500/15 hover:border-sky-400/35 hover:text-sky-400"
      >
        <AnimatePresence>
          {hovered && (
            <motion.div
              initial={
                isVertical
                  ? { opacity: 0, x: -6, y: "-50%" }
                  : { opacity: 0, y: 10, x: "-50%" }
              }
              animate={
                isVertical
                  ? { opacity: 1, x: 0, y: "-50%" }
                  : { opacity: 1, y: 0, x: "-50%" }
              }
              exit={
                isVertical
                  ? { opacity: 0, x: -4, y: "-50%" }
                  : { opacity: 0, y: 2, x: "-50%" }
              }
              className={cn(
                "pointer-events-none absolute w-fit rounded-lg border border-white/10 bg-black/75 backdrop-blur-md px-2.5 py-1 text-xs font-medium whitespace-nowrap text-white shadow-xl",
                isVertical ? "left-full ml-3 top-1/2" : "-top-8 left-1/2"
              )}
            >
              {title}
            </motion.div>
          )}
        </AnimatePresence>
        <motion.div
          style={{ width: widthIcon, height: heightIcon }}
          className="flex items-center justify-center"
        >
          {icon}
        </motion.div>
      </motion.div>
    </a>
  );
}
