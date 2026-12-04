import Link from 'next/link';
import { Activity, Building2, ChevronRight, Droplets, FileText, Target, Zap } from 'lucide-react';
import { campusRequest } from '@/services/campus';
import { DashboardUnavailable } from '../DashboardFrame';
import { dashboardSession } from '../dashboard-session';
import ResidentFrame, { residentHome, ResidentUnavailable } from './ResidentFrame';
import ResidentTrend from './ResidentTrend';
import styles from './resident.module.css';

export const metadata = { title: 'Resident Dashboard | Spark Watch' };

const amount = new Intl.NumberFormat('en', { maximumFractionDigits: 3 });
const utilities = [
  ['electricity', 'Electricity', 'kWh', Zap],
  ['water', 'Water', 'm³', Droplets],
];
const periods = { '7': 'Last 7 days', '30': 'Last 30 days', '90': 'Last 90 days' };
const date = new Intl.DateTimeFormat('en', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' });
const usagePath = residentHome + '/usage';
const targetsPath = residentHome + '/targets';

function measure(value, unit) {
  return amount.format(value) + ' ' + (unit === 'm3' ? 'm³' : unit);
}

function UsageCard({ label, unit, Icon, usage }) {
  const { current, previous, meters } = usage;
  const change = previous > 0 && current !== null ? Math.round((current - previous) / previous * 1000) / 10 : null;

  return (
    <section className={styles.card}>
      <div className={styles.usageCard}>
        <span className={styles.iconTile}><Icon aria-hidden="true" size={24} /></span>
        <div>
          <h2>{label} usage</h2>
          <p className={styles.metric}>{current === null ? 'No measured usage' : measure(current, unit)}</p>
          <p className={styles.muted}>Last 7 days (UTC) · {meters} {meters === 1 ? 'meter' : 'meters'}</p>
          {change !== null && <p className={styles.comparison} data-lower={change < 0}>
            {change === 0 ? 'No change' : amount.format(Math.abs(change)) + (change < 0 ? '% lower' : '% higher')} vs. the prior 7 days
          </p>}
        </div>
      </div>
    </section>
  );
}

function TargetPreview({ unit, targets }) {
  const target = targets?.items[0];
  return (
    <section className={styles.card}>
      <h2 className={styles.cardTitle}><Target aria-hidden="true" /> My targets</h2>
      {!unit ? <p className={styles.muted}>Targets appear here after a unit is assigned.</p>
        : !targets ? <p className={styles.muted}>Targets are temporarily unavailable.</p>
        : !target ? <p className={styles.muted}>No targets have been set for {unit.name}.</p>
        : <div className={styles.target}>
          <h3>{target.description || (target.utility_type === 'water' ? 'Water budget' : 'Electricity budget')}</h3>
          <p className={styles.muted}>{unit.name} · {date.format(new Date(target.period_start))} – {date.format(new Date(target.period_end))} (UTC)</p>
          {target.measured_consumption === null
            ? <p>Budget of {measure(target.target_consumption, target.unit)} · No measured usage yet</p>
            : <>
              <p><strong>{measure(target.measured_consumption, target.unit)}</strong> of {measure(target.target_consumption, target.unit)} used</p>
              {target.target_consumption > 0 && <progress aria-label="Share of budget used" value={Math.min(target.measured_consumption, target.target_consumption)} max={target.target_consumption} />}
            </>}
        </div>}
      {unit && <Link className={styles.action} href={targetsPath + '?' + new URLSearchParams({ unit: unit.id })}>View targets <ChevronRight size={16} aria-hidden="true" /></Link>}
    </section>
  );
}

export default async function ResidentDashboard({ searchParams = {} }) {
  const session = await dashboardSession('resident');
  if (!session) return <DashboardUnavailable />;

  const { token, user } = session;
  const summary = await campusRequest(token, '/dashboard/resident').catch(() => null);
  const units = summary?.units ?? [];
  const unitMap = new Map(units.map(unit => [unit.id, unit]));
  const buildings = new Map(units.map(unit => [unit.building_id, unit.building_name]));
  const buildingId = buildings.has(searchParams.building) ? searchParams.building : units[0]?.building_id;
  const unit = units.find(item => item.building_id === buildingId);
  const utility = searchParams.utility === 'water' ? 'water' : 'electricity';
  const days = typeof searchParams.days === 'string' && Object.hasOwn(periods, searchParams.days) ? searchParams.days : '30';
  const end = new Date();
  const start = new Date(end);
  start.setUTCDate(start.getUTCDate() - Number(days) + 1);
  start.setUTCHours(0, 0, 0, 0);
  const [trend, targets] = buildingId ? await Promise.all([
    campusRequest(token, '/analytics/consumption?' + new URLSearchParams({
      building_id: buildingId, utility_type: utility, from: start.toISOString(), to: end.toISOString(),
    })).catch(() => null),
    campusRequest(token, '/targets?' + new URLSearchParams({
      building_id: buildingId, unit_id: unit.id, limit: 1,
    })).catch(() => null),
  ]) : [null, null];

  return (
    <ResidentFrame user={user} title="My energy and water usage" active="" overviewUnits={units}>
      {!summary ? <ResidentUnavailable /> : <div className={styles.overview}>
        <div className={styles.metrics} aria-label="Usage overview">
          {utilities.map(([key, label, measurement, Icon]) => (
            <UsageCard key={key} label={label} unit={measurement} Icon={Icon} usage={summary.usage[key]} />
          ))}
        </div>

        <div className={styles.primary}>
          <section className={styles.trend} aria-labelledby="resident-trend">
            <h2 id="resident-trend" className={styles.cardTitle}><Activity aria-hidden="true" /> Consumption trend</h2>
            {buildingId && <>
              <p className={styles.trendScope}>Your assigned meters in {buildings.get(buildingId)} · Daily usage (UTC)</p>
              <form className={styles.filters} method="get" action={residentHome + '#resident-trend'}>
                {buildings.size > 1 && <label>Building
                  <select name="building" defaultValue={buildingId}>
                    {[...buildings].map(([id, name]) => <option key={id} value={id}>{name}</option>)}
                  </select>
                </label>}
                <label>Utility<select name="utility" defaultValue={utility}>
                  {utilities.map(([key, label]) => <option key={key} value={key}>{label}</option>)}
                </select></label>
                <label>Period<select name="days" defaultValue={days}>
                  {Object.entries(periods).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
                </select></label>
                <button>Apply</button>
              </form>
            </>}
            {!buildingId ? <p className={styles.trendEmpty}>Usage trends appear here once you have an assigned unit and meter readings.</p>
              : !trend ? <p className={styles.trendEmpty} role="alert">Consumption trends are temporarily unavailable.</p>
              : trend.data.length === 0 ? <p className={styles.trendEmpty}>No measured usage for this period.</p>
              : <ResidentTrend points={trend.data} unit={trend.unit === 'm3' ? 'm³' : trend.unit} days={days} endDay={new Date(end).setUTCHours(0, 0, 0, 0)} />}
          </section>

          <section className={styles.card}>
            <h2 className={styles.cardTitle}><FileText aria-hidden="true" /> Recent readings</h2>
            {summary.recent_readings.length === 0 ? <p className={styles.muted}>No readings have been recorded for your meters yet.</p> :
              <ul className={styles.rows}>
                {summary.recent_readings.map(reading => (
                  <li key={reading.id}>
                    <Link href={usagePath + '?' + new URLSearchParams({ unit: reading.unit_id, meter: reading.meter_id })}>
                      <span><strong>{reading.meter_name}</strong>
                        <small>{[unitMap.get(reading.unit_id)?.name, date.format(new Date(reading.recorded_at)) + ' (UTC)'].filter(Boolean).join(' · ')}</small>
                      </span>
                      <span className={styles.readingValue}>{measure(reading.reading_value, reading.unit)} <ChevronRight aria-hidden="true" size={16} /></span>
                    </Link>
                  </li>
                ))}
              </ul>}
          </section>
        </div>

        <div className={styles.metrics}>
          <section className={styles.card}>
            <h2 className={styles.cardTitle}><Building2 aria-hidden="true" /> My units</h2>
            {!units.length ? <p className={styles.muted}>Ask your campus administrator to assign your room or unit.</p> :
              <ul className={styles.rows}>
                {units.map(item => <li key={item.id}>
                  <Link href={usagePath + '?' + new URLSearchParams({ unit: item.id })}>
                    <span><strong>{item.name}</strong><small>{item.building_name}</small></span>
                    <ChevronRight aria-hidden="true" size={16} />
                  </Link>
                </li>)}
              </ul>}
          </section>
          <TargetPreview unit={unit} targets={targets} />
        </div>
      </div>}
    </ResidentFrame>
  );
}
