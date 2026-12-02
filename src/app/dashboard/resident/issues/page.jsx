import IssueReports from '../../IssueReports';
import { DashboardUnavailable } from '../../DashboardFrame';
import { dashboardSession } from '../../dashboard-session';
import ResidentFrame, { residentHome } from '../ResidentFrame';

export const metadata = { title: 'My reports | Spark Watch' };

export default async function ResidentIssues({ searchParams }) {
  const session = await dashboardSession('resident');
  if (!session) return <DashboardUnavailable />;
  return <ResidentFrame user={session.user} title="Issue reports" active="/issues">
    <IssueReports token={session.token} role="resident" selection={searchParams} path={residentHome + '/issues'} />
  </ResidentFrame>;
}
