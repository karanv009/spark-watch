import { BarChart3, Droplets, Zap } from 'lucide-react';
import dynamic from 'next/dynamic';
import { campusRequest } from '@/services/campus';

const ManagerTrend = dynamic(() => import('./ManagerTrend'));

const periodOptions = { '7': 'Last 7 days', '30': 'Last 30 days', '90': 'Last 90 days' };
const groups = { day: 'Daily', week: 'Weekly', month: 'Monthly' };
const field = 'rounded-lg border border-emerald-100/20 bg-[#152720] px-3 py-2 text-sm';

export default async function UsageAnalytics({ token, role, building, meter, selection, unitId, buildings }) {
  const days = typeof selection.days === 'string' && Object.hasOwn(periodOptions, selection.days) ? selection.days : '30';
  const group = typeof selection.group === 'string' && Object.hasOwn(groups, selection.group) ? selection.group : 'day';
  if (role === 'resident' && !meter) return null;
  const meterOnly = role === 'resident' || (selection.scope === 'meter' && Boolean(meter));
  const utility = selection.utility === 'water' ? 'water' : 'electricity';
  const end = new Date();
  const start = new Date(end);
  start.setUTCDate(start.getUTCDate() - Number(days) + 1);
  start.setUTCHours(0, 0, 0, 0);
  const query = new URLSearchParams({ from: start.toISOString(), to: end.toISOString(), group_by: group });
  if (meterOnly) query.set('meter_id', meter.id);
  else {
    query.set('building_id', building.id);
    query.set('utility_type', utility);
  }
  const manager = role === 'manager';
  const buildingTotals = manager ? ['electricity', 'water'].map(async type => {
    if (!meterOnly && type === utility) return null;
    const totalsQuery = new URLSearchParams(query);
    totalsQuery.delete('meter_id');
    totalsQuery.set('building_id', building.id);
    totalsQuery.set('utility_type', type);
    return campusRequest(token, '/analytics/consumption?' + totalsQuery).catch(() => null);
  }) : [];
  const [result, electricity, water] = await Promise.all([
    campusRequest(token, '/analytics/consumption?' + query).catch(() => null),
    ...buildingTotals,
  ]);
  const points = result?.data ?? [];
  const scale = Math.max(1, ...points.map(point => point.consumption));
  const total = points.reduce((sum, point) => sum + point.consumption, 0);
  const number = new Intl.NumberFormat('en', { maximumFractionDigits: 3 });

  return (
    <>
    {manager && <div className="manager-metrics" aria-label="Building consumption summary">
      {[[Zap, 'Electricity usage', 'kWh', !meterOnly && utility === 'electricity' ? result : electricity],
        [Droplets, 'Water usage', 'm³', !meterOnly && utility === 'water' ? result : water]].map(([Icon, label, unit, data]) => (
        <section key={label} className="manager-metric">
          <Icon aria-hidden="true" />
          <div>
            <h2>{label}</h2>
            <strong>{data?.data?.length ? number.format(data.data.reduce((sum, point) => sum + point.consumption, 0)) + ' ' + unit : data ? 'No measured usage' : 'Unavailable'}</strong>
            <p>{periodOptions[days]} · Whole building · UTC</p>
          </div>
        </section>
      ))}
    </div>}
    <section id="usage" className="scroll-mt-6 rounded-2xl border border-emerald-100/20 bg-[#192822] p-5">
      <h2 className="text-lg font-semibold"><BarChart3 aria-hidden="true" className="dashboard-section-icon hidden" />Consumption trends</h2>
      <form method="get" action={role === 'admin' ? '/dashboard/admin#usage' : manager ? '/dashboard#usage' : undefined} className="mt-3 flex flex-wrap items-end gap-2">
        {buildings ? <label className="grid gap-1 text-xs">Building<select name="building" className={field} defaultValue={building.id}>
          {buildings.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}
        </select></label> : <input type="hidden" name="building" value={building.id} />}
        {unitId && <input type="hidden" name="unit" value={unitId} />}
        {meter && <input type="hidden" name="meter" value={meter.id} />}
        {role !== 'resident' && <>
          <label className="grid gap-1 text-xs">Scope<select name="scope" className={field} defaultValue={meterOnly ? 'meter' : 'building'}>
            <option value="building">Whole building</option>{meter && <option value="meter">Selected meter</option>}
          </select></label>
          <label className="grid gap-1 text-xs">Building utility<select name="utility" className={field} defaultValue={utility}>
            <option value="electricity">Electricity</option><option value="water">Water</option>
          </select></label>
        </>}
        <label className="grid gap-1 text-xs">Period<select name="days" className={field} defaultValue={days}>
          {Object.entries(periodOptions).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
        </select></label>
        <label className="grid gap-1 text-xs">Group by<select name="group" className={field} defaultValue={group}>
          {Object.entries(groups).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
        </select></label>
        <button className="rounded-lg bg-emerald-200 px-4 py-2 text-sm font-semibold text-emerald-950">Apply</button>
      </form>
      {role !== 'resident' && points.length > 0 && (
        <a href={'/api/reports/consumption?' + query} className="mt-4 inline-block rounded-lg border border-emerald-100/30 px-3 py-2 text-sm font-semibold text-emerald-100 hover:bg-emerald-100/10">Download CSV</a>
      )}
      {!result ? <p className="mt-4 text-sm text-rose-100" role="alert">Consumption trends are temporarily unavailable.</p>
        : points.length === 0 ? <p className="mt-4 text-sm text-white/75">No consumption recorded for this period. A meter needs at least two readings.</p>
        : <>
          <p className="mt-4 text-sm text-emerald-100">{result.scope.name} · {result.utility_type === 'water' ? 'Water' : 'Electricity'} · {number.format(total)} {result.unit} total</p>
          {manager && <ManagerTrend points={points} unit={result.unit} />}
          <ol className="mt-3 grid max-h-72 gap-2 overflow-y-auto pr-1" aria-label="Consumption by period, UTC">
            {points.map(point => <li className="grid grid-cols-[6rem_minmax(0,1fr)_auto] items-center gap-2 text-xs" key={point.period_start}>
              <time dateTime={point.period_start}>{point.period_start.slice(0, 10)}</time>
              <span aria-hidden="true" className="h-2 overflow-hidden rounded-full bg-white/10">
                <span className={'block h-full rounded-full ' + (result.utility_type === 'water' ? 'bg-sky-300' : 'bg-emerald-300')} style={{ width: (point.consumption / scale * 100) + '%' }} />
              </span>
              <span>{number.format(point.consumption)} {result.unit}</span>
            </li>)}
          </ol>
        </>}
    </section>
    </>
  );
}

