import { WorkflowForm } from './WorkflowForm';
import { importReadings } from './workflow-actions';

export default function CsvImport() {
  return (
    <details className="rounded-2xl border border-emerald-100/20 bg-[#192822] p-5">
      <summary className="cursor-pointer font-semibold">Import readings from CSV</summary>
      <p className="mt-3 text-sm text-white/75">Use the exact headers below and list each meter’s readings in timestamp order. Upload up to 100 rows and 64 KiB.</p>
      <pre className="my-3 overflow-auto rounded-lg bg-black/25 p-3 text-xs text-emerald-100">{'meter_code,reading_value,recorded_at\nHOSTEL-A-EB1,125,2026-12-02T09:00:00Z'}</pre>
      <WorkflowForm action={importReadings} label="Import CSV">
        <label className="grid gap-1 text-sm">CSV file
          <input type="file" name="file" accept=".csv,text/csv" required className="max-w-full text-sm text-emerald-100" />
        </label>
      </WorkflowForm>
    </details>
  );
}

