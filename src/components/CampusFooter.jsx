import Link from 'next/link';
import { ArrowRight, ChevronRight, Github, Heart, House, Layers, Leaf, Users, Zap } from 'lucide-react';
import styles from './CampusFooter.module.css';

const repository = 'https://github.com/karanv009/spark-watch';
const groups = [
  { title: 'Quick Links', icon: House, links: [
    ['Home', '/#home'], ['Analytics', '/analytics'], ['Buildings', '/#facilities'], ['Alerts', '/#alerts'],
  ] },
  { title: 'Resources', icon: Layers, links: [
    ['About Us', '/about'], ['Contact Us', '/contact'], ['Documentation', repository + '#readme'],
  ] },
  { title: 'Connect', icon: Users, links: [
    ['GitHub', repository], ['Support', '/dashboard'], ['Feedback', repository + '/issues'],
  ] },
];

const lift = 'motion-safe:transition motion-safe:duration-300 motion-safe:hover:-translate-y-1 hover:border-cyan-300/80 hover:shadow-[0_0_26px_#22d3ee40] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cyan-200';

function FooterStars() {
  return (
    <div aria-hidden="true" className={styles.starfield}>
      <span className={styles.smallStars} />
      <span className={styles.mediumStars} />
      <span className={styles.largeStars} />
    </div>
  );
}

export default function CampusFooter() {
  return (
    <footer id="campus-footer" className="relative isolate z-30 overflow-hidden bg-[#031525] px-4 py-14 text-slate-100 sm:px-8 lg:py-24">
      <div aria-hidden="true" className="pointer-events-none absolute -left-[15%] -top-56 -z-10 h-80 w-[108%] -rotate-6 rounded-[48%] border-b border-cyan-400/65 bg-gradient-to-t from-[#07577d] to-[#041725] shadow-[0_4px_45px_#0ea5e94a]" />
      <div aria-hidden="true" className="pointer-events-none absolute -bottom-64 -right-[10%] -z-10 h-80 w-[90%] rotate-6 rounded-[48%] border-t border-cyan-400/65 bg-gradient-to-b from-[#07577d] to-[#041725] shadow-[0_-4px_40px_#0ea5e945]" />
      <FooterStars />

      <div className="relative mx-auto max-w-[108rem] rounded-[2rem] bg-gradient-to-br from-cyan-300 via-[#215685] to-cyan-400 p-px shadow-[0_0_45px_#0891b229]">
        <div className="relative isolate rounded-[inherit] bg-[#041522] p-5 sm:p-8 xl:p-10">
          <FooterStars />
          <div className="grid gap-x-6 gap-y-8 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-[minmax(0,1.5fr)_repeat(3,minmax(0,.8fr))_minmax(0,1.35fr)]">
            <div className="sm:col-span-2 lg:col-span-3 xl:col-span-1 xl:border-r xl:border-cyan-100/20 xl:pr-5">
              <Link href="/#home" className="group inline-flex items-center gap-3 rounded-xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-cyan-200">
                <span className={'grid h-14 w-14 shrink-0 place-items-center rounded-xl border border-cyan-300/40 bg-gradient-to-br from-cyan-600 to-[#062744] ' + lift}>
                  <Zap aria-hidden="true" className="h-7 w-7 fill-white" />
                </span>
                <span className="border-l border-cyan-300/60 pl-3">
                  <span className="block text-2xl font-bold tracking-tight">Spark-Watch</span>
                  <span className="mt-1 block text-sm text-slate-300">Smart monitoring. Sustainable tomorrow.</span>
                </span>
              </Link>
              <a href={repository} aria-label="Spark Watch on GitHub" className={'mt-5 grid h-11 w-11 place-items-center rounded-full border border-cyan-200/25 bg-[#0a2435] ' + lift}>
                <Github aria-hidden="true" size={20} />
              </a>
            </div>

            {groups.map(({ title, icon: Icon, links }) => (
              <nav key={title} aria-label={'Footer ' + title.toLowerCase()}>
                <h2 className="flex items-center gap-2 text-base font-bold">
                  <Icon aria-hidden="true" size={23} className="text-cyan-300" /> {title}
                </h2>
                <ul className="mt-3 space-y-1">
                  {links.map(([label, href]) => {
                    const FooterLink = href.startsWith('/') ? Link : 'a';
                    return (
                      <li key={label}>
                        <FooterLink href={href} className="group inline-flex min-h-9 items-center gap-1.5 rounded text-sm text-slate-300 hover:text-cyan-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-cyan-200">
                          <ChevronRight aria-hidden="true" size={15} className="motion-safe:transition-transform motion-safe:group-hover:translate-x-1 motion-safe:group-focus-visible:translate-x-1" />
                          {label}
                        </FooterLink>
                      </li>
                    );
                  })}
                </ul>
              </nav>
            ))}

            <section className={'rounded-2xl border border-cyan-300/35 bg-gradient-to-br from-[#08617e] via-[#0a2638] to-[#061c2d] p-5 sm:col-span-2 lg:col-span-3 xl:col-span-1 ' + lift}>
              <Leaf aria-hidden="true" size={30} className="mb-2 text-cyan-300" />
              <h2 className="text-xl font-bold">Stay Updated</h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-200">Follow Spark-Watch development on GitHub.</p>
              <a href={repository} className="group mt-4 flex min-h-11 items-center justify-between gap-2 rounded-full border border-cyan-100/20 bg-[#0d293c] py-1 pl-3 pr-1 text-sm font-semibold hover:border-cyan-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cyan-200">
                View project
                <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-cyan-300 text-[#041522] motion-safe:transition-transform motion-safe:group-hover:scale-110">
                  <ArrowRight aria-hidden="true" size={17} />
                </span>
              </a>
            </section>
          </div>

          <div className="mt-7 flex flex-wrap items-center justify-between gap-3 border-t border-cyan-100/25 pt-5 text-sm text-slate-300">
            <p>© Spark-Watch. All rights reserved.</p>
            <p className="flex flex-wrap items-center gap-1.5">
              Designed with <Heart aria-hidden="true" className="text-cyan-300" size={17} /> for a <strong className="text-cyan-300">Greener Campus</strong>
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
