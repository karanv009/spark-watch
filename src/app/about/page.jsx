import Link from 'next/link';
import { ArrowLeft, ArrowRight, Bell, Building2, Droplets, Gauge, Info, Zap } from 'lucide-react';

export const metadata = {
  title: 'About | Spark Watch',
  description: 'Explore how Spark Watch helps MNNIT Allahabad monitor campus electricity and water.',
};

const highlights = [
  { title: '50+', text: 'Buildings · sample scale', icon: Building2 },
  { title: '500+', text: 'Meters · sample scale', icon: Gauge },
  { title: 'Utility tracking', text: 'Electricity and water, campus-wide', icon: Droplets, light: true },
  { title: 'Alerts', text: 'Spot unusual usage early', icon: Bell },
];

const steps = [
  { title: 'Set up the campus', text: 'Administrators register buildings, floors, rooms and the meters that serve them.', icon: Building2 },
  { title: 'Record meter readings', text: 'Campus staff enter cumulative readings. Spark Watch calculates how much was used since the previous reading.', icon: Gauge },
  { title: 'See usage where it matters', text: 'Residents can follow the electricity and water readings for the units they are assigned to.', icon: Droplets },
];

const pill = 'inline-flex items-center justify-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-emerald-200';

export default function About() {
  return (
    <main className="spark-about relative isolate min-h-screen overflow-hidden bg-black text-white">
      <style>{`
        @keyframes spark-about-enter {
          from { opacity: 0; transform: translateY(22px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @media (prefers-reduced-motion: no-preference) {
          .spark-about .about-enter {
            animation: spark-about-enter 560ms cubic-bezier(.22,1,.36,1) both;
            animation-delay: var(--about-delay, 0ms);
          }
          .spark-about .about-block { transition: transform 240ms ease, box-shadow 240ms ease, border-color 240ms ease; }
        }
        @media (hover: hover) and (pointer: fine) {
          .spark-about .about-block:hover {
            border-color: #83efbd;
            box-shadow: 0 12px 30px rgba(110,231,183,.16);
          }
        }
        @media (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference) {
          .spark-about .about-block:hover { transform: translateY(-5px); }
        }
      `}</style>
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-20 bg-[radial-gradient(ellipse_at_top_left,#f65b0b_0%,#aa23053d_10%,transparent_26%),radial-gradient(ellipse_at_right_66%,#ff490bd9_0%,#c1280552_10%,transparent_24%),radial-gradient(ellipse_at_bottom_left,#fe680d_0%,#a92b0649_11%,transparent_23%)]" />
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-16 -z-30 h-[29rem] bg-[url('/phase1frame/ezgif-frame-108.jpg')] bg-cover bg-center opacity-35 lg:left-[48%] lg:opacity-75" />
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-16 -z-30 h-[29rem] bg-gradient-to-b from-black/10 via-black/20 to-black lg:left-[42%] lg:bg-gradient-to-r lg:from-black lg:via-black/45 lg:to-transparent" />

      <header className="border-b border-white/25 bg-black/25">
        <nav aria-label="About navigation" className="about-enter mx-auto flex max-w-[92rem] items-center justify-between gap-4 px-5 py-3 sm:px-10 lg:px-14">
          <Link href="/" className={pill + ' border border-white/40 bg-black/20 hover:bg-white/15'}>
            <ArrowLeft size={16} aria-hidden="true" /> Back to campus
          </Link>
          <Link href="/login" className={pill + ' bg-emerald-200 text-emerald-950 hover:bg-emerald-100'}>Sign in</Link>
        </nav>
      </header>

      <div className="mx-auto max-w-[92rem] px-5 pb-9 pt-9 sm:px-10 lg:px-14">
        <section aria-labelledby="about-title" className="grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]">
          <div className="about-enter" style={{ '--about-delay': '65ms' }}>
            <p className="flex items-center gap-2 text-sm font-bold uppercase tracking-[.21em] text-emerald-200">
              <Zap className="text-amber-300" size={23} aria-hidden="true" /> Spark Watch
            </p>
            <h1 id="about-title" className="mt-2 text-[clamp(2.75rem,5.9vw,6rem)] font-bold leading-[.93] tracking-[-.055em]">
              About <span className="block text-emerald-200">Spark Watch</span>
            </h1>
            <p className="mt-4 max-w-xl text-base leading-snug text-white/90 sm:text-lg">
              Follow how electricity and water are used across campus, from buildings to individual meters.
            </p>
            <Link href="/#facilities" className={pill + ' mt-4 bg-white text-black hover:bg-emerald-100'}>
              Explore the campus <ArrowRight size={17} aria-hidden="true" />
            </Link>
          </div>

          <div className="about-enter max-w-sm border-l border-white/35 pl-5 lg:mt-6 lg:pl-9" style={{ '--about-delay': '135ms' }}>
            <h2 className="text-xl font-medium uppercase leading-[1.08] tracking-tight sm:text-2xl lg:max-w-[17rem]">
              Clear utility monitoring for smarter campuses.
            </h2>
            <div aria-hidden="true" className="my-4 h-0.5 w-14 bg-emerald-200" />
            <p className="max-w-[17rem] text-sm leading-relaxed text-white/85">
              Track electricity and water usage across MNNIT Allahabad, turn readings into insights, and spot opportunities to save resources.
            </p>
          </div>
        </section>

        <section aria-labelledby="about-coverage" className="mt-6 grid items-center gap-4 lg:grid-cols-[minmax(0,.95fr)_minmax(0,3.8fr)]">
          <h2 id="about-coverage" className="about-enter text-xl font-medium uppercase leading-tight lg:border-r lg:border-white/30 lg:pr-5"
            style={{ '--about-delay': '190ms' }}>Track electricity and water with clarity.</h2>
          <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
            {highlights.map(({ title, text, icon: Icon, light }, index) => (
              <div key={title} className="about-enter" style={{ '--about-delay': 220 + index * 55 + 'ms' }}>
                <article className={'about-block flex h-full min-h-28 flex-col justify-center gap-1 rounded-xl border px-4 py-3 ' +
                  (light ? 'border-white/60 bg-stone-50 text-zinc-950' : 'border-white/25 bg-zinc-900/80')}>
                  <Icon aria-hidden="true" size={29} className={light ? 'text-zinc-950' : 'text-emerald-200'} />
                  <h3 className={'font-bold leading-tight ' + (index < 2 ? 'text-2xl' : 'text-base')}>{title}</h3>
                  <p className={'text-xs leading-snug ' + (light ? 'text-zinc-700' : 'text-white/80')}>{text}</p>
                </article>
              </div>
            ))}
          </div>
        </section>

        <section aria-labelledby="about-workflow" className="mt-7 grid gap-5 border-t border-white/30 pt-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,3fr)]">
          <div className="about-enter" style={{ '--about-delay': '340ms' }}>
            <p className="text-xs font-semibold uppercase tracking-[.2em] text-emerald-200">How it works</p>
            <h2 id="about-workflow" className="mt-2 max-w-[22rem] text-2xl font-medium uppercase leading-tight tracking-tight xl:text-3xl">
              Built for administrators, staff, and residents.
            </h2>
          </div>
          <div>
            <div className="grid gap-3 md:grid-cols-3">
              {steps.map(({ title, text, icon: Icon }, index) => (
                <div key={title} className="about-enter" style={{ '--about-delay': 380 + index * 65 + 'ms' }}>
                  <article className="about-block h-full rounded-2xl border border-emerald-200/30 bg-gradient-to-br from-[#153c2d] via-[#081710] to-[#07110d] p-5">
                    <Icon aria-hidden="true" size={35} className="mb-3 text-emerald-200" />
                    <h3 className="text-lg font-semibold leading-tight tracking-tight">{title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-white/85">{text}</p>
                  </article>
                </div>
              ))}
            </div>
            <p className="about-enter mt-5 flex items-start gap-2.5 border-t border-white/30 pt-4 text-sm text-white/80"
              style={{ '--about-delay': '555ms' }}>
              <Info aria-hidden="true" size={19} className="shrink-0 text-emerald-200" />
              The public campus tour uses sample figures. Signed-in dashboards show saved readings for the account’s assigned area.
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}
