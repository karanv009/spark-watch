'use client';

import { forwardRef, useState } from 'react';
import { Bell, Building2, BarChart3, ClipboardList, Droplets, ShieldCheck } from 'lucide-react';
import { LATER_SCENES } from '@/lib/walkthrough';

const optionClass = 'rounded-full border border-white/15 px-3 py-1.5 text-xs font-medium text-white hover:bg-white/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-spark-mint aria-pressed:border-spark-mint/50 aria-pressed:bg-spark-mint aria-pressed:text-spark-dark';
const number = new Intl.NumberFormat('en-IN');

const ROLES = {
  Resident: 'See electricity and water use for your unit and check progress toward hostel savings goals.',
  'Facility manager': 'Record meter readings, compare usage by floor, and investigate flagged readings.',
  Administrator: 'Set up buildings and meters, set alert limits and savings targets, and review reports.',
};

const ENERGY_PERIODS = {
  Daily: [['Mon', 118], ['Tue', 109], ['Wed', 124], ['Thu', 113]],
  Weekly: [['Week 1', 780], ['Week 2', 814], ['Week 3', 806], ['Week 4', 798]],
  Monthly: [['Jul', 3450], ['Aug', 3320], ['Sep', 3150], ['Oct', 3198]],
};

function RolePreview() {
  const [role, setRole] = useState('Resident');
  return (
    <>
      <div role="group" aria-label="Preview a user role" className="flex flex-wrap gap-1.5">
        {Object.keys(ROLES).map((name) => (
          <button key={name} type="button" className={optionClass} aria-pressed={role === name} onClick={() => setRole(name)}>
            {name}
          </button>
        ))}
      </div>
      <p aria-live="polite" className="mt-3 text-sm leading-snug text-white/90">{ROLES[role]}</p>
    </>
  );
}

function ElectricityChart() {
  const [period, setPeriod] = useState('Daily');
  const readings = ENERGY_PERIODS[period];
  const maximum = Math.max(...readings.map(([, value]) => value));

  return (
    <>
      <div role="group" aria-label="Electricity chart period" className="flex flex-wrap gap-1.5">
        {Object.keys(ENERGY_PERIODS).map((name) => (
          <button key={name} type="button" className={optionClass} aria-pressed={period === name} onClick={() => setPeriod(name)}>
            {name}
          </button>
        ))}
      </div>
      <figure className="mt-3" data-spark-pointer="">
        <figcaption className="text-xs font-medium text-spark-amber">Hostel B · {period} consumption (kWh)</figcaption>
        <ul aria-live="polite" className="mt-2 grid grid-cols-4 gap-2">
          {readings.map(([label, value]) => (
            <li key={label} className="grid gap-1 text-center text-xs tabular-nums">
              <span className="font-semibold">{number.format(value)}</span>
              <span aria-hidden="true" className="flex h-8 items-end rounded bg-white/5 sm:h-12">
                <span className="block w-full origin-bottom rounded bg-spark-amber/85 motion-safe:transition-all" style={{ height: `${value / maximum * 100}%` }} />
              </span>
              <span className="text-white/75">{label}</span>
            </li>
          ))}
        </ul>
      </figure>
    </>
  );
}

function WaterThreshold() {
  const [limit, setLimit] = useState('800');
  const litresUsed = 850;
  const limitValue = Number(limit);
  const validLimit = Number.isFinite(limitValue) && limitValue > 0;
  const excess = litresUsed - limitValue;

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="font-semibold tabular-nums">850 L <span className="text-xs font-normal text-white/75">used today</span></p>
        <label className="flex items-center gap-2 text-xs text-white/90">
          Daily limit (L)
          <input
            type="number"
            min="1"
            step="any"
            value={limit}
            onChange={(event) => setLimit(event.target.value)}
            className="w-20 rounded-lg border border-white/20 bg-black/40 px-2 py-1.5 text-sm text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-spark-mint"
          />
        </label>
      </div>
      <p aria-live="polite" className="mt-2 flex items-center gap-2 text-sm">
        <Bell aria-hidden="true" className={`h-4 w-4 shrink-0 ${validLimit && excess > 0 ? 'text-spark-amber' : 'text-spark-mint'}`} />
        {!validLimit ? 'Enter a limit greater than 0 L.' : excess > 0 ? `Threshold exceeded by ${number.format(excess)} L.` : 'Usage is within the daily limit.'}
      </p>
    </>
  );
}

function SavingsReport() {
  const baseline = 12500;
  const current = 11750;
  const target = 10;
  const reduction = Math.round((baseline - current) / baseline * 100);

  return (
    <>
      <p className="text-sm"><strong className="text-spark-mint">{reduction}% less water</strong> against a {target}% reduction target</p>
      <progress
        aria-label="Progress toward the water savings target"
        className="mt-1 h-2 w-full accent-spark-mint"
        value={reduction}
        max={target}
      />
      <p className="mt-1 text-xs text-white/80">
        {number.format(current)} L this week · {number.format(baseline)} L baseline week
      </p>
      <a href="#home" className="mt-3 inline-flex rounded-full border border-spark-mint/30 px-3 py-1.5 text-sm font-medium text-spark-mint hover:bg-white/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-spark-mint">
        Back to campus ↑
      </a>
    </>
  );
}

const SCENE_CONTENT = {
  facilities: {
    location: 'Hostel B lobby', title: 'From building to meter', icon: Building2,
    description: 'Organise electricity and water meters by building, floor and unit so each reading has a location.',
    side: 'left', introX: -40, introY: 10, outroX: 0, outroY: -24,
    detail: (
      <p className="text-sm font-medium text-spark-mint">
        <span className="sr-only">Example meter location. </span>Hostel B → Floor 2 → Unit 204 → Electricity meter
      </p>
    ),
  },
  roles: {
    location: 'Reception desk', title: 'Preview your role', icon: ShieldCheck,
    description: 'Select a role to see what it can do in the monitoring platform.',
    side: 'right', introX: 32, introY: 0, outroX: 24, outroY: -10, demo: true,
    detail: <RolePreview />,
  },
  readings: {
    location: 'Hostel B corridor', title: 'Record meter readings', icon: ClipboardList,
    description: 'Enter readings manually, upload a CSV, or generate sample readings with a simulator.',
    side: 'left', introX: 0, introY: 34, outroX: -38, outroY: 0, demo: true,
    detail: <p className="text-sm"><strong className="text-spark-amber">124 kWh used</strong> <span className="text-white/80">· Hostel B · Wednesday</span></p>,
  },
  'live-monitoring': {
    location: 'Electrical room', title: 'Compare electricity use', icon: BarChart3,
    description: 'Switch between daily, weekly and monthly views to see when Hostel B uses the most energy.',
    side: 'right', introX: 34, introY: 18, outroX: 16, outroY: -30, demo: true,
    detail: <ElectricityChart />,
  },
  alerts: {
    location: 'Water management room', title: 'Flag high water use', icon: Droplets,
    description: 'Change the threshold to see when a sample meter would trigger an alert.',
    side: 'left', introX: -20, introY: 24, outroX: -32, outroY: 5, demo: true,
    detail: <WaterThreshold />,
  },
  savings: {
    location: 'Hostel B savings report', title: 'Track the savings goal', icon: BarChart3,
    description: 'Compare this week’s use with a baseline week to see how close the hostel is to its target.',
    side: 'left', introX: 0, introY: 30, outroX: 0, outroY: 0, demo: true,
    detail: <SavingsReport />,
  },
};

const WalkthroughScenes = forwardRef(function WalkthroughScenes(_, ref) {
  return (
    <div ref={ref} className="pointer-events-none fixed inset-x-0 bottom-20 z-20 px-4 text-white md:bottom-8 md:pl-28 md:pr-8">
      {LATER_SCENES.map(({ id }) => {
        const { location, title, icon: Icon, description, side, introX, introY, outroX, outroY, demo, detail } = SCENE_CONTENT[id];
        return (
          <div key={id} hidden>
            <section
              aria-labelledby={`walkthrough-${id}-title`}
              className={`walkthrough-scene pointer-events-auto max-h-[calc(100dvh-10rem)] w-full max-w-sm overflow-x-hidden overflow-y-auto rounded-2xl border border-spark-mint/20 bg-[#101d18]/95 p-4 shadow-2xl backdrop-blur-md sm:p-5 md:max-h-[calc(100dvh-8rem)] ${side === 'right' ? 'md:ml-auto' : ''}`}
              style={{ '--intro-x': `${introX}px`, '--intro-y': `${introY}px`, '--outro-x': `${outroX}px`, '--outro-y': `${outroY}px` }}
            >
              <div className="walkthrough-caption flex items-center justify-between gap-2 text-xs font-semibold text-spark-mint">
                <span className="flex items-center gap-2"><Icon aria-hidden="true" className="h-4 w-4 shrink-0" />{location}</span>
                {demo && <span className="shrink-0 text-white/75">Demo</span>}
              </div>
              <h2 id={`walkthrough-${id}-title`} className="walkthrough-title mt-2 text-xl font-semibold tracking-tight sm:text-2xl">{title}</h2>
              <p className="walkthrough-description mt-1 text-sm leading-snug text-white/85">{description}</p>
              <div className="walkthrough-detail mt-3 border-t border-white/15 pt-3">{detail}</div>
            </section>
          </div>
        );
      })}
    </div>
  );
});

export default WalkthroughScenes;
