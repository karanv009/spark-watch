import { Users } from 'lucide-react';
import Link from 'next/link';
import { campusOptions, campusRequest } from '@/services/campus';
import AdminAccountForm from './AdminAccountForm';
import { WorkflowForm } from './WorkflowForm';
import { saveAssignments } from './workflow-actions';

const roleLabels = { admin: 'Administrator', manager: 'Facility manager', resident: 'Resident' };

function AssignmentEditor({ account, buildings, units, offset }) {
  if (account.role === 'admin') return null;
  const resident = account.role === 'resident';
  const choices = resident ? units : buildings;
  const selected = new Set(resident ? account.unit_ids : account.building_ids);
  const labels = choices.filter(choice => selected.has(choice.id)).map(choice => choice.label);
  return (
    <details className="mt-2 w-full rounded-lg border border-emerald-100/15 p-3">
      <summary className="cursor-pointer text-sm text-emerald-100">Edit {resident ? 'unit' : 'building'} assignments</summary>
      <p className="mt-2 text-sm text-white/75">Assigned: {labels.length ? labels.join(', ') : 'None available'}</p>
      {choices.length > 0 && <div className="mt-3">
        <WorkflowForm key={Array.from(selected).sort().join(',')} action={saveAssignments.bind(null, account.id, account.role, offset)} label="Save assignments">
          <fieldset className="grid max-h-48 gap-2 overflow-auto sm:grid-cols-2">
            <legend className="sr-only">{resident ? 'Assigned units' : 'Assigned buildings'}</legend>
            {choices.map(choice => <label key={choice.id} className="flex items-center gap-2 text-sm">
              <input type="checkbox" name="assignments" value={choice.id} defaultChecked={selected.has(choice.id)} /> {choice.label}
            </label>)}
          </fieldset>
        </WorkflowForm>
      </div>}
    </details>
  );
}

export default async function AdminAccounts({ token, offset }) {
  const current = Math.min(Number.MAX_SAFE_INTEGER, Math.max(0, Math.trunc(Number(offset)) || 0));
  let accounts, buildings, units;
  try {
    [accounts, buildings] = await Promise.all([
      campusRequest(token, '/users?limit=10&offset=' + current),
      campusOptions(token, '/buildings'),
    ]);
    units = (await Promise.all(buildings.map(async building => {
      const items = await campusOptions(token, '/buildings/' + encodeURIComponent(building.id) + '/units');
      return items.map(unit => ({ id: unit.id, label: building.name + ' / ' + unit.name }));
    }))).flat();
  } catch (error) {
    return <p id="accounts" role="alert" className="mt-6 text-rose-100">{error.message}</p>;
  }

  const buildingChoices = buildings.map(item => ({ id: item.id, label: item.name }));
  return (
    <section id="accounts" className="mt-6 scroll-mt-6 rounded-2xl border border-emerald-100/20 bg-[#182e24] p-5">
      <h2 className="text-xl font-semibold"><Users aria-hidden="true" className="dashboard-section-icon hidden" />Manage accounts</h2>
      <details className="my-4 rounded-xl border border-emerald-100/15 p-4">
        <summary className="cursor-pointer font-semibold">New account</summary>
        <div className="mt-4"><AdminAccountForm buildings={buildingChoices} units={units} /></div>
      </details>
      <ul className="divide-y divide-emerald-100/15">
        {accounts.items.map(account => (
          <li key={account.id} className="flex flex-wrap items-start justify-between gap-2 py-3">
            <div><p className="font-medium">{account.name}</p><p className="break-all text-sm text-emerald-50/75">{account.email}</p></div>
            <p className="text-sm text-emerald-200">{roleLabels[account.role]}</p>
            <AssignmentEditor account={account} buildings={buildingChoices} units={units} offset={current} />
          </li>
        ))}
      </ul>
      <nav className="mt-3 flex gap-4 text-sm text-emerald-100" aria-label="Account pages">
        {current > 0 && <Link href={'?accounts=' + Math.max(0, current - accounts.limit) + '#accounts'}>Previous accounts</Link>}
        {current + accounts.limit < accounts.total && <Link href={'?accounts=' + (current + accounts.limit) + '#accounts'}>Next accounts</Link>}
      </nav>
    </section>
  );
}
