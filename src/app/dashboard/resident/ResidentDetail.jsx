import Link from 'next/link';
import { campusOptions, campusRequest } from '@/services/campus';
import UsageAnalytics from '../UsageAnalytics';
import SavingsTargets from '../SavingsTargets';
import { ReadingHistory } from '../DashboardWorkflow';
import { DashboardUnavailable } from '../DashboardFrame';
import { dashboardSession } from '../dashboard-session';
import ResidentFrame, { residentHome, ResidentUnavailable } from './ResidentFrame';

const panel = 'rounded-2xl border border-emerald-100/20 bg-[#182e24] p-5';
const offsetValue = value => Math.min(Number.MAX_SAFE_INTEGER, Math.max(0, Math.trunc(Number(value)) || 0));

export default async function ResidentDetail({ selection, mode }) {
  const session = await dashboardSession('resident');
  if (!session) return <DashboardUnavailable />;
  const { token, user } = session;
  const usage = mode === 'usage';
  const path = residentHome + '/' + mode;
  const summary = await campusRequest(token, '/dashboard/resident').catch(() => null);
  const units = summary?.units ?? [];
  const unit = units.find(item => item.id === selection.unit)
    ?? units.find(item => item.building_id === selection.building)
    ?? units[0];
  const building = unit && { id: unit.building_id, name: unit.building_name };
  let meters = [], meter, readings, dataError = false;
  if (unit && usage) {
    try {
      meters = await campusOptions(token, '/meters?unit_id=' + encodeURIComponent(unit.id));
      meter = meters.find(item => item.id === selection.meter) ?? meters[0];
      if (meter) {
        readings = await campusRequest(token, '/readings?' + new URLSearchParams({
          meter_id: meter.id, limit: 10, offset: offsetValue(selection.offset),
        }));
      }
    } catch {
      dataError = true;
    }
  }

  function link(unitId, meterId, offset) {
    const params = new URLSearchParams({ unit: unitId });
    if (meterId) params.set('meter', meterId);
    if (offset) params.set('offset', offset);
    for (const key of ['days', 'group']) {
      if (typeof selection[key] === 'string') params.set(key, selection[key]);
    }
    return path + '?' + params;
  }

  return (
    <ResidentFrame user={user} title={usage ? 'Usage & readings' : 'My savings targets'} active={'/' + mode}>
      {!summary || dataError ? <ResidentUnavailable /> : !unit ? (
        <p className={panel}>No units are assigned to your account. Ask your campus administrator to assign your room or unit.</p>
      ) : <div className="grid gap-4">
        <section className={panel}>
          <h2 className="text-lg font-semibold">Choose a unit</h2>
          <nav aria-label="Assigned units" className="mt-3 flex flex-wrap gap-2">
            {units.map(item => <Link key={item.id} href={link(item.id)} aria-current={item.id === unit.id ? 'page' : undefined}
              className={'rounded-lg border border-emerald-100/20 px-3 py-2 text-sm ' + (item.id === unit.id ? 'bg-emerald-200 text-emerald-950' : 'hover:bg-white/10')}>
              {item.name} · {item.building_name}
            </Link>)}
          </nav>
        </section>
        {usage ? <>
          <section className={panel}>
            <h2 className="text-lg font-semibold">Meters in {unit.name}</h2>
            {meter ? <nav aria-label="Unit meters" className="mt-3 flex flex-wrap gap-2">
              {meters.map(item => <Link key={item.id} href={link(unit.id, item.id)} aria-current={item.id === meter.id ? 'page' : undefined}
                className={'rounded-lg border border-emerald-100/20 px-3 py-2 text-sm ' + (item.id === meter.id ? 'bg-emerald-200 text-emerald-950' : 'hover:bg-white/10')}>
                {item.name} · {item.unit}
              </Link>)}
            </nav> : <p className="mt-2 text-sm text-white/75">No meters have been registered for this unit yet.</p>}
          </section>
          {meter && <>
            <UsageAnalytics token={token} role="resident" building={building} meter={meter} selection={selection} unitId={unit.id} />
            <ReadingHistory base={path} building={building} meter={meter} readings={readings} canWrite={false}
              pageHref={offset => link(unit.id, meter.id, offset)} />
          </>}
        </> : <SavingsTargets token={token} role="resident" building={building} units={units} base={path} selection={selection} unitId={unit.id} />}
      </div>}
    </ResidentFrame>
  );
}
