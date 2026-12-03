'use client';

import { forwardRef, useEffect, useRef, useState } from 'react';
import { Bell, Building2, BarChart3, CalendarDays, ClipboardList, Droplets, Expand, List, ShieldCheck, TrendingUp, X, Zap } from 'lucide-react';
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

function ElectricityDetails({ dialogRef, onClose, period, setPeriod }) {
  const readings = ENERGY_PERIODS[period];
  const total = readings.reduce((sum, [, value]) => sum + value, 0);
  const { accent, base } = SCENE_CONTENT['live-monitoring'].tint;
  const [peakLabel, peakValue] = readings.reduce((peak, reading) =>
    reading[1] > peak[1] ? reading : peak
  );

  function closeDetails() {
    dialogRef.current.close();
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="electricity-details-title"
      aria-describedby="electricity-details-source"
      onClose={onClose}
      onClick={(event) => {
        if (event.target === event.currentTarget) closeDetails();
      }}
      style={{ '--comet-accent': accent, '--glass-base': base }}
      className="electricity-dialog fixed inset-0 m-auto h-[85dvh] max-h-none w-11/12 max-w-none overflow-auto overscroll-contain rounded-3xl border border-blue-200/40 bg-slate-950/95 text-white shadow-[0_30px_100px_rgba(0,0,0,0.7)] backdrop-blur-2xl backdrop:bg-black/70 md:h-[70dvh] md:w-[70vw]"
    >
      <div className="relative min-h-full overflow-hidden bg-gradient-to-br from-slate-800/95 via-slate-900/95 to-[#07111f] p-4 sm:p-6 lg:p-8">
        <Zap aria-hidden="true" className="pointer-events-none absolute right-24 top-5 h-48 w-48 rotate-12 text-sky-300/[0.07] sm:right-32 sm:top-4 sm:h-64 sm:w-64" />
        <header className="relative z-10 flex items-start justify-between gap-3">
          <div className="flex items-center gap-3 sm:gap-4">
            <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl border border-amber-200/35 bg-amber-300/10 text-amber-300 shadow-[0_0_28px_rgba(250,204,21,0.13)] sm:h-16 sm:w-16">
              <Zap aria-hidden="true" className="h-7 w-7 sm:h-9 sm:w-9" />
            </span>
            <span aria-hidden="true" className="hidden h-12 w-px bg-amber-200/70 sm:block" />
            <div>
              <p className="text-xs font-medium tracking-wide text-slate-300">Hostel B · Electrical room</p>
              <h2 id="electricity-details-title" className="mt-1 text-xl font-semibold tracking-tight sm:text-3xl">Electricity usage</h2>
              <p id="electricity-details-source" className="mt-1 text-sm text-slate-300">Sample meter readings in kWh</p>
            </div>
          </div>
          <button
            type="button"
            autoFocus
            aria-label="Close electricity details"
            onClick={closeDetails}
            className="relative z-10 rounded-full border border-blue-200/30 bg-slate-950/60 p-2.5 text-slate-100 shadow-lg hover:bg-blue-100/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
          >
            <X aria-hidden="true" className="h-5 w-5" />
          </button>
        </header>

        <dl aria-live="polite" className="relative z-10 mt-5 grid gap-2 sm:grid-cols-3 sm:gap-3">
          <div className="electricity-stat electricity-stat-total"><BarChart3 aria-hidden="true" className="h-5 w-5 text-emerald-300" /><div><dt>Total shown</dt><dd>{number.format(total)} kWh</dd></div></div>
          <div className="electricity-stat electricity-stat-average"><CalendarDays aria-hidden="true" className="h-5 w-5 text-sky-300" /><div><dt>Average per reading</dt><dd>{number.format(total / readings.length)} kWh</dd></div></div>
          <div className="electricity-stat electricity-stat-peak"><TrendingUp aria-hidden="true" className="h-5 w-5 text-amber-300" /><div><dt>Peak reading · {peakLabel}</dt><dd>{number.format(peakValue)} kWh</dd></div></div>
        </dl>

        <div className="relative z-10 mt-4 grid items-start gap-4 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
          <div className="electricity-panel rounded-2xl border p-3 sm:p-4">
            <ElectricityChart period={period} setPeriod={setPeriod} expanded />
          </div>
          <div className="electricity-panel rounded-2xl border p-3 sm:p-4">
            <div className="mb-2 flex items-center gap-2 text-sm font-semibold"><List aria-hidden="true" className="h-4 w-4 text-cyan-300" />Reading breakdown</div>
            <table className="w-full text-left text-sm">
              <caption className="sr-only">Reading breakdown</caption>
              <thead className="text-slate-300">
                <tr>
                  <th scope="col" className="pb-2 font-medium">Period</th>
                  <th scope="col" className="pb-2 text-right font-medium">Usage (kWh)</th>
                </tr>
              </thead>
              <tbody className="tabular-nums">
                {readings.map(([label, value]) => (
                  <tr key={label} className="border-t border-white/10">
                    <th scope="row" className="py-2 font-normal">{label}</th>
                    <td className="py-2 text-right">{number.format(value)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </dialog>
  );
}

function WaterThreshold({ limit, setLimit }) {
  const litresUsed = 850;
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

function SavingsReport({ onNavigate }) {
  const baseline = 12500;
  const current = 11750;
  const target = 10;
  const reduction = Math.round((baseline - current) / baseline * 100);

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
      <a href="#home" onClick={onNavigate} className="mt-3 inline-flex rounded-full border border-[rgb(var(--comet-accent)/0.3)] px-3 py-1.5 text-sm font-medium walkthrough-accent hover:bg-white/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[color:rgb(var(--comet-accent))]">
        Back to campus ↑
      </a>
    </>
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
              setResourceScene(id);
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
        className="fixed inset-0 m-auto max-h-[85dvh] w-11/12 max-w-2xl overflow-auto overscroll-contain rounded-3xl border border-sky-200/35 bg-slate-950 text-white shadow-2xl backdrop:bg-black/65"
      >
        <div className="bg-gradient-to-br from-slate-800 to-slate-950 p-5 sm:p-8">
          <header className="flex items-start justify-between gap-4">
            <div>
              <p className="text-sm text-sky-200">Hostel B · Sample data</p>
              <h2 id="resource-details-title" className="mt-1 text-2xl font-semibold">{SCENE_CONTENT[resourceScene].title}</h2>
            </div>
            <button type="button" aria-label="Close details" onClick={() => resourceDialogRef.current.close()}
              className={optionClass}>
              <X aria-hidden="true" className="h-5 w-5" />
            </button>
          </header>
          <p className="mt-3 text-sm text-white/85">{SCENE_CONTENT[resourceScene].description}</p>
          <div className="mt-5 rounded-2xl border border-sky-200/20 bg-white/5 p-4">
            {resourceScene === 'alerts' ? (
              <WaterThreshold limit={waterLimit} setLimit={setWaterLimit} />
            ) : (
              <SavingsReport onNavigate={() => resourceDialogRef.current.close()} />
            )}
          </div>
        </div>
      </dialog>
      <HostelMeterDetails dialogRef={hostelDialogRef} onClose={() => handleDetailsClose(hostelOpenerRef)} />
      <ElectricityDetails
        dialogRef={dialogRef}
        onClose={() => handleDetailsClose(electricityOpenerRef)}
        period={period}
        setPeriod={setPeriod}
      />
    </>
  );
});

export default WalkthroughScenes;
