'use client';

import { forwardRef, useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { TriangleAlert, SlidersHorizontal, ArrowRight, CalendarDays, Target, Bell, Building2, BarChart3, ClipboardList, Droplets, Expand, ShieldCheck, X } from 'lucide-react';
import ElectricityDetailsModal from '@/components/ElectricityDetailsModal';
import HostelMeterDetails from '@/components/HostelMeterDetails';
import CometSurface from '@/components/CometSurface';
import { LATER_SCENES } from '@/lib/walkthrough';

const optionClass = 'rounded-full border border-white/15 px-3 py-1.5 text-xs font-medium text-white hover:bg-white/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[color:rgb(var(--comet-accent))] walkthrough-option';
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
      <a href="/login" className={optionClass + ' mt-3 inline-flex'}>
        Sign in <span aria-hidden="true" className="ml-1">→</span>
      </a>
    </>
  );
}

function ElectricityChart({ period, setPeriod, expanded = false }) {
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
        <figcaption className="text-xs font-medium walkthrough-accent">Hostel B · {period} consumption (kWh)</figcaption>
        <ul aria-live="polite" className={`mt-2 grid grid-cols-4 ${expanded ? 'gap-3 sm:gap-5' : 'gap-2'}`}>
          {readings.map(([label, value]) => (
            <li key={label} className="grid gap-1 text-center font-mono text-xs tabular-nums">
              <span className="font-semibold">{number.format(value)}</span>
              <span aria-hidden="true" className={`flex items-end rounded bg-white/5 ${expanded ? 'h-28 sm:h-36' : 'h-8 sm:h-12'}`}>
                <span className="block w-full origin-bottom rounded walkthrough-bar motion-safe:transition-all" style={{ height: `${value / maximum * 100}%` }} />
              </span>
              <span className="text-white/75">{label}</span>
            </li>
          ))}
        </ul>
      </figure>
    </>
  );
}

const litresUsed = 850;

function WaterThreshold({ limit, setLimit }) {
  const limitValue = Number(limit);
  const validLimit = Number.isFinite(limitValue) && limitValue > 0;
  const excess = litresUsed - limitValue;

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="font-mono font-semibold tabular-nums">850 L <span className="font-sans text-xs font-normal text-white/75">used today</span></p>
        <label className="flex items-center gap-2 text-xs text-white/90">
          Daily limit (L)
          <input
            type="number"
            min="1"
            step="any"
            value={limit}
            onChange={(event) => setLimit(event.target.value)}
            className="w-20 rounded-lg border border-white/20 bg-black/40 px-2 py-1.5 text-sm text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-[color:rgb(var(--comet-accent))]"
          />
        </label>
      </div>
      <p aria-live="polite" className="mt-2 flex items-center gap-2 text-sm">
        <Bell aria-hidden="true" className={`h-4 w-4 shrink-0 ${validLimit && excess > 0 ? 'walkthrough-accent' : 'text-white/80'}`} />
        {!validLimit ? 'Enter a limit greater than 0 L.' : excess > 0 ? `Threshold exceeded by ${number.format(excess)} L.` : 'Usage is within the daily limit.'}
      </p>
    </>
  );
}

function WaterAlertDashboard({ limit, setLimit, onClose }) {
  const limitValue = Number(limit);
  const validLimit = Number.isFinite(limitValue) && limitValue > 0;
  const excess = validLimit ? Math.max(0, litresUsed - limitValue) : 0;
  const scale = Math.max(litresUsed, validLimit ? limitValue : 0);
  const usedPercent = litresUsed / scale * 100;
  const limitPercent = validLimit ? limitValue / scale * 100 : 0;
  const status = !validLimit ? 'Enter a limit greater than 0 L.'
    : excess > 0 ? `Threshold exceeded by ${number.format(excess)} L.`
    : 'Usage is within the daily limit.';
  const panel = 'water-alert-panel rounded-2xl border border-white/80 bg-sky-50/85 p-4 text-[#102e48] shadow-lg sm:p-5';

  return (
    <div className="relative isolate flex min-h-full flex-col justify-between gap-4 overflow-hidden bg-gradient-to-b from-[#0b3458] via-[#94cbe9] to-[#d8effa] p-4 sm:p-7 lg:p-9">
      <style>{`
        @keyframes water-alert-enter {
          from { opacity: 0; translate: 0 14px; }
          to { opacity: 1; translate: 0 0; }
        }
        @keyframes water-alert-fill {
          from { transform: scaleX(0); }
          to { transform: scaleX(1); }
        }
        @keyframes water-alert-ring {
          from { stroke-dasharray: 0 100; }
        }
        @media (prefers-reduced-motion: no-preference) {
          .water-alert-dialog[open] .water-alert-panel {
            animation: water-alert-enter 380ms ease-out var(--water-delay, 0ms) both;
          }
          .water-alert-dialog[open] .water-alert-fill {
            animation: water-alert-fill 640ms ease-out 210ms both;
            transition: width 280ms ease;
          }
          .water-alert-dialog[open] .water-alert-ring {
            animation: water-alert-ring 640ms ease-out 130ms;
            transition: stroke-dasharray 280ms ease;
          }
          .water-alert-dialog[open] .water-alert-marker { transition: left 280ms ease; }
        }
      `}</style>
      <div aria-hidden="true" className="pointer-events-none absolute -right-[12%] -top-28 -z-10 h-48 w-[75%] rotate-12 rounded-[48%] border-b border-sky-200/50 bg-sky-300/35 shadow-[0_16px_0_#7dd3fc55,0_32px_0_#7dd3fc35]" />
      <header className="flex items-start justify-between gap-4 text-white">
        <div>
          <p className="text-sm font-medium text-sky-100">Hostel B · Sample data</p>
          <h2 id="resource-details-title" className="mt-1 text-3xl font-bold tracking-tight sm:text-4xl lg:text-5xl">Flag high water use</h2>
          <p className="mt-2 max-w-2xl text-sm text-sky-50 sm:text-base">{SCENE_CONTENT.alerts.description}</p>
        </div>
        <button type="button" aria-label="Close water alert details" onClick={onClose}
          className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-white/70 bg-sky-100 text-sky-950 shadow hover:bg-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white">
          <X size={21} aria-hidden="true" />
        </button>
      </header>

      <dl className="grid grid-cols-2 gap-3 lg:grid-cols-[1fr_1fr_.8fr]">
        {[
          ['Used today', number.format(litresUsed) + ' L', Droplets],
          ['Daily limit', validLimit ? number.format(limitValue) + ' L' : '—', CalendarDays],
        ].map(([label, value, Icon], index) => (
          <div key={label} className={panel + ' flex min-w-0 flex-wrap items-center gap-3 break-words'} style={{ '--water-delay': index * 60 + 'ms' }}>
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-sky-200"><Icon aria-hidden="true" size={24} /></span>
            <div className="min-w-0 border-l border-sky-800/25 pl-3"><dt className="text-sm font-medium">{label}</dt><dd className="mt-1 text-xl font-bold tabular-nums sm:text-3xl">{value}</dd></div>
          </div>
        ))}
        <div className={panel + ' col-span-2 flex items-center justify-center lg:col-span-1'} style={{ '--water-delay': '120ms' }}>
          <div className="relative flex h-24 w-24 flex-col items-center justify-center">
            <svg viewBox="0 0 44 44" aria-hidden="true" className="absolute inset-0 h-full w-full -rotate-90">
              <circle cx="22" cy="22" r="18" fill="none" stroke="#afd8ec" strokeWidth="4" />
              <circle className="water-alert-ring" cx="22" cy="22" r="18" fill="none" stroke="#126aa3" strokeWidth="4" pathLength="100"
                strokeDasharray={(validLimit ? Math.min(100, litresUsed / limitValue * 100) : 0) + ' 100'} />
            </svg>
            <dt className="order-last text-xs">over limit</dt>
            <dd className="max-w-[4rem] break-words text-center text-base font-bold leading-tight">{validLimit ? number.format(excess) + ' L' : '—'}</dd>
          </div>
        </div>
      </dl>

      <div role="status" className="water-alert-panel flex flex-wrap items-center gap-3 rounded-2xl border border-sky-200/40 bg-gradient-to-r from-[#103d64] to-[#0d2d50] px-5 py-4 text-white shadow-lg"
        style={{ '--water-delay': '175ms' }}>
        <TriangleAlert aria-hidden="true" size={24} className="shrink-0 text-sky-200" />
        <p className="min-w-0 flex-1 break-words border-l border-white/40 pl-3 text-base font-semibold sm:text-xl">{status}</p>
        <span className={'rounded-full px-3 py-1 text-sm font-semibold ' + (excess > 0 ? 'bg-rose-100 text-rose-900' : 'bg-sky-100 text-sky-950')}>
          {validLimit ? (excess > 0 ? 'Alert' : 'Within limit') : 'Invalid limit'}
        </span>
      </div>

      <figure className={panel} style={{ '--water-delay': '220ms' }}>
        <figcaption className="mb-3 flex flex-wrap justify-between gap-2 text-sm sm:text-base">
          <span><strong>{number.format(litresUsed)} L</strong> used today</span>
          {validLimit && <span><strong>{number.format(limitValue)} L</strong> daily limit</span>}
        </figcaption>
        <div aria-hidden="true" className="relative mx-1 h-4 rounded-full bg-[#bedbed]">
          <div className="water-alert-fill h-full origin-left rounded-full bg-gradient-to-r from-sky-500 via-sky-600 to-blue-800" style={{ width: usedPercent + '%' }} />
          {validLimit && <span className="water-alert-marker absolute -inset-y-1 border-l-2 border-dashed border-[#102e48]" style={{ left: limitPercent + '%' }} />}
        </div>
      </figure>

      <label className={panel + ' flex flex-wrap items-center gap-3'} style={{ '--water-delay': '260ms' }}>
        <SlidersHorizontal aria-hidden="true" size={23} />
        <span className="flex-1 font-semibold">Set daily limit (L)</span>
        <input type="number" min="1" step="any" value={limit} aria-invalid={!validLimit}
          onChange={(event) => setLimit(event.target.value)}
          className="w-32 rounded-xl border border-sky-800/35 bg-sky-50 px-3 py-2 font-bold tabular-nums hover:border-sky-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-sky-700" />
      </label>
    </div>
  );
}

const baseline = 12500;
const current = 11750;
const target = 10;
const reduction = Math.round((baseline - current) / baseline * 100);
const goalProgress = Math.min(100, reduction / target * 100);

function SavingsReport() {

  return (
    <>
      <p className="text-sm"><strong className="walkthrough-accent">{reduction}% less water</strong> against a {target}% reduction target</p>
      <progress
        aria-label="Progress toward the water savings target"
        className="mt-1 h-2 w-full walkthrough-progress"
        value={reduction}
        max={target}
      />
      <p className="mt-1 text-xs text-white/80">
        {number.format(current)} L this week · {number.format(baseline)} L baseline week
      </p>
      <a href="#home" className="mt-3 inline-flex rounded-full border border-[rgb(var(--comet-accent)/0.3)] px-3 py-1.5 text-sm font-medium walkthrough-accent hover:bg-white/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[color:rgb(var(--comet-accent))]">
        Back to campus ↑
      </a>
    </>
  );
}

function SavingsDashboard({ onClose, onNavigate }) {
  const card = 'savings-panel rounded-2xl border border-white/80 bg-sky-50/85 p-5 shadow-lg text-sky-950';
  return (
    <div className="relative isolate flex min-h-[86dvh] flex-col justify-between gap-5 overflow-hidden bg-gradient-to-b from-[#0d3a60] via-[#9ed1e8] to-[#d5effa] p-5 sm:p-8 lg:p-10">
      <style>{`
        @keyframes savings-enter {
          from { opacity: 0; transform: translateY(14px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes savings-fill {
          from { transform: scaleX(0); }
          to { transform: scaleX(1); }
        }
        @keyframes savings-ring {
          from { stroke-dasharray: 0 100; }
        }
        @media (prefers-reduced-motion: no-preference) {
          .savings-dialog[open] .savings-panel {
            animation: savings-enter 380ms ease-out var(--savings-delay, 0ms) both;
          }
          .savings-dialog[open] .savings-fill { animation: savings-fill 680ms ease-out 280ms both; }
          .savings-dialog[open] .savings-ring { animation: savings-ring 680ms ease-out 160ms both; }
        }
      `}</style>
      <div aria-hidden="true" className="pointer-events-none absolute -right-[10%] -top-28 -z-10 h-52 w-[73%] rotate-12 rounded-[48%] border-b border-sky-200/40 bg-sky-300/30 shadow-[0_16px_0_#7dd3fc55,0_32px_0_#7dd3fc35]" />
      <div aria-hidden="true" className="pointer-events-none absolute -bottom-32 -left-[8%] -z-10 h-52 w-[118%] -rotate-3 rounded-[45%] bg-sky-600/25 shadow-[0_-18px_0_#38bdf830]" />
      <header className="flex items-start justify-between gap-3 text-white">
        <div className="flex items-center gap-4">
          <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-sky-100 text-[#103d62] shadow-lg sm:h-16 sm:w-16"><Droplets size={28} aria-hidden="true" /></span>
          <div className="border-l border-sky-100/60 pl-4">
            <p className="text-sm font-medium text-sky-100">Hostel B · Sample data</p>
            <h2 id="resource-details-title" className="mt-1 font-serif text-3xl font-bold sm:text-4xl lg:text-5xl">Track the savings goal</h2>
            <p className="mt-2 max-w-2xl text-sm text-sky-50 sm:text-base">{SCENE_CONTENT.savings.description}</p>
          </div>
        </div>
        <button type="button" aria-label="Close savings details" onClick={onClose}
          className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-white/40 bg-[#102e4a] text-white hover:bg-sky-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white">
          <X size={21} aria-hidden="true" />
        </button>
      </header>

      <dl className="grid gap-3 md:grid-cols-3">
        {[
          ['This week', number.format(current) + ' L', BarChart3],
          ['Baseline week', number.format(baseline) + ' L', CalendarDays],
        ].map(([label, value, Icon], index) => (
          <div key={label} className={card + ' flex items-center gap-4'} style={{ '--savings-delay': index * 65 + 'ms' }}>
            <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-sky-200/80"><Icon size={25} aria-hidden="true" /></span>
            <div className="border-l border-sky-900/25 pl-4"><dt className="text-sm font-semibold">{label}</dt><dd className="mt-1 font-serif text-2xl font-bold sm:text-3xl">{value}</dd></div>
          </div>
        ))}
        <div className={card + ' flex items-center gap-4'} style={{ '--savings-delay': '130ms' }}>
          <dt className="order-last border-l border-sky-900/25 pl-4 font-semibold">of target</dt>
          <dd className="relative grid h-[4.5rem] w-[4.5rem] place-items-center font-serif text-xl font-bold">
            <svg viewBox="0 0 44 44" aria-hidden="true" className="absolute inset-0 h-full w-full -rotate-90">
              <circle cx="22" cy="22" r="18" fill="none" stroke="#acd5e9" strokeWidth="5" />
              <circle className="savings-ring" cx="22" cy="22" r="18" fill="none" stroke="#116b9c" strokeWidth="5" pathLength="100" strokeDasharray={goalProgress + ' 100'} />
            </svg>
            {goalProgress}%
          </dd>
        </div>
      </dl>

      <section className={card} style={{ '--savings-delay': '195ms' }}>
        <h3 className="flex items-center gap-3 font-serif text-xl font-bold sm:text-2xl"><Target aria-hidden="true" className="shrink-0" size={25} />{reduction}% less water against a {target}% reduction target</h3>
        <div role="progressbar" aria-label="Water savings target progress" aria-valuenow={goalProgress} aria-valuemin={0} aria-valuemax={100}
          className="mt-4 h-4 overflow-hidden rounded-full bg-[#aecfe0]">
          <div className="savings-fill h-full origin-left rounded-full bg-gradient-to-r from-sky-600 to-teal-500" style={{ width: goalProgress + '%' }} />
        </div>
        <p className="mt-3 text-sm">{number.format(current)} L this week · {number.format(baseline)} L baseline week</p>
      </section>

      <a href="#home" onClick={onNavigate} className="group mx-auto inline-flex items-center gap-3 rounded-full bg-[#103a61] px-7 py-3 font-semibold text-white shadow-lg hover:bg-sky-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sky-900">
        Back to campus <ArrowRight size={19} aria-hidden="true" className="motion-safe:transition-transform motion-safe:group-hover:translate-x-1" />
      </a>
    </div>
  );
}

const SCENE_CONTENT = {
  facilities: {
    tint: { top: '38 38 24', base: '16 22 19', accent: '246 220 154', opacity: 0.6 }, heading: 'font-serif font-medium',
    location: 'Hostel B lobby', title: 'From building to meter', icon: Building2,
    description: 'Organise electricity and water meters by building, floor and unit so each reading has a location.',
    side: 'left', introX: -40, introY: 10, outroX: 0, outroY: -24,
    detail: (
      <p className="walkthrough-accent text-sm font-medium">
        <span className="sr-only">Example meter location. </span>Hostel B → Floor 2 → Unit 204 → Electricity meter
      </p>
    ),
  },
  roles: {
    tint: { top: '77 53 33', base: '38 25 17', accent: '248 223 184', opacity: 0.6 }, heading: 'font-semibold',
    location: 'Reception desk', title: 'Preview your role', icon: ShieldCheck,
    description: 'Select a role to see what it can do in the monitoring platform.',
    side: 'right', introX: 32, introY: 0, outroX: 24, outroY: -10,
    detail: <RolePreview />,
  },
  readings: {
    tint: { top: '74 52 35', base: '36 24 17', accent: '247 220 184', opacity: 0.6 }, heading: 'font-semibold',
    location: 'Hostel B corridor', title: 'Record meter readings', icon: ClipboardList,
    description: 'Enter readings manually, upload a CSV, or generate sample readings with a simulator.',
    side: 'left', introX: 0, introY: 34, outroX: -38, outroY: 0,
    detail: <p className="text-sm"><strong className="walkthrough-accent">124 kWh used</strong> <span className="text-white/80">· Hostel B · Wednesday</span></p>,
  },
  'live-monitoring': {
    tint: { top: '48 54 60', base: '22 26 30', accent: '219 229 235', opacity: 0.6 }, heading: 'font-semibold',
    location: 'Electrical room', title: 'Compare electricity use', icon: BarChart3,
    description: 'Switch between daily, weekly and monthly views to see when Hostel B uses the most energy.',
    side: 'right', introX: 34, introY: 18, outroX: 16, outroY: -30,
  },
  alerts: {
    tint: { top: '35 56 73', base: '17 30 45', accent: '190 219 240', opacity: 0.6 }, heading: 'font-semibold',
    location: 'Water management room', title: 'Flag high water use', icon: Droplets,
    description: 'Change the threshold to see when a sample meter would trigger an alert.',
    side: 'left', introX: -20, introY: 24, outroX: -32, outroY: 5,
  },
  savings: {
    tint: { top: '35 56 73', base: '17 30 45', accent: '190 219 240', opacity: 0.6 }, heading: 'font-serif font-medium',
    location: 'Hostel B savings report', title: 'Track the savings goal', icon: BarChart3,
    description: 'Compare this week’s use with a baseline week to see how close the hostel is to its target.',
    side: 'left', introX: 0, introY: 30, outroX: 0, outroY: 0,
    detail: <SavingsReport />,
  },
};

const WalkthroughScenes = forwardRef(function WalkthroughScenes(_, ref) {
  const [period, setPeriod] = useState('Daily');
  const [waterLimit, setWaterLimit] = useState('800');
  const [resourceScene, setResourceScene] = useState('alerts');
  const resourceDialogRef = useRef(null);
  const resourceOpenerRef = useRef(null);
  const dialogRef = useRef(null);
  const hostelDialogRef = useRef(null);
  const electricityOpenerRef = useRef(null);
  const hostelOpenerRef = useRef(null);
  const previousOverflow = useRef(null);

  function restoreScroll() {
    if (previousOverflow.current === null) return;
    document.documentElement.style.overflowY = previousOverflow.current;
    previousOverflow.current = null;
  }

  useEffect(() => restoreScroll, []);

  function openDetails(dialog) {
    if (dialog.open) return;
    dialog.showModal();
    const root = document.documentElement;
    previousOverflow.current = root.style.overflowY;
    root.style.overflowY = 'hidden';
  }

  function handleDetailsClose(openerRef) {
    restoreScroll();
    openerRef.current?.focus({ preventScroll: true });
  }

  return (
    <>
      <div ref={ref} className="pointer-events-none absolute inset-x-0 bottom-20 z-20 px-4 text-white md:bottom-8 md:pl-28 md:pr-8">
        {LATER_SCENES.map(({ id }) => {
          const { location, title, icon: Icon, description, side, introX, introY, outroX, outroY, detail, tint, heading } = SCENE_CONTENT[id];
          const isElectricity = id === 'live-monitoring';
          const isFacilities = id === 'facilities';
          const isResource = id === 'alerts' || id === 'savings';
          const canExpand = isElectricity || isFacilities || isResource;
          const detailsRef = isResource ? resourceDialogRef : isFacilities ? hostelDialogRef : dialogRef;
          const openerRef = isFacilities ? hostelOpenerRef : electricityOpenerRef;
          function showDetails() {
            if (isResource) {
              flushSync(() => setResourceScene(id));
              resourceOpenerRef.current = document.getElementById('walkthrough-' + id + '-opener');
            }
            openDetails(detailsRef.current);
          }
          const receptionPlacement = id === 'roles' ? ' lg:relative lg:left-2 lg:skew-x-[-6deg] lg:skew-y-[3deg]' : '';
          return (
            <div key={id} hidden>
              <CometSurface
                className={`walkthrough-scene pointer-events-auto w-full max-w-sm ${side === 'right' ? 'md:ml-auto' : ''}${receptionPlacement}`}
                surfaceClassName="walkthrough-glass rounded-2xl border shadow-2xl backdrop-blur-md sm:rounded-3xl"
                style={{
                  '--intro-x': `${introX}px`, '--intro-y': `${introY}px`,
                  '--outro-x': `${outroX}px`, '--outro-y': `${outroY}px`,
                  '--glass-top': tint.top, '--glass-base': tint.base,
                  '--comet-accent': tint.accent, '--glass-opacity': tint.opacity,
                }}
              >
                <section
                  aria-labelledby={`walkthrough-${id}-title`}
                  onClick={canExpand ? (event) => {
                    if (event.target.closest('button, a, input, label') || window.getSelection()?.toString()) return;
                    showDetails();
                  } : undefined}
                  className={`max-h-[calc(100dvh-10rem)] overflow-y-auto rounded-[inherit] p-4 sm:p-5 md:max-h-[calc(100dvh-8rem)] ${canExpand ? 'cursor-pointer' : ''}`}
                >
                  <div className="walkthrough-caption walkthrough-accent flex items-center justify-between gap-2 text-xs font-semibold tracking-wide">
                    <span className="flex items-center gap-2">
                      <span className="walkthrough-icon grid h-7 w-7 shrink-0 place-items-center rounded-lg"><Icon aria-hidden="true" className="h-4 w-4" /></span>
                      {location}
                    </span>
                  </div>
                  <h2 id={`walkthrough-${id}-title`} className={`walkthrough-title mt-2.5 text-xl leading-tight tracking-tight sm:text-[1.65rem] ${heading}`}>{title}</h2>
                  <p className="walkthrough-description mt-1.5 text-sm leading-relaxed text-white/90">{description}</p>
                  <div className="walkthrough-detail walkthrough-data mt-3 rounded-xl border p-3">
                    {isElectricity ? <ElectricityChart period={period} setPeriod={setPeriod} /> : id === 'alerts' ? <WaterThreshold limit={waterLimit} setLimit={setWaterLimit} /> : detail}
                  </div>
                    {canExpand && (
                      <button
                        ref={isResource ? undefined : openerRef}
                        id={'walkthrough-' + id + '-opener'}
                        type="button"
                        aria-haspopup="dialog"
                        aria-controls={isResource ? "resource-details" : isFacilities ? "hostel-meter-details" : undefined}
                        className={optionClass + ' walkthrough-detail mt-3 inline-flex items-center gap-1.5'}
                        onClick={showDetails}
                      >
                        <Expand aria-hidden="true" className="h-3.5 w-3.5" />
                        {isFacilities ? 'View meter details' : 'View details'}
                      </button>
                    )}
                </section>
              </CometSurface>
            </div>
          );
        })}
      </div>
      <dialog
        ref={resourceDialogRef}
        id="resource-details"
        aria-labelledby="resource-details-title"
        onClose={() => handleDetailsClose(resourceOpenerRef)}
        onClick={(event) => {
          if (event.target === event.currentTarget) resourceDialogRef.current.close();
        }}
        style={{ '--comet-accent': '190 219 240' }}
        className={'fixed inset-0 m-auto overflow-auto overscroll-contain rounded-3xl border border-sky-200/60 bg-slate-950 text-white shadow-2xl backdrop:bg-black/65 ' +
          'h-[86dvh] w-[88vw] max-w-none ' + (resourceScene === 'savings' ? 'savings-dialog' : 'water-alert-dialog')}
      >
        {resourceScene === 'savings' ? (
          <SavingsDashboard
            onClose={() => resourceDialogRef.current.close()}
            onNavigate={(event) => {
              event.preventDefault();
              resourceDialogRef.current.close();
              requestAnimationFrame(() => { window.location.hash = 'home'; window.scrollTo(0, 0); });
            }}
          />
        ) : (
          <WaterAlertDashboard limit={waterLimit} setLimit={setWaterLimit} onClose={() => resourceDialogRef.current.close()} />
        )}
      </dialog>
      <HostelMeterDetails dialogRef={hostelDialogRef} onClose={() => handleDetailsClose(hostelOpenerRef)} />
      <ElectricityDetailsModal
        energyPeriods={ENERGY_PERIODS}
        dialogRef={dialogRef}
        onClose={() => handleDetailsClose(electricityOpenerRef)}
        period={period}
        setPeriod={setPeriod}
      />
    </>
  );
});

export default WalkthroughScenes;
