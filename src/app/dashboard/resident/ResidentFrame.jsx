import Link from 'next/link';
import { BarChart3, CircleUserRound, House, Target, TriangleAlert, Zap } from 'lucide-react';
import SignOutButton from '../SignOutButton';
import styles from './resident.module.css';
import { DashboardFrame } from '../DashboardFrame';

export const residentHome = '/dashboard/resident';
const nav = [
  ['My dashboard', '', House],
  ['Usage & readings', '/usage', BarChart3],
  ['My targets', '/targets', Target],
  ['Issue reports', '/issues', TriangleAlert],
];

export default function ResidentFrame({ user, title, active, children, overviewUnits }) {
  if (overviewUnits) {
    const assignment = overviewUnits.length === 1
      ? [overviewUnits[0].building_name, overviewUnits[0].name].join(' · ')
      : overviewUnits.length > 1 ? overviewUnits.length + ' assigned units' : 'Resident';
    return (
      <main className={styles.shell}>
        <aside className={styles.sidebar}>
          <Link href="/" className={styles.brand}>
            <Zap size={30} aria-hidden="true" />
            <span>Spark Watch<small>Smart campus monitoring</small></span>
          </Link>
          <nav aria-label="Resident dashboard" className={styles.nav}>
            {nav.map(([label, path, Icon]) => (
              <Link key={path} href={residentHome + path} aria-current={path === active ? 'page' : undefined}>
                <Icon size={20} aria-hidden="true" />{label}
              </Link>
            ))}
          </nav>
        </aside>
        <div className={styles.workspace}>
          <header className={styles.hero}>
            <div className={styles.heroTitle}>
              <p><House size={17} aria-hidden="true" /> Resident dashboard</p>
              <h1>{title}</h1>
              <p>Track electricity and water use for your assigned units.</p>
            </div>
            <div className={styles.account}>
              <div className={styles.profile}>
                <CircleUserRound size={30} aria-hidden="true" />
                <div><strong>{user.name}</strong><small>{assignment}</small></div>
              </div>
              <SignOutButton />
            </div>
          </header>
          {children}
        </div>
      </main>
    );
  }
  return (
    <DashboardFrame user={user} title={title}>
      <nav aria-label="Resident dashboard" className="my-5 flex flex-wrap gap-2">
        {nav.map(([label, path]) => (
          <Link key={path} href={residentHome + path} aria-current={active === path ? 'page' : undefined}
            className={'rounded-full border border-emerald-100/25 px-4 py-2 text-sm font-semibold ' + (active === path ? 'bg-emerald-200 text-emerald-950' : 'text-emerald-50 hover:bg-white/10')}>
            {label}
          </Link>
        ))}
      </nav>
      {children}
    </DashboardFrame>
  );
}

export function ResidentUnavailable() {
  return <p role="alert" className="rounded-xl border border-rose-300/30 bg-[#41303b] p-4 text-sm text-rose-100">Resident data is temporarily unavailable. Refresh this page to try again.</p>;
}
