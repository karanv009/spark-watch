import Link from 'next/link';
import { campusRequest } from '@/services/campus';
import { WorkflowForm } from './WorkflowForm';
import { editIssueStatus, submitIssue } from './workflow-actions';

const statuses = { open: 'Open', in_progress: 'In progress', resolved: 'Resolved' };
const categories = { electricity: 'Electricity', water: 'Water', meter: 'Meter', other: 'Other' };
const panel = 'rounded-2xl border border-emerald-100/20 bg-[#182e24] p-5';
const field = 'w-full rounded-lg border border-emerald-100/20 bg-[#152720] px-3 py-2 text-sm';

export default async function IssueReports({ token, role, selection, path }) {
  const isAdmin = role === 'admin';
  const status = typeof selection.status === 'string' && Object.hasOwn(statuses, selection.status) ? selection.status : '';
  const offset = Math.min(Number.MAX_SAFE_INTEGER, Math.max(0, Math.trunc(Number(selection.offset)) || 0));
  const query = new URLSearchParams({ offset, limit: 10 });
  if (status) query.set('status', status);
  let reports, summary;
  try {
    [reports, summary] = await Promise.all([
      campusRequest(token, '/issues?' + query),
      isAdmin ? null : campusRequest(token, '/dashboard/resident'),
    ]);
  } catch (error) {
    return <p role="alert" className={panel + ' text-rose-100'}>{error.message}</p>;
  }

  const url = (filter, page) => {
    const params = new URLSearchParams();
    if (filter) params.set('status', filter);
    if (page > 0) params.set('offset', page);
    return path + (params.size ? '?' + params : '');
  };

  return (
    <div className="mt-5 grid gap-4">
      {!isAdmin && <section className={panel}>
        <h2 className="text-lg font-semibold">Report an issue</h2>
        {!summary.units.length ? <p className="mt-2 text-sm text-white/75">Ask your campus administrator to assign a unit before filing a report.</p> :
          <div className="mt-3"><WorkflowForm action={submitIssue} label="Submit report">
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="grid gap-1 text-sm">Assigned unit<select name="unit_id" required className={field}>
                <option value="">Select a unit</option>
                {summary.units.map(unit => <option key={unit.id} value={unit.id}>{unit.name} · {unit.building_name}</option>)}
              </select></label>
              <label className="grid gap-1 text-sm">Category<select name="category" className={field}>
                {Object.entries(categories).map(([key, name]) => <option key={key} value={key}>{name}</option>)}
              </select></label>
            </div>
            <label className="grid gap-1 text-sm">Title<input name="title" required maxLength={100} className={field} /></label>
            <label className="grid gap-1 text-sm">What happened?<textarea name="description" required rows={4} maxLength={1000} className={field} /></label>
          </WorkflowForm></div>}
      </section>}
      <section className={panel}>
        <h2 className="text-lg font-semibold">{isAdmin ? 'Resident reports' : 'My reports'}</h2>
        <nav aria-label="Filter reports" className="my-4 flex flex-wrap gap-2">
          {[['', 'All'], ...Object.entries(statuses)].map(([key, label]) => <Link key={key} href={url(key)}
            aria-current={key === status ? 'page' : undefined}
            className={'rounded-full border border-emerald-100/20 px-3 py-1 text-sm ' + (key === status ? 'bg-emerald-200 text-emerald-950' : 'text-emerald-100')}>{label}</Link>)}
        </nav>
        {!reports.items.length ? <p className="text-sm text-white/75">No reports to show.</p> :
          <ul className="space-y-3">{reports.items.map(report => <li key={report.id} className="rounded-xl border border-white/10 p-4">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <h3 className="break-words font-semibold">{report.title}</h3>
              <p className="rounded-full bg-emerald-100/10 px-3 py-1 text-xs text-emerald-100">{statuses[report.status]}</p>
            </div>
            <p className="mt-1 text-sm text-white/70">{[report.unit_name, report.building_name, categories[report.category], report.created_at.slice(0, 10) + ' UTC'].filter(Boolean).join(' · ')}</p>
            <p className="mt-2 whitespace-pre-wrap break-words text-sm text-white/90">{report.description}</p>
            {isAdmin && report.status !== 'resolved' && <div className="mt-3 flex flex-wrap gap-2">
              {report.status === 'open' && <WorkflowForm action={editIssueStatus.bind(null, report.id, 'in_progress', status, offset)} label="Mark in progress" />}
              <WorkflowForm action={editIssueStatus.bind(null, report.id, 'resolved', status, offset)} label="Resolve" />
            </div>}
          </li>)}</ul>}
        <nav aria-label="Report pages" className="mt-4 flex gap-3 text-sm text-emerald-100">
          {offset > 0 && <Link href={url(status, Math.max(0, offset - reports.limit))}>Newer</Link>}
          {offset + reports.limit < reports.total && <Link href={url(status, offset + reports.limit)}>Older</Link>}
        </nav>
      </section>
    </div>
  );
}
