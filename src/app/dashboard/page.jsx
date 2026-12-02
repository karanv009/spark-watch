import { redirect } from 'next/navigation';
import DashboardWorkflow from './DashboardWorkflow';
import { dashboardSession, roleHome } from './dashboard-session';
import { DashboardFrame, DashboardUnavailable } from './DashboardFrame';

export const metadata = { title: 'Dashboard | Spark Watch' };

export default async function Dashboard({ searchParams }) {
  const session = await dashboardSession();
  if (!session) return <DashboardUnavailable />;
  const { token, user } = session;
  if (user.role !== 'manager') {
    const query = new URLSearchParams();
    for (const key of ['building', 'meter', 'offset']) {
      if (typeof searchParams[key] === 'string') query.set(key, searchParams[key]);
    }
    redirect(roleHome(user.role) + (query.size ? '?' + query : ''));
  }
  return (
    <DashboardFrame user={user} title="Facility manager dashboard">
      <DashboardWorkflow token={token} role={user.role} selection={searchParams} />
    </DashboardFrame>
  );
}
