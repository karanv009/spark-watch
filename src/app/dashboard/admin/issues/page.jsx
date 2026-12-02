import Link from 'next/link';
import IssueReports from '../../IssueReports';
import { DashboardFrame, DashboardUnavailable } from '../../DashboardFrame';
import { dashboardSession } from '../../dashboard-session';

export const metadata = { title: 'Resident reports | Spark Watch' };

export default async function AdminIssues({ searchParams }) {
  const session = await dashboardSession('admin');
  if (!session) return <DashboardUnavailable />;
  return <DashboardFrame user={session.user} title="Issue report queue">
    <Link href="/dashboard/admin" className="mt-4 inline-block text-sm text-emerald-100 hover:underline">Back to admin dashboard</Link>
    <IssueReports token={session.token} role="admin" selection={searchParams} path="/dashboard/admin/issues" />
  </DashboardFrame>;
}
