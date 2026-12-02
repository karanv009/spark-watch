import { Bell } from 'lucide-react';
import Link from 'next/link';
import { campusRequest } from '@/services/campus';
import { WorkflowForm } from './WorkflowForm';
import { addThreshold, deactivateThreshold, updateAlert } from './workflow-actions';

export default async function UsageAlerts({ token, role, building, meters, meter, base, selection }) {
  if (role === 'resident') return null;
  const meterNames = new Map(meters.map(item => [item.id, item.name]));
  const statuses = ['open', 'acknowledged', 'resolved'];
  const status = statuses.includes(selection.alertStatus) ? selection.alertStatus : 'open';
  const offset = Math.min(Number.MAX_SAFE_INTEGER, Math.max(0, Math.trunc(Number(selection.alertOffset)) || 0));
  const query = new URLSearchParams({ building_id: building.id, status, limit: 10, offset });
  let alerts, thresholds;
  try {
    [alerts, thresholds] = await Promise.all([
      campusRequest(token, '/alerts?' + query),
      meter ? campusRequest(token, '/thresholds?limit=100&meter_id=' + encodeURIComponent(meter.id)) : null,
    ]);
  } catch (error) {
    return <p role="alert" className="rounded-xl border border-rose-200/20 p-4 text-sm text-rose-100">{error.message}</p>;
  }

  function link(filter, page = 0) {
    const params = new URLSearchParams({ building: building.id, alertStatus: filter });
    if (meter) params.set('meter', meter.id);
    if (page > 0) params.set('alertOffset', page);
    return base + '?' + params + '#alerts';
  }

  return (
    <section id="alerts" className="scroll-mt-6 rounded-2xl border border-emerald-100/20 bg-[#192822] p-5">
      <h2 className="text-lg font-semibold"><Bell aria-hidden="true" className="dashboard-section-icon hidden" />Usage limits and alerts</h2>
      {meter && <section className="mt-4 border-b border-white/10 pb-4" aria-label="Meter limits">
        <h3 className="text-sm font-semibold text-emerald-100">{meter.name} limits</h3>
        <ul className="mt-2 space-y-2">
          {(thresholds?.items ?? []).map(limit => <li key={limit.id} className="flex flex-wrap items-center justify-between gap-2 text-sm">
            <span>{limit.max_consumption} {limit.unit} · {limit.is_active ? 'Active' : 'Inactive'}</span>
            {limit.is_active && role === 'admin' && <WorkflowForm label="Deactivate" action={deactivateThreshold.bind(null, building.id, meter.id, limit.id)} />}
          </li>)}
        </ul>
        {!thresholds?.items.length && <p className="mt-2 text-sm text-white/70">No limits configured for this meter.</p>}
        {role === 'admin' && <details className="mt-3">
          <summary className="cursor-pointer text-sm font-semibold">Add a usage limit</summary>
          <div className="mt-3"><WorkflowForm action={addThreshold.bind(null, building.id, meter.id)} label="Save limit">
            <label className="grid max-w-xs gap-1 text-sm">Usage between readings ({meter.unit})
              <input type="number" name="max_consumption" min="0" step="any" required className="rounded-lg border border-emerald-100/20 bg-[#152720] px-3 py-2" />
            </label>
          </WorkflowForm></div>
        </details>}
      </section>}
      <nav aria-label="Alert status" className="my-4 flex flex-wrap gap-2">
        {statuses.map(value => <Link key={value} href={link(value)} aria-current={value === status ? 'page' : undefined}
          className={'rounded-full border border-emerald-100/20 px-3 py-1 text-sm capitalize ' + (value === status ? 'bg-emerald-200 text-emerald-950' : 'text-emerald-100')}>{value}</Link>)}
      </nav>
      {alerts.items.length ? <ul className="space-y-3">
        {alerts.items.map(alert => <li key={alert.id} className="rounded-xl border border-amber-200/20 p-3">
          <p className="font-medium text-amber-100">{alert.observed_consumption} {alert.unit} used · Limit {alert.threshold} {alert.unit}</p>
          <p className="mt-1 text-sm capitalize text-white/75">{alert.utility_type} · {new Date(alert.triggered_at).toISOString().slice(0, 16).replace('T', ' ')} UTC</p>
          {alert.status !== 'resolved' && <div className="mt-3 flex flex-wrap gap-2">
            {alert.status === 'open' && <WorkflowForm label="Acknowledge" action={updateAlert.bind(null, base, building.id, meter?.id, alert.id, 'acknowledge')} />}
            <WorkflowForm label="Resolve" action={updateAlert.bind(null, base, building.id, meter?.id, alert.id, 'resolve')} />
          </div>}
        </li>)}
      </ul> : <p className="text-sm text-white/70">No {status} alerts for this building.</p>}
      <nav aria-label="Alert pages" className="mt-3 flex flex-wrap gap-3 text-sm text-emerald-100">
        {offset > 0 && <Link href={link(status, Math.max(0, offset - alerts.limit))}>Newer</Link>}
        {offset + alerts.limit < alerts.total && <Link href={link(status, offset + alerts.limit)}>Older</Link>}
      </nav>
    </section>
  );
}

