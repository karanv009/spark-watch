import { ArrowUpRight, Building2, ClipboardList, Users } from 'lucide-react';
import AdminFrame from './AdminFrame';
import AdminCarousel from './AdminCarousel';
import { campusRequest } from '@/services/campus';
import DashboardWorkflow from '../DashboardWorkflow';
import AdminAccounts from '../AdminAccounts';
import { DashboardStats, DashboardUnavailable } from '../DashboardFrame';
import { dashboardSession } from '../dashboard-session';

export const metadata = { title: 'Admin Dashboard | Spark Watch' };

const quickLinks = [
  { href: '#campus', title: 'Campus inventory', description: 'Set up buildings, units and meters', icon: Building2 },
  { href: '#accounts', title: 'Team access', description: 'Create accounts and manage assignments', icon: Users },
  { href: '/dashboard/admin/issues', title: 'Issue reports', description: 'Review reported campus issues', icon: ClipboardList },
];

export default async function AdminDashboard({ searchParams = {} }) {
  const session = await dashboardSession('admin');
  if (!session) return <DashboardUnavailable />;
  const { token, user } = session;
  const stats = await campusRequest(token, '/dashboard/admin').catch(() => null);
  return (
    <AdminFrame user={user}>
      <nav aria-label="Admin shortcuts" className="admin-shortcuts">
        <a href="#campus"><Building2 size={19} aria-hidden="true" />Campus setup</a>
        <a href="#accounts"><Users size={19} aria-hidden="true" />Manage accounts</a>
        <a href="/dashboard/admin/issues"><ClipboardList size={19} aria-hidden="true" />Issue reports</a>
      </nav>
      <div className="admin-overview">
        {stats && <DashboardStats items={[
          ['Buildings', stats.buildings, 'buildings'], ['Electricity meters', stats.electricity_meters, 'electricity'],
          ['Water meters', stats.water_meters, 'water'], ['Accounts', stats.accounts, 'accounts'],
        ]} />}
        {!stats && <p className="admin-notice" role="status">Campus totals are temporarily unavailable.</p>}
      </div>
      <section className="admin-quick-links" aria-labelledby="admin-quick-title">
        <h2 id="admin-quick-title">Quick actions</h2>
        <div className="admin-quick-grid">
          {quickLinks.map(({ href, title, description, icon: Icon }) => (
            <a key={href} href={href} className="admin-quick-card">
              <Icon aria-hidden="true" className="admin-quick-icon" />
              <span>
                <span className="admin-quick-title">{title}</span>
                <span className="admin-quick-description">{description}</span>
              </span>
              <ArrowUpRight aria-hidden="true" className="admin-quick-arrow" />
            </a>
          ))}
        </div>
      </section>
      <AdminCarousel>
        <div id="campus" className="scroll-mt-6">
          <DashboardWorkflow token={token} role={user.role} selection={searchParams} />
        </div>
        <AdminAccounts token={token} offset={searchParams.accounts} />
      </AdminCarousel>
    </AdminFrame>
  );
}
