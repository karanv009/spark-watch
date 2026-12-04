import Link from 'next/link';
import { BarChart3, Bell, Building2, Gauge, House, Leaf, Target, UserRound } from 'lucide-react';
import SignOutButton from './SignOutButton';
import './manager.css';

const navigation = [
  ['Dashboard', '#manager-overview', House],
  ['My buildings', '#assigned-building', Building2],
  ['Meters', '#meters', Gauge],
  ['Readings', '#meter-history', Gauge],
  ['Alerts', '#alerts', Bell],
  ['Reports', '#usage', BarChart3],
  ['Targets', '#targets', Target],
];

export default function ManagerFrame({ user, children }) {
  return (
    <main className="manager-dashboard" id="manager-overview">
      <aside className="manager-sidebar">
        <Link href="/" className="manager-brand">
          <Leaf size={34} aria-hidden="true" />
          <span>Spark-Watch</span>
          <small>Smart Campus Monitoring</small>
        </Link>
        <nav aria-label="Facility manager navigation">
          {navigation.map(([label, href, Icon]) => (
            <a key={href} href={href}><Icon size={19} aria-hidden="true" />{label}</a>
          ))}
        </nav>
      </aside>
      <div className="manager-workspace">
        <div className="manager-topbar">
          <span><Building2 size={19} aria-hidden="true" /> Facility manager</span>
          <div className="manager-account">
            <span><UserRound size={20} aria-hidden="true" />{user.name}</span>
            <SignOutButton />
          </div>
        </div>
        <header className="manager-hero">
          <p>Facility manager dashboard</p>
          <h1>Resource Overview</h1>
          <p>Monitor and manage resources for your assigned buildings.</p>
        </header>
        {children}
      </div>
    </main>
  );
}
