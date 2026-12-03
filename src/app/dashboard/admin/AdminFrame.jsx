import Link from 'next/link';
import { BarChart3, Bell, Building2, ClipboardList, Gauge, House, UserRound, Users, Zap } from 'lucide-react';
import SignOutButton from '../SignOutButton';
import './admin-dashboard.css';

const dashboard = '/dashboard/admin';
const navigation = [
  ['Admin dashboard', '', House],
  ['Buildings', '#campus', Building2],
  ['Manage meters', '#meters', Gauge],
  ['Users & access', '#accounts', Users],
  ['Issue reports', '/issues', ClipboardList],
  ['Usage alerts', '#alerts', Bell],
  ['Trends & readings', '#usage', BarChart3],
];

export default function AdminFrame({ user, issues = false, children }) {
  return (
    <main className="admin-dashboard">
      <header className="admin-topbar">
        <Link href="/" className="admin-brand">
          <Zap size={32} aria-hidden="true" />
          <span>Spark-Watch<small>Smart Campus Monitoring</small></span>
        </Link>
        <nav aria-label="Admin navigation">
          {navigation.map(([label, path, Icon]) => {
            const localSection = !issues && path.startsWith('#');
            const NavLink = localSection ? 'a' : Link;
            return (
              <NavLink key={path} href={localSection ? path : dashboard + path}
                aria-current={path === (issues ? '/issues' : '') ? 'page' : undefined}>
                <Icon size={19} aria-hidden="true" />{label}
              </NavLink>
            );
          })}
        </nav>
        <div className="admin-session">
          <div className="admin-profile">
            <UserRound size={19} aria-hidden="true" />
            <span><strong>{user.name}</strong><small>Administrator</small></span>
          </div>
          <SignOutButton />
        </div>
      </header>

      <div className="admin-workspace">
        <header className="admin-hero">
          <div className="admin-hero-copy">
            <p className="admin-eyebrow">Campus admin dashboard</p>
            {issues ? <h1>Issue report queue</h1> : <h1>Campus <span>Resource</span> Overview</h1>}
            <p>{issues ? 'Review and resolve reports submitted by residents.' : 'Monitor electricity and water usage across campus.'}</p>
          </div>
        </header>
        {children}
      </div>
    </main>
  );
}
