import Link from 'next/link';
import { ArrowLeft, ArrowRight, Bell, Building2, ChartNoAxesColumn, ClipboardList, Github, House, Leaf, Send, ShieldCheck, Zap } from 'lucide-react';

export const metadata = {
  title: 'Contact & support | Spark Watch',
  description: 'Report campus utility issues or share feedback about Spark Watch.',
};

const repository = 'https://github.com/karanv009/spark-watch';
const navigation = [
  ['Home', '/', House],
  ['Analytics', '/analytics', ChartNoAxesColumn],
  ['Buildings', '/#facilities', Building2],
  ['Alerts', '/#alerts', Bell],
  ['Reports', '/dashboard', ClipboardList],
];
const support = [
  {
    title: 'Campus utility issues',
    description: 'Sign in to report a leak, an electricity problem, or a concern about a meter reading for your assigned unit.',
    href: '/dashboard',
    action: 'Open dashboard',
    icon: ShieldCheck,
    decoration: Building2,
  },
  {
    title: 'Website feedback',
    description: 'Share website bugs and feature suggestions on GitHub. Keep personal details and meter readings in the campus dashboard.',
    href: repository + '/issues',
    action: 'View GitHub issues',
    icon: Github,
    decoration: Github,
  },
];

const panel = 'relative isolate overflow-hidden rounded-3xl border border-emerald-100/15 bg-gradient-to-br from-[#122921] via-[#0c1f1b] to-[#091614] hover:border-emerald-300/45 hover:shadow-[0_14px_38px_#34d39914] motion-safe:transition motion-safe:duration-300 motion-safe:hover:-translate-y-1';
const focus = 'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-emerald-200';
const button = 'group inline-flex min-h-10 items-center justify-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition-colors ' + focus;
const arrow = 'motion-safe:transition-transform motion-safe:group-hover:translate-x-1 motion-safe:group-focus-visible:translate-x-1';
const field = 'mt-1.5 block w-full rounded-xl border border-emerald-100/20 bg-white/5 px-4 py-2.5 text-sm text-white placeholder:text-slate-400 hover:border-emerald-300/45 ' + focus;

export default function ContactPage() {
  return (
    <div className="relative isolate min-h-screen overflow-hidden bg-[#071311] text-slate-50">
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[29rem] bg-[linear-gradient(90deg,#071311_8%,#071311e8_37%,#07131136_100%),linear-gradient(0deg,#071311_0%,transparent_66%),url('/phase1frame/ezgif-frame-108.jpg')] bg-cover bg-center lg:bg-right-top" />
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 -z-10 h-96 bg-[radial-gradient(ellipse_at_bottom_left,#18665080,transparent_55%)]" />

      <header className="mx-auto px-5 pt-4 sm:px-8 xl:max-w-[100rem]">
        <nav aria-label="Campus navigation" className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 rounded-[2rem] border border-white/10 bg-[#071411]/85 px-5 py-3 backdrop-blur-lg">
          <Link href="/" className={'inline-flex items-center gap-2 rounded-lg font-bold ' + focus}>
            <Zap className="text-emerald-300" size={22} aria-hidden="true" /> Spark-Watch
          </Link>
          <ul className="order-last flex w-full flex-wrap gap-2 md:order-none md:w-auto lg:gap-4">
            {navigation.map(([label, href, Icon]) => (
              <li key={label}>
                <Link href={href} className={'flex items-center gap-1.5 rounded-full px-2.5 py-2 text-sm text-slate-200 hover:bg-emerald-300/10 hover:text-emerald-200 ' + focus}>
                  <Icon size={16} aria-hidden="true" /> {label}
                </Link>
              </li>
            ))}
          </ul>
          <Link href="/login" className={button + ' bg-emerald-100/15 text-emerald-100 hover:bg-emerald-100/25'}>Sign in</Link>
        </nav>
      </header>

      <main className="mx-auto max-w-[94rem] px-5 pb-10 pt-9 sm:px-8 lg:px-12 lg:pb-12">
        <section aria-labelledby="contact-title" className="mb-8">
          <Link href="/" className={button + ' border border-emerald-100/15 bg-[#11231e] hover:border-emerald-300/50'}>
            <ArrowLeft size={16} aria-hidden="true" className="motion-safe:transition-transform motion-safe:group-hover:-translate-x-1" /> Back to campus
          </Link>
          <h1 id="contact-title" className="mt-4 text-4xl font-bold tracking-tight sm:text-6xl lg:text-7xl">
            Contact &amp; <span className="text-emerald-300">Support</span>
          </h1>
          <p className="mt-3 max-w-xl text-base leading-relaxed text-slate-200 sm:text-lg">
            Report electricity or water problems at MNNIT Allahabad, or share feedback about the Spark-Watch website.
          </p>
          <div aria-hidden="true" className="mt-5 h-px w-24 bg-gradient-to-r from-emerald-300 to-transparent" />
        </section>

        <div className="grid gap-5 md:grid-cols-2">
          {support.map(({ title, description, href, action, icon: Icon, decoration: Decoration }) => {
            const Action = href.startsWith('/') ? Link : 'a';
            return (
              <section key={title} className={panel + ' flex flex-col gap-4 p-5 sm:flex-row sm:p-6'}>
                <Decoration aria-hidden="true" className="pointer-events-none absolute -bottom-8 -right-6 -z-10 h-40 w-40 text-emerald-200/5" />
                <div className="grid h-16 w-16 shrink-0 place-items-center rounded-2xl border border-emerald-200/15 bg-emerald-300/10 text-emerald-300">
                  <Icon size={32} aria-hidden="true" />
                </div>
                <div className="flex flex-col items-start">
                  <h2 className="text-xl font-bold">{title}</h2>
                  <p className="mb-4 mt-2 max-w-md text-sm leading-relaxed text-slate-300">{description}</p>
                  <Action href={href} className={button + ' mt-auto border border-emerald-200/45 bg-emerald-200 text-emerald-950 hover:bg-emerald-100'}>
                    {action} <ArrowRight size={16} className={arrow} aria-hidden="true" />
                  </Action>
                </div>
              </section>
            );
          })}
        </div>

        <div className="mt-7 grid items-center gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
          <div className="relative isolate overflow-hidden rounded-3xl p-5 lg:px-8 lg:py-12">
            <div aria-hidden="true" className="absolute -bottom-40 -left-28 -z-10 h-64 w-64 rounded-full border border-emerald-200/50 bg-[radial-gradient(circle_at_top_right,#298567,#102d24_47%,#071311_72%)] shadow-[0_-8px_55px_#6ee7b744]" />
            <Leaf className="mb-2 text-emerald-300" size={30} aria-hidden="true" />
            <p className="text-xs font-semibold uppercase tracking-[.22em] text-slate-300">Let’s build a</p>
            <p className="mt-2 text-2xl font-bold sm:text-3xl">Greener Campus <span className="block text-emerald-300">Together</span></p>
          </div>

          <section aria-labelledby="feedback-title" className={panel + ' p-5 sm:p-7'}>
            <h2 id="feedback-title" className="flex items-center gap-2 text-xl font-bold">
              <Send size={22} className="text-emerald-300" aria-hidden="true" /> Get in touch
            </h2>
            <p className="mt-2 text-sm text-slate-300">Draft website feedback here, then review and submit it on GitHub. GitHub issues are public.</p>
            <form action={repository + '/issues/new'} method="get" className="mt-4 space-y-3">
              <label className="block text-sm font-medium text-slate-200">
                Subject
                <input className={field} name="title" placeholder="What is your feedback about?" required maxLength={150} />
              </label>
              <label className="block text-sm font-medium text-slate-200">
                Your message
                <textarea className={field} name="body" placeholder="Describe the website issue or suggestion." required rows={3} maxLength={1200} />
              </label>
              <div className="flex justify-end">
                <button type="submit" className={button + ' bg-emerald-300 text-emerald-950 hover:bg-emerald-100'}>
                  Continue to GitHub <ArrowRight size={16} className={arrow} aria-hidden="true" />
                </button>
              </div>
            </form>
          </section>
        </div>
      </main>

      <footer className="border-t border-white/10 bg-[#081512]/85">
        <div className="mx-auto flex max-w-[94rem] flex-wrap items-center justify-between gap-4 px-5 py-4 text-sm text-slate-300 sm:px-8 lg:px-12">
          <Link href="/" className={'inline-flex items-center gap-2 rounded font-semibold hover:text-emerald-200 ' + focus}><Zap size={18} className="text-emerald-300" aria-hidden="true" /> Spark-Watch</Link>
          <p className="inline-flex items-center gap-2"><Leaf size={17} className="text-emerald-300" aria-hidden="true" /> Designed for a greener campus</p>
          <a href={repository} aria-label="Spark-Watch on GitHub" className={'rounded-full p-2 hover:bg-emerald-300/10 hover:text-emerald-200 motion-safe:transition motion-safe:hover:-translate-y-1 ' + focus}><Github size={20} aria-hidden="true" /></a>
        </div>
      </footer>
    </div>
  );
}
