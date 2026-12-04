import AdminFrame from '../AdminFrame';
import IssueReports from '../../IssueReports';
import { DashboardUnavailable } from '../../DashboardFrame';
import { dashboardSession } from '../../dashboard-session';

export const metadata = { title: 'Resident reports | Spark Watch' };

export default async function AdminIssues({ searchParams }) {
  const session = await dashboardSession('admin');
  if (!session) return <DashboardUnavailable />;
  return <AdminFrame user={session.user} issues>
    <IssueReports token={session.token} role="admin" selection={searchParams} path="/dashboard/admin/issues" />
  </AdminFrame>;
}
