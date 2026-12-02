import Link from 'next/link';
import { ArrowUpRight, Building2, ClipboardList, Users } from 'lucide-react';
import './admin-dashboard.css';
import AdminCarousel from './AdminCarousel';
import { campusRequest } from '@/services/campus';
import DashboardWorkflow from '../DashboardWorkflow';
import AdminAccounts from '../AdminAccounts';
import { DashboardFrame, DashboardStats, DashboardUnavailable } from '../DashboardFrame';
import { dashboardSession } from '../dashboard-session';

export const metadata = { title: 'Admin Dashboard | Spark Watch' };

const quickLinks = [
  { href: '#campus', title: 'Campus inventory', description: 'Set up buildings, units and meters', icon: Building2, tone: 'campus' },
  { href: '#accounts', title: 'Team access', description: 'Create accounts and manage assignments', icon: Users, tone: 'accounts' },
  { href: '/dashboard/admin/issues', title: 'Issue reports', description: 'Review reported campus issues', icon: ClipboardList, tone: 'issues' },
];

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
      <section className="admin-quick-links" aria-labelledby="admin-quick-title">
        <h2 id="admin-quick-title">Quick actions</h2>
        <div className="admin-quick-grid">
          {quickLinks.map(({ href, title, description, icon: Icon, tone }) => (
            <a key={href} href={href} className="admin-quick-card" data-tone={tone}>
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
    </DashboardFrame>
  );
}
