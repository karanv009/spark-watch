'use client';

import { useState } from 'react';
import { WorkflowForm } from './WorkflowForm';
import { createAccount } from './workflow-actions';

const field = 'w-full rounded-lg border border-emerald-100/20 bg-[#152720] px-3 py-2 text-sm text-white';

export default function AdminAccountForm({ buildings, units }) {
  const [role, setRole] = useState('resident');
  const options = role === 'resident' ? units : buildings;
  const needsAssignment = role !== 'admin';
  return (
    <WorkflowForm action={createAccount} label="Create account">
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="grid gap-1 text-sm">Name<input name="name" autoComplete="off" required className={field} /></label>
        <label className="grid gap-1 text-sm">Email<input type="email" name="email" autoComplete="off" required className={field} /></label>
        <label className="grid gap-1 text-sm">Temporary password<input type="password" name="password" autoComplete="new-password" minLength={6} required className={field} /></label>
        <label className="grid gap-1 text-sm">Role
          <select name="role" className={field} value={role} onChange={event => setRole(event.target.value)}>
            <option value="resident">Resident</option><option value="manager">Facility manager</option><option value="admin">Administrator</option>
          </select>
        </label>
      </div>
      {needsAssignment && (
        <fieldset key={role} className="grid gap-2 rounded-lg border border-white/15 p-3">
          <legend className="px-1 text-sm">{role === 'resident' ? 'Assign units' : 'Assign buildings'}</legend>
          {options.length ? <div className="grid max-h-36 gap-2 overflow-auto sm:grid-cols-2">
            {options.map(item => <label key={item.id} className="flex items-center gap-2 text-sm">
              <input type="checkbox" name="assignments" value={item.id} /> {item.label}
            </label>)}
          </div> : <p className="text-sm text-white/70">Add a {role === 'resident' ? 'unit' : 'building'} in campus setup first.</p>}
        </fieldset>
      )}
    </WorkflowForm>
  );
}
