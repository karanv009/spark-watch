import { Target } from 'lucide-react';
import Link from 'next/link';
import { campusRequest } from '@/services/campus';
import { WorkflowForm } from './WorkflowForm';
import { createTarget } from './workflow-actions';

const field = 'rounded-lg border border-emerald-100/20 bg-[#152720] px-3 py-2';
const amount = new Intl.NumberFormat('en', { maximumFractionDigits: 3 });

export default async function SavingsTargets({ token, role, building, units, meter, base, selection, unitId }) {
  const offset = Math.min(Number.MAX_SAFE_INTEGER, Math.max(0, Math.trunc(Number(selection.targetOffset)) || 0));
  const query = new URLSearchParams({ building_id: building.id, limit: 5, offset });
  if (unitId) query.set('unit_id', unitId);
  const targets = await campusRequest(token, '/targets?' + query).catch(() => null);
  const names = new Map(units.map(unit => [unit.id, unit.name]));

  function link(page) {
    const params = new URLSearchParams({ building: building.id, targetOffset: page });
    if (meter) params.set('meter', meter.id);
    if (unitId) params.set('unit', unitId);
    return base + '?' + params + '#targets';
  }

  return (
    <section id="targets" className="scroll-mt-6 rounded-2xl border border-emerald-100/20 bg-[#192822] p-5">
      <h2 className="text-lg font-semibold"><Target aria-hidden="true" className="dashboard-section-icon hidden" />Savings targets</h2>
      {role === 'admin' && <details className="mt-3 rounded-xl border border-white/10 p-3">
        <summary className="cursor-pointer text-sm font-semibold">Add a target</summary>
        <div className="mt-3"><WorkflowForm action={createTarget.bind(null, building.id, meter?.id)} label="Save target">
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="grid gap-1 text-sm">Scope<select name="scope" className={field}>
              <option value="">Whole building</option>
              {units.map(unit => <option key={unit.id} value={unit.id}>{unit.name}</option>)}
            </select></label>
            <label className="grid gap-1 text-sm">Utility<select name="utility_type" className={field}>
              <option value="electricity">Electricity (kWh)</option><option value="water">Water (m³)</option>
            </select></label>
            <label className="grid gap-1 text-sm">Usage budget<input type="number" name="target_consumption" min="0" step="any" required className={field} /></label>
            <label className="grid gap-1 text-sm">Description (optional)<input name="description" className={field} /></label>
            <label className="grid gap-1 text-sm">First day (UTC)<input type="date" name="start" required className={field} /></label>
            <label className="grid gap-1 text-sm">Last day (UTC)<input type="date" name="end" required className={field} /></label>
          </div>
        </WorkflowForm></div>
      </details>}
      {!targets ? <p role="alert" className="mt-3 text-sm text-rose-100">Savings targets are temporarily unavailable.</p>
        : !targets.items.length ? <p className="mt-3 text-sm text-white/70">No targets to show.</p>
        : <ul className="mt-3 space-y-3">
          {targets.items.map(target => {
            const measured = target.measured_consumption;
            const over = measured !== null && measured > target.target_consumption;
            const percent = target.target_consumption > 0 ? (measured / target.target_consumption) * 100 : (over ? 100 : 0);
            return (
              <li key={target.id} className="rounded-xl border border-white/10 p-3">
                <h3 className="font-medium">{target.description || (target.utility_type === 'water' ? 'Water target' : 'Electricity target')}</h3>
                <p className="mt-1 text-sm text-white/70">{target.scope_type === 'building' ? building.name : names.get(target.scope_id) ?? 'Unit'} · {target.period_start.slice(0, 10)} to {target.period_end.slice(0, 10)} UTC</p>
                {measured === null ? <p className="mt-2 text-sm">Budget: {amount.format(target.target_consumption)} {target.unit} · No measured usage yet</p> : <>
                  <p className="mt-2 text-sm">{amount.format(measured)} of {amount.format(target.target_consumption)} {target.unit} used{over && ' · Over budget'}</p>
                  <div aria-hidden="true" className="mt-2 h-2 overflow-hidden rounded-full bg-white/10">
                    <div className={'h-full rounded-full ' + (over ? 'bg-amber-300' : 'bg-emerald-300')} style={{ width: Math.min(percent, 100) + '%' }} />
                  </div>
                </>}
              </li>
            );
          })}
        </ul>}
      {targets && <nav aria-label="Target pages" className="mt-3 flex gap-3 text-sm text-emerald-100">
        {offset > 0 && <Link href={link(Math.max(0, offset - targets.limit))}>Previous targets</Link>}
        {offset + targets.limit < targets.total && <Link href={link(offset + targets.limit)}>More targets</Link>}
      </nav>}
    </section>
  );
}

