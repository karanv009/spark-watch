'use client';

import Link from 'next/link';
import {
  motion,
  useMotionTemplate,
  useReducedMotion,
  useSpring,
  useTransform,
} from 'motion/react';
import {
  ArrowLeft,
  ArrowRight,
  Bell,
  Building2,
  Droplet,
  Gauge,
  Info,
  Zap,
} from 'lucide-react';

const EASE_OUT = [0.22, 1, 0.36, 1];
const TILT_SPRING = { stiffness: 240, damping: 24, mass: 0.7 };

const HIGHLIGHT_CARDS = [
  {
    id: 'buildings',
    kind: 'stat',
    tone: 'dark',
    value: '50+',
    label: 'BUILDINGS',
    icon: Building2,
  },
  {
    id: 'meters',
    kind: 'stat',
    tone: 'dark',
    value: '500+',
    label: 'METERS',
    icon: Gauge,
  },
  {
    id: 'utility-tracking',
    kind: 'feature',
    tone: 'light',
    title: 'UTILITY TRACKING',
    subtitle: 'Electricity & water, campus-wide',
  },
  {
    id: 'alerts',
    kind: 'feature',
    tone: 'glass',
    title: 'ALERTS',
    subtitle: 'Spot unusual usage early',
    icon: Bell,
  },
];

const WORKFLOW_STEPS = [
  {
    index: '[01]',
    title: 'Set up the campus',
    text: 'Administrators register buildings, floors, rooms and the meters that serve them.',
    icon: Building2,
  },
  {
    index: '[02]',
    title: 'Record meter readings',
    text: 'Campus staff enter cumulative readings. Spark Watch calculates how much was used since the previous reading.',
    icon: Gauge,
  },
  {
    index: '[03]',
    title: 'See usage where it matters',
    text: 'Residents can follow the electricity and water readings for the units they are assigned to.',
    icon: Droplet,
  },
];

function HoverBlock({
  children,
  className = '',
  tone = 'dark',
  delay = 0,
}) {
  const reducedMotion = useReducedMotion();
  const pointerX = useSpring(0, TILT_SPRING);
  const pointerY = useSpring(0, TILT_SPRING);
  const shine = useSpring(0, TILT_SPRING);

  const rotateX = useTransform(pointerY, [-1, 1], [6, -6]);
  const rotateY = useTransform(pointerX, [-1, 1], [-7, 7]);
  const lightX = useTransform(pointerX, [-1, 1], [0, 100]);
  const lightY = useTransform(pointerY, [-1, 1], [0, 100]);

  const spotColor =
    tone === 'light'
      ? 'rgba(16, 185, 129, 0.16)'
      : 'rgba(155, 238, 192, 0.18)';
  const edgeColor =
    tone === 'light'
      ? 'rgba(16, 110, 70, 0.65)'
      : 'rgba(167, 243, 208, 0.8)';

  const spotlight = useMotionTemplate`radial-gradient(240px circle at ${lightX}% ${lightY}%, ${spotColor}, transparent 72%)`;
  const borderGlow = useMotionTemplate`radial-gradient(200px circle at ${lightX}% ${lightY}%, ${edgeColor}, transparent 75%)`;

  function handlePointerMove(event) {
    if (reducedMotion || event.pointerType !== 'mouse') return;
    const { left, top, width, height } = event.currentTarget.getBoundingClientRect();
    if (!width || !height) return;
    pointerX.set(Math.max(-1, Math.min(1, ((event.clientX - left) / width) * 2 - 1)));
    pointerY.set(Math.max(-1, Math.min(1, ((event.clientY - top) / height) * 2 - 1)));
    shine.set(1);
  }

  function handlePointerReset() {
    pointerX.set(0);
    pointerY.set(0);
    shine.set(0);
  }

  return (
    <motion.div
      initial={reducedMotion ? false : { opacity: 0, y: 22, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.6, delay, ease: EASE_OUT }}
      whileHover={reducedMotion ? undefined : { y: -5, scale: 1.015 }}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerReset}
      onPointerCancel={handlePointerReset}
      className="group h-full"
    >
      <motion.div
        className={`relative isolate h-full overflow-hidden transition-shadow duration-300 ${className}`}
        style={{
          transformPerspective: reducedMotion ? 0 : 900,
          rotateX: reducedMotion ? 0 : rotateX,
          rotateY: reducedMotion ? 0 : rotateY,
        }}
      >
        <motion.span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-0 rounded-[inherit]"
          style={{
            background: spotlight,
            opacity: reducedMotion ? 0 : shine,
          }}
        />
        <motion.span
          aria-hidden="true"
          className="pointer-events-none absolute -inset-px z-20 rounded-[inherit] p-px"
          style={{
            background: borderGlow,
            opacity: reducedMotion ? 0 : shine,
            mask: 'linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)',
            maskComposite: 'exclude',
          }}
        />
        <div className="relative z-10 h-full">{children}</div>
      </motion.div>
    </motion.div>
  );
}

export default function AboutContent() {
  const reducedMotion = useReducedMotion();

  const fadeUp = (delay = 0, distance = 18) =>
    reducedMotion
      ? {}
      : {
          initial: { opacity: 0, y: distance },
          animate: { opacity: 1, y: 0 },
          transition: { duration: 0.6, delay, ease: EASE_OUT },
        };

  return (
    <main className="relative min-h-screen overflow-hidden bg-[#040706] text-white selection:bg-[#9BEEC0] selection:text-[#04180F]">
      {/* Ambient edge lighting */}
      <motion.div
        aria-hidden="true"
        initial={reducedMotion ? false : { opacity: 0, scale: 0.92 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 1.1, ease: EASE_OUT }}
        className="pointer-events-none absolute -left-32 -top-28 z-0 h-[440px] w-[440px] rounded-full bg-[radial-gradient(circle,rgba(255,94,20,0.58)_0%,rgba(220,56,8,0.24)_42%,transparent_72%)] blur-2xl sm:-left-24 sm:-top-24 sm:h-[520px] sm:w-[520px]"
      />
      <motion.div
        aria-hidden="true"
        initial={reducedMotion ? false : { opacity: 0, scale: 0.92 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 1.2, delay: 0.15, ease: EASE_OUT }}
        className="pointer-events-none absolute -right-28 top-[46%] z-0 h-[380px] w-[360px] rounded-full bg-[radial-gradient(circle,rgba(255,94,20,0.52)_0%,rgba(214,52,8,0.22)_46%,transparent_75%)] blur-2xl sm:h-[460px] sm:w-[440px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-[12%] top-0 z-0 h-[480px] w-[620px] rounded-full bg-[radial-gradient(circle,rgba(24,88,58,0.26)_0%,transparent_70%)] blur-3xl"
      />

      {/* Right-side campus building night-graded backdrop */}
      <motion.div
        aria-hidden="true"
        initial={reducedMotion ? false : { opacity: 0, scale: 1.04 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 1, ease: EASE_OUT }}
        className="pointer-events-none absolute right-0 top-0 z-0 h-[520px] w-full overflow-hidden lg:w-[60%]"
      >
        <div
          className="h-full w-full bg-[url('/phase1frame/ezgif-frame-108.jpg')] bg-cover bg-center opacity-75 brightness-[0.44] contrast-[1.2] saturate-[0.8]"
        />
        <div className="absolute inset-0 bg-[#082418]/35 mix-blend-multiply" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#040706] via-[#040706]/70 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#040706] via-[#040706]/35 to-[#040706]/80" />
      </motion.div>

      <div className="relative z-10 mx-auto max-w-[1240px] px-5 pb-14 pt-6 sm:px-8 lg:px-12">
        {/* Top navigation */}
        <motion.nav
          aria-label="About page navigation"
          initial={reducedMotion ? false : { opacity: 0, y: -14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, ease: EASE_OUT }}
          className="flex flex-wrap items-center justify-between gap-4"
        >
          <Link
            href="/"
            className="group inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/[0.04] px-4 py-2 text-xs font-medium text-white/90 backdrop-blur-md transition-all duration-300 hover:-translate-y-0.5 hover:border-[#9BEEC0]/50 hover:bg-white/[0.09] hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9BEEC0] sm:text-sm"
          >
            <ArrowLeft
              size={15}
              aria-hidden="true"
              className="transition-transform duration-300 group-hover:-translate-x-0.5"
            />
            Back to campus
          </Link>

          <Link
            href="/login"
            className="inline-flex items-center justify-center rounded-full bg-[#A5F2C6] px-5 py-2 text-xs font-semibold text-[#062215] shadow-[0_0_24px_rgba(165,242,198,0.22)] transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#BDF8D6] hover:shadow-[0_0_28px_rgba(165,242,198,0.4)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A5F2C6] sm:text-sm"
          >
            Sign in
          </Link>
        </motion.nav>

        {/* Hero section */}
        <section className="mt-10 grid items-start gap-10 lg:mt-14 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:gap-12">
          {/* Hero left */}
          <div>
            <motion.p
              {...fadeUp(0.08, 14)}
              className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.22em] text-emerald-100/90"
            >
              <Zap size={15} className="fill-amber-400 text-amber-400" aria-hidden="true" />
              SPARK WATCH
            </motion.p>

            <motion.h1
              {...fadeUp(0.15, 20)}
              className="mt-3 text-5xl font-bold tracking-tight leading-[1.02] sm:text-6xl lg:text-[4.25rem]"
            >
              <span className="block text-white">About</span>
              <span className="block text-[#9BEEC0]">Spark Watch</span>
            </motion.h1>

            <motion.p
              {...fadeUp(0.22, 16)}
              className="mt-4 max-w-md text-sm leading-relaxed text-white/80 sm:text-base"
            >
              Follow how electricity and water are used across campus, from buildings to individual meters.
            </motion.p>

            <motion.div {...fadeUp(0.29, 14)} className="mt-6">
              <Link
                href="/#facilities"
                className="group inline-flex items-center gap-2.5 rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-[#06150E] shadow-[0_10px_28px_rgba(0,0,0,0.35)] transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#E7FBF0] hover:shadow-[0_12px_32px_rgba(155,238,192,0.2)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9BEEC0]"
              >
                Explore the campus
                <ArrowRight
                  size={16}
                  aria-hidden="true"
                  className="transition-transform duration-300 group-hover:translate-x-1"
                />
              </Link>
            </motion.div>
          </div>

          {/* Hero middle-right statement */}
          <motion.div
            {...fadeUp(0.24, 18)}
            className="max-w-xs border-white/20 pt-2 lg:border-l lg:pl-8 lg:pt-1"
          >
            <h2 className="text-lg font-medium uppercase leading-snug tracking-[0.04em] text-white sm:text-xl">
              CLEAR UTILITY
              <br />
              MONITORING FOR
              <br />
              SMARTER
              <br />
              CAMPUSES.
            </h2>
            <div aria-hidden="true" className="my-4 h-[2px] w-14 bg-[#7EE6B0]" />
            <p className="text-xs leading-relaxed text-white/75 sm:text-[13px]">
              Track electricity and water usage across campus, turn readings into insights, and support more efficient, sustainable operations.
            </p>
          </motion.div>
        </section>

        {/* Metric & feature strip */}
        <section
          aria-label="Campus monitoring highlights"
          className="mt-10 grid items-center gap-5 lg:mt-12 lg:grid-cols-[215px_1fr] lg:gap-6"
        >
          <motion.div
            {...fadeUp(0.32, 16)}
            className="border-white/20 pr-2 lg:border-r lg:py-2 lg:pr-5"
          >
            <p className="text-sm font-medium uppercase leading-snug tracking-[0.04em] text-white/95 sm:text-[15px]">
              TRACK ELECTRICITY
              <br />
              AND WATER WITH
              <br />
              CLARITY.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 xl:grid-cols-4">
            {HIGHLIGHT_CARDS.map((card, index) => {
              const delay = 0.36 + index * 0.07;

              if (card.kind === 'stat') {
                const Icon = card.icon;
                return (
                  <HoverBlock
                    key={card.id}
                    tone="dark"
                    delay={delay}
                    className="rounded-xl border border-white/15 bg-[#0a100e]/85 px-5 py-4 backdrop-blur-md hover:border-[#9BEEC0]/40 hover:shadow-[0_14px_34px_rgba(0,0,0,0.5)]"
                  >
                    <div className="flex h-full items-center gap-4">
                      <Icon
                        size={30}
                        strokeWidth={1.65}
                        aria-hidden="true"
                        className="shrink-0 text-[#7FE5AF] transition-transform duration-300 group-hover:scale-110"
                      />
                      <div>
                        <p className="text-2xl font-bold tracking-tight text-white tabular-nums">
                          {card.value}
                        </p>
                        <p className="mt-0.5 text-[11px] font-medium uppercase tracking-[0.14em] text-white/75">
                          {card.label}
                        </p>
                      </div>
                    </div>
                  </HoverBlock>
                );
              }

              if (card.id === 'utility-tracking') {
                return (
                  <HoverBlock
                    key={card.id}
                    tone="light"
                    delay={delay}
                    className="rounded-xl border border-white/80 bg-[#F4F6F5] px-5 py-4 text-[#091811] shadow-[0_12px_30px_rgba(0,0,0,0.35)] hover:shadow-[0_18px_38px_rgba(155,238,192,0.18)]"
                  >
                    <div className="flex h-full flex-col justify-center">
                      <div className="flex items-center gap-1.5 text-[#091811]">
                        <Droplet
                          size={20}
                          strokeWidth={2}
                          aria-hidden="true"
                          className="transition-transform duration-300 group-hover:-translate-y-0.5"
                        />
                        <Zap
                          size={20}
                          strokeWidth={2}
                          aria-hidden="true"
                          className="transition-transform duration-300 group-hover:scale-110"
                        />
                      </div>
                      <h3 className="mt-2.5 text-xs font-bold uppercase tracking-[0.1em] text-[#091811]">
                        {card.title}
                      </h3>
                      <p className="mt-1 text-[11px] font-medium leading-snug text-[#091811]/75">
                        {card.subtitle}
                      </p>
                    </div>
                  </HoverBlock>
                );
              }

              const AlertIcon = card.icon;
              return (
                <HoverBlock
                  key={card.id}
                  tone="dark"
                  delay={delay}
                  className="rounded-xl border border-white/15 bg-white/[0.04] px-5 py-4 backdrop-blur-md hover:border-[#9BEEC0]/40 hover:shadow-[0_14px_34px_rgba(0,0,0,0.5)]"
                >
                  <div className="flex h-full flex-col justify-center">
                    <AlertIcon
                      size={22}
                      strokeWidth={1.75}
                      aria-hidden="true"
                      className="text-white/90 transition-transform duration-300 group-hover:rotate-12 group-hover:text-[#9BEEC0]"
                    />
                    <h3 className="mt-2.5 text-xs font-bold uppercase tracking-[0.1em] text-white">
                      {card.title}
                    </h3>
                    <p className="mt-1 text-[11px] leading-snug text-white/70">
                      {card.subtitle}
                    </p>
                  </div>
                </HoverBlock>
              );
            })}
          </div>
        </section>

        {/* Horizontal divider */}
        <motion.div
          aria-hidden="true"
          initial={reducedMotion ? false : { scaleX: 0, opacity: 0 }}
          animate={{ scaleX: 1, opacity: 1 }}
          transition={{ duration: 0.75, delay: 0.45, ease: EASE_OUT }}
          className="my-9 h-px w-full origin-left bg-white/15 sm:my-11"
        />

        {/* How it works section */}
        <section
          aria-labelledby="how-it-works"
          className="grid gap-8 lg:grid-cols-[270px_1fr] lg:gap-10"
        >
          <motion.div {...fadeUp(0.5, 18)}>
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-white/70">
              HOW IT WORKS
            </p>
            <h2
              id="how-it-works"
              className="mt-3 text-2xl font-bold uppercase leading-[1.12] tracking-tight text-white sm:text-[1.7rem]"
            >
              BUILT FOR
              <br />
              ADMINISTRATORS,
              <br />
              STAFF, AND
              <br />
              RESIDENTS.
            </h2>
            <div aria-hidden="true" className="my-5 h-[2px] w-14 bg-[#7EE6B0]" />
            <p className="text-xs leading-relaxed text-white/75 sm:text-[13px]">
              A simple, connected workflow that turns campus utility data into clear, actionable insights for the people who use it.
            </p>
          </motion.div>

          <div>
            <div className="grid gap-4 md:grid-cols-3">
              {WORKFLOW_STEPS.map((step, index) => {
                const StepIcon = step.icon;
                return (
                  <HoverBlock
                    key={step.index}
                    tone="emerald"
                    delay={0.54 + index * 0.08}
                    className="rounded-xl border border-emerald-200/20 bg-gradient-to-br from-[#0f291d]/95 via-[#091c14]/95 to-[#06130d]/95 p-6 backdrop-blur-md hover:border-[#9BEEC0]/45 hover:shadow-[0_18px_40px_rgba(0,0,0,0.55)]"
                  >
                    <article className="flex h-full flex-col">
                      <div className="flex items-start justify-between gap-2">
                        <StepIcon
                          size={28}
                          strokeWidth={1.65}
                          aria-hidden="true"
                          className="text-[#7FE5AF] transition-transform duration-300 group-hover:scale-110"
                        />
                        <span className="font-mono text-xs font-medium tracking-wider text-white/60 transition-colors duration-300 group-hover:text-[#9BEEC0]">
                          {step.index}
                        </span>
                      </div>

                      <h3 className="mt-6 text-base font-semibold tracking-tight text-white sm:text-lg">
                        {step.title}
                      </h3>
                      <p className="mt-2.5 text-xs leading-relaxed text-white/75 sm:text-[13px]">
                        {step.text}
                      </p>
                    </article>
                  </HoverBlock>
                );
              })}
            </div>

            <motion.p
              {...fadeUp(0.8, 12)}
              className="mt-6 flex items-start gap-2.5 text-xs leading-relaxed text-white/70 sm:items-center"
            >
              <Info
                size={16}
                aria-hidden="true"
                className="mt-0.5 shrink-0 text-[#7FE5AF] sm:mt-0"
              />
              <span>
                The public campus tour uses sample figures. Signed-in dashboards show saved readings for the account’s assigned area.
              </span>
            </motion.p>
          </div>
        </section>
      </div>
    </main>
  );
}
