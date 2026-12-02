import Link from 'next/link';
import { DashboardFrame } from '../DashboardFrame';

export const residentHome = '/dashboard/resident';
const nav = [['Overview', ''], ['Usage & readings', '/usage'], ['My targets', '/targets'], ['Issue reports', '/issues']];

export default function ResidentFrame({ user, title, active, children }) {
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
  return <p role="alert" className="rounded-xl border border-rose-200/25 p-4 text-sm text-rose-100">Resident data is temporarily unavailable. Refresh this page to try again.</p>;
}
