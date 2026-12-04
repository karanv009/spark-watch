import Link from 'next/link';
import { ArrowRight, Building2, FileUp, Gauge, Plus, Zap } from 'lucide-react';
import ManagerAction from './ManagerAction';
import UsageAnalytics from './UsageAnalytics';
import UsageAlerts from './UsageAlerts';
import CsvImport from './CsvImport';
import SavingsTargets from './SavingsTargets';
import { roleHome } from './dashboard-session';
import { campusOptions, campusRequest } from '@/services/campus';
import { createBuilding, createMeter, createReading, createUnit } from './workflow-actions';
import { ReadingDate, WorkflowForm } from './WorkflowForm';

const fieldStyle = 'w-full rounded-lg border border-emerald-100/20 bg-[#152720] px-3 py-2 text-sm text-white';
const panel = 'rounded-2xl border border-white/15 bg-[#192822] p-5';

function Text({ label, name, required = true }) {
  return <label className="grid gap-1 text-sm">{label}<input className={fieldStyle} name={name} required={required} /></label>;
}

function Select({ label, name, options }) {
  return (
    <label className="grid gap-1 text-sm">{label}
      <select className={fieldStyle} name={name}>{options.map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select>
    </label>
  );
}

function url(base, building, meter, offset) {
  const query = new URLSearchParams({ building });
  if (meter) query.set('meter', meter);
  if (offset > 0) query.set('offset', offset);
  return base + '?' + query;
}

function AddBuilding() {
  return (
    <details className={panel}>
      <summary className="cursor-pointer font-semibold">Add building</summary>
      <div className="mt-4"><WorkflowForm action={createBuilding} label="Save building">
        <Text label="Building name" name="name" /><Text label="Building code" name="code" />
        <Text label="Address (optional)" name="address" required={false} />
      </WorkflowForm></div>
    </details>
  );
}

function SetupForms({ building, units }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <details className={panel}>
        <summary className="cursor-pointer font-semibold">Add unit</summary>
        <div className="mt-4"><WorkflowForm action={createUnit.bind(null, building.id)} label="Save unit">
          <Text label="Unit name" name="name" />
          <Select label="Type" name="unit_type" options={[['floor', 'Floor'], ['room', 'Room'], ['other', 'Other']]} />
          <Select label="Parent (optional)" name="parent_unit_id" options={ [['', 'No parent'], ...units.map(u => [u.id, u.name])] } />
        </WorkflowForm></div>
      </details>
      <details className={panel}>
        <summary className="cursor-pointer font-semibold">Add meter</summary>
        <div className="mt-4"><WorkflowForm action={createMeter.bind(null, building.id)} label="Save meter">
          <Text label="Meter name" name="name" /><Text label="Meter code" name="code" />
          <Select label="Utility" name="utility_type" options={ [['electricity', 'Electricity'], ['water', 'Water']] } />
          <Select label="Unit" name="unit_id" options={ [['', 'Whole building'], ...units.map(u => [u.id, u.name])] } />
        </WorkflowForm></div>
      </details>
    </div>
  );
}

export function ReadingHistory({ base, building, meter, readings, canWrite, pageHref }) {
  const href = pageHref ?? (offset => url(base, building.id, meter.id, offset) + (base === '/dashboard/admin' ? '#meter-history' : ''));
  return (
    <section id="meter-history" className={panel + ' dashboard-reading'}>
      <h2 className="text-lg font-semibold"><Zap aria-hidden="true" className="dashboard-section-icon hidden" />{base === '/dashboard/admin' ? 'Recent readings' : meter.name}</h2>
      <p className="mb-4 text-sm text-white/70">{base === '/dashboard/admin' && meter.name + ' · '}{meter.code} · {meter.unit}</p>
      {canWrite && (
        <details className="mb-4 rounded-xl border border-white/10 p-3">
          <summary className="cursor-pointer font-medium">Record a reading</summary>
          <div className="mt-3"><WorkflowForm action={createReading.bind(null, building.id, meter.id, base === '/dashboard/admin' ? base : '/dashboard')} label="Save reading">
            <label className="grid gap-1 text-sm">Cumulative reading ({meter.unit})
              <input name="reading_value" type="number" min="0" step="any" required className={fieldStyle} />
            </label>
            <ReadingDate />
          </WorkflowForm></div>
        </details>
      )}
      {readings.items.length === 0 ? <p className="text-sm text-white/70">No readings to show.</p> : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="text-white/70"><tr><th scope="col" className="pb-2 pr-4">Recorded (UTC)</th><th scope="col" className="pb-2 pr-4">Reading</th><th scope="col" className="pb-2">Usage since previous</th></tr></thead>
            <tbody>
              {readings.items.map(reading => (
                <tr key={reading.id} className="border-t border-white/10">
                  <td className="whitespace-nowrap py-2 pr-4">{new Date(reading.recorded_at).toISOString().slice(0, 16).replace('T', ' ')}</td>
                  <td className="py-2 pr-4">{reading.reading_value} {reading.unit}</td>
                  <td className="py-2">{reading.consumption_since_previous === null ? '—' : Intl.NumberFormat('en', { maximumFractionDigits: 6 }).format(reading.consumption_since_previous) + ' ' + reading.unit}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <nav aria-label="Readings pages" className="mt-3 flex gap-4 text-sm text-emerald-200">
        {readings.offset > 0 && <Link href={href(Math.max(0, readings.offset - readings.limit))}>Newer</Link>}
        {readings.offset + readings.limit < readings.total && <Link href={href(readings.offset + readings.limit)}>Older</Link>}
      </nav>
    </section>
  );
}

export default async function DashboardWorkflow({ token, role, selection }) {
  const isAdmin = role === 'admin';
  const isManager = role === 'manager';
  const base = roleHome(role);
  let buildings, building, units, meters, meter, readings;
  try {
    buildings = await campusOptions(token, '/buildings');
    building = buildings.find(item => item.id === selection.building) ?? buildings[0];
    if (building) {
      const id = encodeURIComponent(building.id);
      [units, meters] = await Promise.all([
        campusOptions(token, '/buildings/' + id + '/units'),
        campusOptions(token, '/meters?building_id=' + id),
      ]);
      meter = meters.find(item => item.id === selection.meter) ?? meters[0];
    }
    if (meter) {
      const offset = Math.min(Number.MAX_SAFE_INTEGER, Math.max(0, Math.trunc(Number(selection.offset)) || 0));
      readings = await campusRequest(token, '/readings?meter_id=' + encodeURIComponent(meter.id) + '&limit=10&offset=' + offset);
    }
  } catch (error) {
    return <p role="alert" className="mt-6 rounded-xl border border-rose-300/30 p-4 text-sm text-rose-100">{error.message}</p>;
  }

  return (
    <section aria-label="Campus monitoring" className={isManager ? "manager-grid" : "mt-6 grid gap-4"}>
      <div className={isAdmin ? 'admin-campus-setup' : 'contents'}>
        {isAdmin && <AddBuilding />}
        {!building ? <p id={isManager ? 'assigned-building' : undefined} className={isManager ? panel : 'text-white/70'}>No buildings available.{isAdmin && ' Add a building to get started.'}</p> : <>
          <div id={isManager ? 'assigned-building' : undefined} className={panel + ' dashboard-building-list'}>
            <h2 className="mb-3 text-lg font-semibold"><Building2 aria-hidden="true" className="dashboard-section-icon hidden" />{isManager ? 'Assigned building' : 'Buildings'}</h2>
            {isManager ? (
              <form action="/dashboard#assigned-building" className="manager-building-filter">
                <label className="sr-only" htmlFor="manager-building">Assigned building</label>
                <select id="manager-building" name="building" defaultValue={building.id}>
                  {buildings.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}
                </select>
                <button type="submit">Apply</button>
              </form>
            ) : <nav aria-label="Buildings" className="flex flex-wrap gap-2">
              {buildings.map(item => <Link key={item.id} aria-current={item.id === building.id ? 'page' : undefined}
                className={'rounded-lg border border-white/15 px-3 py-2 text-sm ' + (item.id === building.id ? 'bg-emerald-300 text-emerald-950' : 'hover:bg-white/10')}
                href={url(base, item.id) + '#campus'}>{item.name}</Link>)}
            </nav>}
            {units.length > 0 && <p className="mt-3 text-sm text-white/70">Units: {units.map(unit => unit.name).join(', ')}</p>}
          </div>
          {isAdmin && <SetupForms key={building.id} building={building} units={units} />}
          <section id="meters" className={panel}>
            <h2 className="mb-3 text-lg font-semibold"><Gauge aria-hidden="true" className="dashboard-section-icon hidden" />Meters</h2>
            {meter ? <nav aria-label="Meters" className="flex flex-wrap gap-2">
              {meters.map(item => <Link key={item.id} aria-current={item.id === meter.id ? 'page' : undefined}
                className={'rounded-lg border border-white/15 px-3 py-2 text-sm ' + (item.id === meter.id ? 'bg-emerald-300 text-emerald-950' : 'hover:bg-white/10')}
                href={url(base, building.id, item.id) + '#meters'}>{item.name} · {item.unit}</Link>)}
            </nav> : <p className="text-sm text-white/70">No meters available for this building.</p>}
          </section>
          {isAdmin && <CsvImport />}
        </>}
      </div>
      {!building && isManager && <div className={panel}>
        <p id="meters">Ask an administrator to assign you a building.</p>
        <p id="meter-history">Readings, alerts, reports, and targets will then appear here.</p>
        <span id="alerts" /><span id="usage" /><span id="targets" />
      </div>}
      {!building && isAdmin && <p className="admin-carousel-empty rounded-xl border p-5">Add a building to start monitoring campus usage.</p>}
      {isManager && building && <section className="manager-quick" aria-labelledby="manager-actions">
        <h2 id="manager-actions">Quick actions</h2>
        <div>
          {meter && <ManagerAction target="meter-history"><Plus aria-hidden="true" /><span><strong>Add reading</strong><small>Record a cumulative meter value</small></span><ArrowRight aria-hidden="true" /></ManagerAction>}
          <ManagerAction target="manager-import"><FileUp aria-hidden="true" /><span><strong>Import readings</strong><small>Upload a CSV for your assigned meters</small></span><ArrowRight aria-hidden="true" /></ManagerAction>
        </div>
      </section>}
      {isManager && building && <div id="manager-import"><CsvImport /></div>}
      {isManager && building && !meter && <p id="meter-history" className={panel}>This building has no meter readings yet.</p>}
      {building && <>
        <div className={isAdmin ? "admin-alert-slide" : "contents"}><UsageAlerts token={token} role={role} building={building} meters={meters} meter={meter} base={base} selection={selection} /></div>
        <SavingsTargets token={token} role={role} building={building} units={units} meter={meter} base={base} selection={selection} />
        <UsageAnalytics token={token} role={role} building={building} meter={meter} selection={selection} buildings={isAdmin ? buildings : undefined} />
        {meter && <ReadingHistory base={base} key={meter.id} building={building} meter={meter} readings={readings} canWrite={role !== 'resident'} />}
      </>}
    </section>
  );
}
