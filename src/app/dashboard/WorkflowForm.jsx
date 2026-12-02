'use client';

import { useState } from 'react';
import { useFormState, useFormStatus } from 'react-dom';

const fieldStyle = 'w-full rounded-lg border border-emerald-100/20 bg-[#152720] px-3 py-2 text-sm text-white';

function Submit({ label }) {
  const { pending } = useFormStatus();
  return (
    <button disabled={pending} className="justify-self-start rounded-lg bg-emerald-300 px-4 py-2 text-sm font-semibold text-emerald-950 hover:bg-emerald-200 disabled:opacity-60">
      {pending ? 'Saving…' : label}
    </button>
  );
}

export function WorkflowForm({ action, label, children }) {
  const [state, formAction] = useFormState(action, {});
  return (
    <form action={formAction} className="grid gap-3">
      {children}
      {state.error && <p role="alert" className="text-sm text-rose-200">{state.error}</p>}
      {state.message && <p role="status" className="text-sm text-emerald-100">{state.message}</p>}
      <Submit label={label} />
    </form>
  );
}

export function ReadingDate() {
  const [iso, setIso] = useState('');
  return (
    <label className="grid gap-1 text-sm">
      Recorded at (your local time)
      <input type="datetime-local" className={fieldStyle} required onChange={(event) => {
        const date = new Date(event.target.value);
        setIso(Number.isFinite(date.getTime()) ? date.toISOString() : '');
      }} />
      <input type="hidden" name="recorded_at" value={iso} />
    </label>
  );
}
