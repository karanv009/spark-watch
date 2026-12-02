import Link from 'next/link';
import { campusRequest } from '@/services/campus';
import DashboardWorkflow from '../DashboardWorkflow';
import AdminAccounts from '../AdminAccounts';
import { DashboardFrame, DashboardStats, DashboardUnavailable } from '../DashboardFrame';
import { dashboardSession } from '../dashboard-session';

export const metadata = { title: 'Admin Dashboard | Spark Watch' };

export default async function AdminDashboard({ searchParams }) {
  const session = await dashboardSession('admin');
  if (!session) return <DashboardUnavailable />;
  const { token, user } = session;
  const stats = await campusRequest(token, '/dashboard/admin').catch(() => null);
  return (
    <DashboardFrame user={user} title="Campus admin dashboard">
      <nav aria-label="Admin sections" className="mt-5 flex flex-wrap gap-4 text-sm text-emerald-100">
        <a href="#campus" className="hover:underline">Campus setup</a>
        <a href="#accounts" className="hover:underline">Manage accounts</a>
        <Link href="/dashboard/admin/issues" className="hover:underline">Issue reports</Link>
      </nav>
      {stats && <DashboardStats items={[
        ['Buildings', stats.buildings], ['Electricity meters', stats.electricity_meters],
        ['Water meters', stats.water_meters], ['Accounts', stats.accounts],
      ]} />}
      <div id="campus" className="scroll-mt-6">
        <DashboardWorkflow token={token} role={user.role} selection={searchParams} />
      </div>
      <AdminAccounts token={token} offset={searchParams.accounts} />
    </DashboardFrame>
  );
}
