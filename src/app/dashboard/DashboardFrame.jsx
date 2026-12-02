import Link from 'next/link';
import { Building2, Droplet, Users, Zap } from 'lucide-react';
import SignOutButton from './SignOutButton';

export function DashboardUnavailable() {
  return (
    <main className="mx-auto max-w-xl px-6 py-20 text-white">
      <h1 className="text-2xl font-semibold">Account unavailable</h1>
      <p className="my-4 text-white/75">Your account could not be loaded. Refresh this page to try again.</p>
      <SignOutButton />
    </main>
  );
}

export function DashboardFrame({ title, user, children, variant }) {
  return (
    <main className={variant === 'admin' ? 'admin-dashboard min-h-screen px-4 py-6 text-white sm:px-8' : 'min-h-screen bg-gradient-to-br from-[#10291e] via-[#0d1c16] to-[#070e0b] px-5 py-6 text-white sm:px-8'}>
      <div className="mx-auto max-w-5xl">
        <header className="dashboard-hero relative isolate overflow-hidden rounded-3xl border border-emerald-100/25 bg-[#142d22] p-6 sm:p-8">
          <div aria-hidden="true" className="absolute inset-0 -z-20 bg-[url('/phase1frame/ezgif-frame-108.jpg')] bg-cover bg-center opacity-40" />
          <div aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-r from-[#10291e] via-[#10291e]/90 to-[#10291e]/40" />
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <Link href="/" className="inline-flex items-center gap-2 text-sm font-semibold text-emerald-100"><Zap size={17} aria-hidden="true" className="text-amber-300" /> Spark Watch</Link>
              <h1 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">{title}</h1>
              <p className="mt-2 text-sm text-emerald-50/85">Signed in as {user.name}</p>
            </div>
            <SignOutButton />
          </div>
        </header>
        {children}
      </div>
    </main>
  );
}

const statIcons = { buildings: Building2, electricity: Zap, water: Droplet, accounts: Users };

export function DashboardStats({ items }) {
  return (
    <dl className="mt-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
      {items.map(([label, value, kind]) => {
        const Icon = statIcons[kind];
        return (
          <div key={label} data-stat={kind} className="dashboard-stat rounded-xl border border-emerald-100/20 bg-[#182e24] p-4">
            <dt className="text-sm text-emerald-50/80">
              {Icon && <Icon aria-hidden="true" className="dashboard-stat-icon" />}
              {label}
            </dt>
            <dd className="mt-1 text-2xl font-semibold text-emerald-100">{value}</dd>
          </div>
        );
      })}
    </dl>
  );
}
