import Link from 'next/link';
import { ArrowUpRight, Droplets, Zap } from 'lucide-react';
import { campusRequest } from '@/services/campus';
import { DashboardUnavailable } from '../DashboardFrame';
import { dashboardSession } from '../dashboard-session';
import ResidentFrame, { residentHome, ResidentUnavailable } from './ResidentFrame';

export const metadata = { title: 'Resident Dashboard | Spark Watch' };

const amount = new Intl.NumberFormat('en', { maximumFractionDigits: 3 });
const utilities = [
  ['electricity', 'Electricity', 'kWh', Zap, 'text-amber-200'],
  ['water', 'Water', 'm³', Droplets, 'text-sky-200'],
];
const panel = 'rounded-2xl border border-emerald-100/20 bg-[#182e24] p-5';

export default async function ResidentDashboard() {
  const session = await dashboardSession('resident');
  if (!session) return <DashboardUnavailable />;
  const { token, user } = session;
  const summary = await campusRequest(token, '/dashboard/resident').catch(() => null);
  const units = new Map((summary?.units ?? []).map(unit => [unit.id, unit]));
  return (
    <ResidentFrame user={user} title="My energy and water usage" active="">
      {!summary ? <ResidentUnavailable /> : <>
        <div className="grid gap-4 sm:grid-cols-2" aria-label="Usage overview">
          {utilities.map(([key, label, unit, Icon, color]) => {
            const usage = summary.usage[key];
            return <section className={panel} key={key}>
              <h2 className={'flex items-center gap-2 text-lg font-semibold ' + color}><Icon size={20} aria-hidden="true" />{label}</h2>
              <p className="mt-3 text-xs font-medium text-white/75">Today and the previous 6 days (UTC)</p>
              <p className="mt-1 text-2xl font-semibold">{usage.current === null ? 'No measured usage' : amount.format(usage.current) + ' ' + unit}</p>
              <p className="mt-2 text-sm text-white/75">Prior 7 days: {usage.previous === null ? 'No measured usage' : amount.format(usage.previous) + ' ' + unit}</p>
              <p className="mt-1 text-sm text-white/70">{usage.meters} {usage.meters === 1 ? 'assigned meter' : 'assigned meters'}</p>
            </section>;
          })}
        </div>
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          <section className={panel} aria-labelledby="my-units">
            <h2 id="my-units" className="text-lg font-semibold">My units</h2>
            {!units.size ? <p className="mt-2 text-sm text-white/75">No units are assigned to your account. Ask your campus administrator to assign your room or unit.</p> :
              <ul className="mt-2 divide-y divide-emerald-100/15">
                {summary.units.map(unit => <li key={unit.id}>
                  <Link href={residentHome + '/usage?' + new URLSearchParams({ unit: unit.id })} className="flex items-center justify-between gap-3 py-3 hover:text-emerald-200">
                    <span><span className="block text-sm font-semibold">{unit.name}</span><span className="text-sm text-white/70">{unit.building_name}</span></span>
                    <ArrowUpRight size={17} aria-hidden="true" />
                  </Link>
                </li>)}
              </ul>}
          </section>
          <section className={panel} aria-labelledby="recent-readings">
            <h2 id="recent-readings" className="text-lg font-semibold">Recent readings</h2>
            {!summary.recent_readings.length ? <p className="mt-2 text-sm text-white/75">No readings have been recorded for your meters yet.</p> :
              <ul className="mt-2 divide-y divide-emerald-100/15">
                {summary.recent_readings.map(reading => <li key={reading.id} className="py-3">
                  <Link className="text-sm font-semibold text-emerald-100 hover:underline"
                    href={residentHome + '/usage?' + new URLSearchParams({ unit: reading.unit_id, meter: reading.meter_id })}>
                    {reading.meter_name} · {units.get(reading.unit_id)?.name}
                  </Link>
                  <p className="mt-1 text-xs text-white/75">{reading.recorded_at.slice(0, 16).replace('T', ' ')} UTC · {amount.format(reading.reading_value)} {reading.unit} meter reading</p>
                </li>)}
              </ul>}
          </section>
        </div>
      </>}
    </ResidentFrame>
  );
}
