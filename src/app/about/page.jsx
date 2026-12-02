import Link from 'next/link';
import { ArrowLeft, ArrowRight, Building2, Droplets, Gauge, Zap } from 'lucide-react';

export const metadata = {
  title: 'About | Spark Watch',
  description: 'Explore how Spark Watch helps MNNIT Allahabad monitor campus electricity and water.',
};

const steps = [
  { title: 'Set up the campus', text: 'Administrators register buildings, floors, rooms and the meters that serve them.', icon: Building2 },
  { title: 'Record meter readings', text: 'Campus staff enter cumulative readings. Spark Watch calculates how much was used since the previous reading.', icon: Gauge },
  { title: 'See usage where it matters', text: 'Residents can follow the electricity and water readings for the units they are assigned to.', icon: Droplets },
];

export default function About() {
  return (
    <main className="min-h-screen bg-[#09140f] text-white">
      <section className="relative isolate overflow-hidden border-b border-emerald-200/20 px-5 pb-24 pt-6 sm:px-10 lg:px-16">
        <div aria-hidden="true" className="absolute inset-0 -z-20 bg-[url('/phase1frame/ezgif-frame-108.jpg')] bg-cover bg-center" />
        <div aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-r from-[#09140f] via-[#10281e]/95 to-[#10281e]/55" />
        <nav className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 rounded-full border border-emerald-100/25 bg-[#11271e]/80 px-5 py-3 backdrop-blur">
          <Link href="/" className="inline-flex items-center gap-2 text-sm font-semibold text-emerald-100"><ArrowLeft size={17} aria-hidden="true" /> Back to campus</Link>
          <Link href="/login" className="rounded-full bg-emerald-200 px-4 py-2 text-sm font-semibold text-emerald-950">Sign in</Link>
        </nav>
        <div className="mx-auto max-w-6xl pt-16 sm:pt-24">
          <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.22em] text-emerald-200"><Zap size={18} className="text-amber-300" aria-hidden="true" /> MNNIT Allahabad</p>
          <h1 className="mt-4 text-5xl font-bold tracking-tight sm:text-7xl">About <span className="text-emerald-200">Spark Watch</span></h1>
          <p className="mt-5 max-w-xl text-lg leading-relaxed text-emerald-50/90">Follow how electricity and water are used across campus, from buildings to individual meters.</p>
          <Link href="/#facilities" className="mt-7 inline-flex items-center gap-2 rounded-full border border-emerald-100/40 px-5 py-3 text-sm font-semibold hover:bg-emerald-900">Explore the campus <ArrowRight size={17} aria-hidden="true" /></Link>
        </div>
      </section>
      <section className="mx-auto max-w-6xl px-5 py-12 sm:px-10 lg:px-0" aria-labelledby="how-it-works">
        <h2 id="how-it-works" className="mb-6 text-3xl font-semibold">How it works</h2>
        <div className="grid gap-4 md:grid-cols-3">
          {steps.map(({ title, text, icon: Icon }) => (
            <article key={title} className="rounded-2xl border border-emerald-100/20 bg-gradient-to-br from-[#19342a] to-[#10231a] p-5">
              <Icon className="mb-4 text-emerald-200" aria-hidden="true" size={27} />
              <h3 className="text-lg font-semibold">{title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-emerald-50/75">{text}</p>
            </article>
          ))}
        </div>
        <p className="mt-7 text-sm text-emerald-50/70">The public campus tour uses sample figures. Signed-in dashboards show saved readings for the account’s assigned area.</p>
      </section>
    </main>
  );
}
