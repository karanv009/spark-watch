import Link from 'next/link';
import { Building2, ClipboardList, Users } from 'lucide-react';
import './admin-dashboard.css';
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
    <DashboardFrame user={user} title="Campus admin dashboard" variant="admin">
      <div className="admin-overview">
        <nav aria-label="Admin sections" className="admin-nav">
          <a href="#campus" className="admin-nav-primary"><Building2 aria-hidden="true" />Campus setup</a>
          <a href="#accounts"><Users aria-hidden="true" />Manage accounts</a>
          <Link href="/dashboard/admin/issues"><ClipboardList aria-hidden="true" />Issue reports</Link>
        </nav>
        {stats && <DashboardStats items={[
          ['Buildings', stats.buildings, 'buildings'], ['Electricity meters', stats.electricity_meters, 'electricity'],
          ['Water meters', stats.water_meters, 'water'], ['Accounts', stats.accounts, 'accounts'],
        ]} />}
      </div>
      <div id="campus" className="scroll-mt-6">
        <DashboardWorkflow token={token} role={user.role} selection={searchParams} />
      </div>
      <AdminAccounts token={token} offset={searchParams.accounts} />
    </DashboardFrame>
  );
}
