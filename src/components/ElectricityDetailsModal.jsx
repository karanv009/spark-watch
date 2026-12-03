'use client';

import { useState } from 'react';
import './electricity-details.css';
import {
  ArrowDown,
  ArrowUp,
  BarChart3,
  Calendar,
  ChevronDown,
  Leaf,
  Lightbulb,
  List,
  PieChart,
  TrendingUp,
  X,
  Zap,
} from 'lucide-react';

const number = new Intl.NumberFormat('en-IN');

const PERIOD_META = {
  Monthly: {
    timeframe: 'Monthly samples',
    compareLabel: 'vs last month',
    totalDelta: '8.2%',
    avgDelta: '5.6%',
    peakDelta: '12.1%',
    yTicks: [0, 1000, 2000, 3000, 4000],
    formatTick: (val) => (val === 0 ? '0' : `${val / 1000}k`),
    insights: {
      targetPct: 82,
      dropPct: '6.4%',
      dropSub: 'vs last month',
      co2: '12.5 kg',
    },
    breakdownByType: [
      { label: 'Main Building', pct: 52, color: '#45A3DB' },
      { label: 'Academic Block', pct: 33, color: '#15548F' },
      { label: 'Hostel', pct: 15, color: '#8BC2EA' },
    ],
  },
  Weekly: {
    timeframe: 'Weekly samples',
    compareLabel: 'vs prior 4 weeks',
    totalDelta: '3.4%',
    avgDelta: '2.1%',
    peakDelta: '4.8%',
    yTicks: [0, 250, 500, 750, 1000],
    formatTick: (val) => (val === 1000 ? '1k' : String(val)),
    insights: {
      targetPct: 86,
      dropPct: '4.2%',
      dropSub: 'vs prior 4 weeks',
      co2: '9.8 kg',
    },
    breakdownByType: [
      { label: 'Main Building', pct: 49, color: '#45A3DB' },
      { label: 'Academic Block', pct: 34, color: '#15548F' },
      { label: 'Hostel', pct: 17, color: '#8BC2EA' },
    ],
  },
  Daily: {
    timeframe: 'Daily samples',
    compareLabel: 'vs last week',
    totalDelta: '4.1%',
    avgDelta: '2.8%',
    peakDelta: '6.9%',
    yTicks: [0, 40, 80, 120, 160],
    formatTick: (val) => String(val),
    insights: {
      targetPct: 89,
      dropPct: '5.1%',
      dropSub: 'vs last week',
      co2: '3.4 kg',
    },
    breakdownByType: [
      { label: 'Main Building', pct: 46, color: '#45A3DB' },
      { label: 'Academic Block', pct: 32, color: '#15548F' },
      { label: 'Hostel', pct: 22, color: '#8BC2EA' },
    ],
  },
};

function buildSmoothPath(points) {
  if (points.length === 0) return '';
  if (points.length === 1) return `M ${points[0].x} ${points[0].y}`;

  let path = `M ${points[0].x} ${points[0].y}`;
  for (let i = 0; i < points.length - 1; i += 1) {
    const p0 = points[Math.max(i - 1, 0)];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[Math.min(i + 2, points.length - 1)];

    const cp1x = p1.x + (p2.x - p0.x) / 6;
    const cp1y = p1.y + (p2.y - p0.y) / 6;
    const cp2x = p2.x - (p3.x - p1.x) / 6;
    const cp2y = p2.y - (p3.y - p1.y) / 6;

    path += ` C ${cp1x.toFixed(2)} ${cp1y.toFixed(2)}, ${cp2x.toFixed(2)} ${cp2y.toFixed(2)}, ${p2.x.toFixed(2)} ${p2.y.toFixed(2)}`;
  }
  return path;
}

function CrystalBackdrop() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 1200 720"
      preserveAspectRatio="xMidYMid slice"
      className="pointer-events-none absolute inset-0 h-full w-full"
    >
      <defs>
        <linearGradient id="crystal-base" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#123A63" />
          <stop offset="35%" stopColor="#4F88B8" />
          <stop offset="72%" stopColor="#C8E1F4" />
          <stop offset="100%" stopColor="#EBF4FB" />
        </linearGradient>
        <linearGradient id="crystal-wave-1" x1="0%" y1="0%" x2="80%" y2="90%">
          <stop offset="0%" stopColor="#0D2C4D" stopOpacity="0.95" />
          <stop offset="55%" stopColor="#1E5384" stopOpacity="0.65" />
          <stop offset="100%" stopColor="#94C2E6" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="crystal-wave-2" x1="0%" y1="15%" x2="100%" y2="85%">
          <stop offset="0%" stopColor="#1A4B7A" stopOpacity="0.82" />
          <stop offset="50%" stopColor="#5B95C4" stopOpacity="0.45" />
          <stop offset="100%" stopColor="#E4F1FA" stopOpacity="0.1" />
        </linearGradient>
        <linearGradient id="crystal-wave-3" x1="20%" y1="0%" x2="90%" y2="100%">
          <stop offset="0%" stopColor="#8CC0E6" stopOpacity="0.55" />
          <stop offset="60%" stopColor="#D7EAF8" stopOpacity="0.7" />
          <stop offset="100%" stopColor="#F2F8FD" stopOpacity="0.9" />
        </linearGradient>
      </defs>

      <rect width="1200" height="720" fill="url(#crystal-base)" />

      {/* Deep ocean waves sweeping from top-left and bottom-left */}
      <path
        d="M0 0 H740 C650 110 560 155 445 215 C320 280 265 420 245 535 C230 620 295 685 375 720 H0 Z"
        fill="url(#crystal-wave-1)"
      />
      <path
        d="M0 0 H620 C535 90 480 150 380 198 C255 260 195 385 180 510 C168 605 215 675 290 720 H0 Z"
        fill="url(#crystal-wave-2)"
      />
      <path
        d="M520 0 H1200 V720 H440 C360 660 325 565 365 450 C405 335 510 250 615 180 C685 132 695 55 520 0 Z"
        fill="url(#crystal-wave-3)"
      />
      <path
        d="M680 0 H1200 V720 H610 C550 645 535 545 590 440 C645 335 745 260 805 160 C845 92 805 35 680 0 Z"
        fill="#E9F4FC"
        fillOpacity="0.6"
      />
    </svg>
  );
}

function ConsumptionTrendChart({ readings, meta }) {
  const [hoveredIdx, setHoveredIdx] = useState(null);
  const width = 620;
  const height = 220;
  const padLeft = 46;
  const padRight = 24;
  const padTop = 22;
  const padBottom = 34;
  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;
  const maxTick = meta.yTicks[meta.yTicks.length - 1];

  const points = readings.map(([label, value], index) => {
    const x =
      readings.length === 1
        ? padLeft + plotW / 2
        : padLeft + ((index + 0.35) / (readings.length - 0.3)) * plotW;
    const y = padTop + plotH - (value / maxTick) * plotH;
    return { label, value, x, y };
  });

  // Start curve gently from left axis so it visually sweeps across the chart
  const curvePoints = [
    { x: padLeft, y: padTop + plotH - ((readings[0][1] * 0.72) / maxTick) * plotH },
    ...points,
    {
      x: padLeft + plotW,
      y: padTop + plotH - ((readings[readings.length - 1][1] * 0.85) / maxTick) * plotH,
    },
  ];
  const linePath = buildSmoothPath(curvePoints);
  const areaPath = `${linePath} L ${padLeft + plotW} ${padTop + plotH} L ${padLeft} ${padTop + plotH} Z`;

  return (
    <div className="relative mt-2 w-full">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="h-48 w-full overflow-visible sm:h-56"
        role="img"
        aria-label="Electricity consumption trend chart"
      >
        <defs>
          <linearGradient id="trend-area-fill" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#267BC2" stopOpacity="0.34" />
            <stop offset="70%" stopColor="#7AB8E8" stopOpacity="0.16" />
            <stop offset="100%" stopColor="#E6F2FC" stopOpacity="0.02" />
          </linearGradient>
        </defs>

        {/* Subtle decorative clean-energy landscape behind the plot */}
        <g aria-hidden="true" opacity="0.22" stroke="#2D6A9F" fill="none">
          <path
            d={`M ${padLeft} ${padTop + plotH - 8} Q ${padLeft + 140} ${padTop + plotH - 42} ${padLeft + 280} ${padTop + plotH - 12} T ${padLeft + plotW} ${padTop + plotH - 18}`}
            strokeWidth="1"
          />
          <path
            d={`M ${padLeft} ${padTop + plotH - 2} Q ${padLeft + 190} ${padTop + plotH - 30} ${padLeft + 360} ${padTop + plotH - 8} T ${padLeft + plotW} ${padTop + plotH - 10}`}
            strokeWidth="0.9"
          />
          {/* Wind turbine silhouette */}
          <g transform={`translate(${padLeft + plotW * 0.44}, ${padTop + plotH - 4})`}>
            <line x1="0" y1="0" x2="0" y2="-86" strokeWidth="2.2" />
            <circle cx="0" cy="-86" r="2.5" fill="#2D6A9F" />
            <path d="M0 -86 L-3 -120 L2 -118 Z" fill="#2D6A9F" stroke="none" />
            <path d="M0 -86 L29 -67 L25 -63 Z" fill="#2D6A9F" stroke="none" />
            <path d="M0 -86 L-27 -65 L-24 -61 Z" fill="#2D6A9F" stroke="none" />
          </g>
          {/* Secondary smaller turbine */}
          <g transform={`translate(${padLeft + plotW * 0.34}, ${padTop + plotH - 6}) scale(0.68)`}>
            <line x1="0" y1="0" x2="0" y2="-82" strokeWidth="2" />
            <path d="M0 -82 L-3 -114 L2 -112 Z" fill="#2D6A9F" stroke="none" />
            <path d="M0 -82 L27 -64 L24 -60 Z" fill="#2D6A9F" stroke="none" />
            <path d="M0 -82 L-25 -62 L-22 -58 Z" fill="#2D6A9F" stroke="none" />
          </g>
          {/* Transmission tower */}
          <g transform={`translate(${padLeft + plotW * 0.8}, ${padTop + plotH - 4})`} strokeWidth="1.1">
            <path d="M-12 0 L-4 -78 L4 -78 L12 0 M-18 -56 L18 -56 M-14 -38 L14 -38 M-8 -78 L0 -92 L8 -78" />
            <line x1="-10" y1="-20" x2="10" y2="-38" />
            <line x1="10" y1="-20" x2="-10" y2="-38" />
          </g>
        </g>

        {/* Y-axis gridlines & labels */}
        {meta.yTicks.map((tick) => {
          const y = padTop + plotH - (tick / maxTick) * plotH;
          return (
            <g key={tick}>
              <line
                x1={padLeft}
                y1={y}
                x2={padLeft + plotW}
                y2={y}
                stroke={tick === 0 ? '#97B9D6' : '#C6DDF0'}
                strokeWidth={tick === 0 ? '1.2' : '1'}
              />
              <text
                x={padLeft - 10}
                y={y + 4}
                textAnchor="end"
                className="fill-[#2C4B6B] text-[11px] font-medium tabular-nums"
              >
                {meta.formatTick(tick)}
              </text>
            </g>
          );
        })}

        {/* Left axis line */}
        <line
          x1={padLeft}
          y1={padTop}
          x2={padLeft}
          y2={padTop + plotH}
          stroke="#A8C6E0"
          strokeWidth="1.1"
        />

        {/* Smooth area & trend curve */}
        <path d={areaPath} fill="url(#trend-area-fill)" />
        <path
          d={linePath}
          fill="none"
          stroke="#1369B4"
          strokeWidth="2.6"
          strokeLinecap="round"
        />

        {/* Data nodes & X-axis labels */}
        {points.map((pt, index) => {
          const isHovered = hoveredIdx === index;
          return (
            <g
              key={pt.label}
              className="cursor-pointer"
              onMouseEnter={() => setHoveredIdx(index)}
              onMouseLeave={() => setHoveredIdx(null)}
            >
              {/* Larger invisible hit target */}
              <circle cx={pt.x} cy={pt.y} r="18" fill="transparent" />
              {isHovered && (
                <line
                  x1={pt.x}
                  y1={pt.y + 6}
                  x2={pt.x}
                  y2={padTop + plotH}
                  stroke="#1369B4"
                  strokeDasharray="3 3"
                  strokeOpacity="0.45"
                />
              )}
              <circle
                cx={pt.x}
                cy={pt.y}
                r={isHovered ? 6.5 : 4.8}
                fill="#FFFFFF"
                stroke="#1369B4"
                strokeWidth={isHovered ? 3 : 2.4}
                className="transition-all duration-150"
              />
              <text
                x={pt.x}
                y={padTop + plotH + 20}
                textAnchor="middle"
                className={`text-[12px] font-medium transition-colors ${
                  isHovered ? 'fill-[#0D2E4F] font-semibold' : 'fill-[#2C4B6B]'
                }`}
              >
                {pt.label}
              </text>

              {isHovered && (
                <g transform={`translate(${pt.x}, ${Math.max(pt.y - 30, 6)})`}>
                  <rect
                    x="-40"
                    y="-12"
                    width="80"
                    height="22"
                    rx="7"
                    fill="#123A63"
                  />
                  <text
                    x="0"
                    y="3"
                    textAnchor="middle"
                    className="fill-white text-[11px] font-semibold tabular-nums"
                  >
                    {number.format(pt.value)} kWh
                  </text>
                </g>
              )}
            </g>
          );
        })}
      </svg>
    </div>
  );
}

function TargetRing({ percentage }) {
  const radius = 34;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - percentage / 100);

  return (
    <div className="relative grid h-20 w-20 shrink-0 place-items-center">
      <svg viewBox="0 0 84 84" className="h-20 w-20 -rotate-90" aria-hidden="true">
        <circle
          cx="42"
          cy="42"
          r={radius}
          fill="none"
          stroke="rgba(255,255,255,0.18)"
          strokeWidth="8"
        />
        <circle
          cx="42"
          cy="42"
          r={radius}
          fill="none"
          stroke="#9ED0F6"
          strokeWidth="8"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={dashOffset}
          className="transition-all duration-500"
        />
      </svg>
      <span className="absolute text-base font-bold tracking-tight text-white tabular-nums">
        {percentage}%
      </span>
    </div>
  );
}

function UsageDonutChart({ items }) {
  const [activeLabel, setActiveLabel] = useState(null);
  const radius = 36;
  const circumference = 2 * Math.PI * radius;

  let cumulative = 0;
  const slices = items.map((item) => {
    const length = (item.pct / 100) * circumference;
    const offset = -cumulative;
    cumulative += length;
    return { ...item, length, offset };
  });

  const activeItem = items.find((item) => item.label === activeLabel);

  return (
    <div className="mt-3 flex flex-wrap items-center gap-5 sm:flex-nowrap">
      <div className="relative grid h-24 w-24 shrink-0 place-items-center">
        <svg viewBox="0 0 100 100" className="h-24 w-24 -rotate-90" role="img" aria-label="Usage by type donut chart">
          {slices.map((slice) => {
            const isHovered = activeLabel === slice.label;
            return (
              <circle
                key={slice.label}
                cx="50"
                cy="50"
                r={radius}
                fill="none"
                stroke={slice.color}
                strokeWidth={isHovered ? 19 : 16}
                strokeDasharray={`${slice.length} ${circumference}`}
                strokeDashoffset={slice.offset}
                className="cursor-pointer transition-all duration-200"
                onMouseEnter={() => setActiveLabel(slice.label)}
                onMouseLeave={() => setActiveLabel(null)}
              />
            );
          })}
        </svg>
        {activeItem && (
          <span className="pointer-events-none absolute text-xs font-bold text-[#123354] tabular-nums">
            {activeItem.pct}%
          </span>
        )}
      </div>

      <ul className="w-full space-y-2 text-xs sm:text-[13px]">
        {items.map((item) => {
          const isHovered = activeLabel === item.label;
          return (
            <li
              key={item.label}
              onMouseEnter={() => setActiveLabel(item.label)}
              onMouseLeave={() => setActiveLabel(null)}
              className={`flex cursor-pointer items-center justify-between gap-3 rounded-lg px-2 py-1 transition-colors ${
                isHovered ? 'bg-[#D6E9F8]/80' : ''
              }`}
            >
              <span className="flex items-center gap-2.5 font-medium text-[#163352]">
                <span
                  aria-hidden="true"
                  className="h-3 w-3 shrink-0 rounded-[4px]"
                  style={{ backgroundColor: item.color }}
                />
                {item.label}
              </span>
              <span className="font-semibold text-[#112A45] tabular-nums">
                {item.pct}%
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

export default function ElectricityDetailsModal({
  dialogRef,
  onClose,
  energyPeriods,
  period,
  setPeriod,
}) {
  const readings = energyPeriods[period];
  const meta = PERIOD_META[period];
  const total = readings.reduce((sum, [, value]) => sum + value, 0);
  const average = total / readings.length;
  const [peakLabel, peakValue] = readings.reduce((peak, reading) =>
    reading[1] > peak[1] ? reading : peak
  );

  function closeDetails() {
    dialogRef.current?.close();
  }

  function handleTimeframeChange(event) {
    const selected = event.target.value;
    if (selected === 'Monthly samples') setPeriod('Monthly');
    if (selected === 'Weekly samples') setPeriod('Weekly');
    if (selected === 'Daily samples') setPeriod('Daily');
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
      className="crystal-electricity-dialog fixed inset-0 m-auto max-h-[92dvh] w-[95vw] max-w-[1160px] overflow-auto overscroll-contain rounded-3xl border border-white/60 bg-[#DCECF8] text-[#112A45] shadow-[0_32px_90px_rgba(8,29,52,0.45)] backdrop:bg-slate-950/65 backdrop:backdrop-blur-sm"
    >
      <div className="crystal-electricity-content relative isolate min-h-full overflow-hidden p-5 sm:p-7 lg:p-8">
        <CrystalBackdrop />

        {/* Header */}
        <header className="relative z-10 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-[#CBE3F7] text-[#0D253F] shadow-[0_6px_18px_rgba(12,39,68,0.2)] sm:h-14 sm:w-14">
              <Zap aria-hidden="true" className="h-6 w-6 fill-current sm:h-7 sm:w-7" />
            </span>
            <span aria-hidden="true" className="hidden h-12 w-px bg-white/40 sm:block" />
            <div>
              <p className="text-xs font-medium tracking-wide text-[#D7E9F7]">
                Hostel B <span aria-hidden="true" className="mx-1.5">•</span> Electrical Room
              </p>
              <h2
                id="electricity-details-title"
                className="mt-0.5 text-2xl font-bold tracking-tight text-white sm:text-[2rem]"
              >
                Electricity Usage
              </h2>
              <p id="electricity-details-source" className="mt-0.5 text-xs text-[#D3E6F6] sm:text-sm">
                Sample campus electricity readings in kWh
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <div className="relative">
              <Calendar
                aria-hidden="true"
                size={16}
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#1A395B]"
              />
              <select
                aria-label="Select usage timeframe"
                value={meta.timeframe}
                onChange={handleTimeframeChange}
                className="appearance-none rounded-xl border border-white/80 bg-white/85 py-2 pl-9 pr-9 text-xs font-semibold text-[#14304D] shadow-[0_6px_18px_rgba(16,55,92,0.12)] backdrop-blur-md transition hover:bg-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D5C96] sm:text-sm"
              >
                <option value="Monthly samples">Monthly samples</option>
                <option value="Weekly samples">Weekly samples</option>
                <option value="Daily samples">Daily samples</option>
              </select>
              <ChevronDown
                aria-hidden="true"
                size={15}
                className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[#1A395B]"
              />
            </div>

            <button
              type="button"
              autoFocus
              aria-label="Close electricity details"
              onClick={closeDetails}
              className="grid h-9 w-9 place-items-center rounded-xl border border-white/80 bg-white/85 text-[#14304D] shadow-[0_6px_18px_rgba(16,55,92,0.12)] backdrop-blur-md transition hover:bg-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D5C96] sm:h-10 sm:w-10"
            >
              <X aria-hidden="true" className="h-4 w-4 sm:h-5 sm:w-5" />
            </button>
          </div>
        </header>

        {/* Top 3 KPI Stat Cards */}
        <dl aria-live="polite" className="relative z-10 mt-6 grid gap-4 md:grid-cols-3">
          {/* Total Consumption */}
          <div className="flex items-center justify-between gap-3 rounded-2xl border border-white/85 bg-white/75 px-4 py-4 shadow-[0_10px_28px_rgba(17,56,93,0.09)] backdrop-blur-md motion-safe:transition motion-safe:duration-300 motion-safe:hover:-translate-y-0.5 hover:shadow-[0_14px_32px_rgba(17,56,93,0.14)]">
            <div className="flex items-center gap-3.5">
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-[#BEDAF1] text-[#17395C]">
                <BarChart3 aria-hidden="true" className="h-5 w-5" />
              </span>
              <div>
                <dt className="text-xs font-medium text-[#2A4A6A] sm:text-[13px]">
                  Total Consumption
                </dt>
                <dd className="mt-0.5 text-xl font-bold tracking-tight text-[#0D233A] tabular-nums sm:text-2xl">
                  {number.format(total)}{' '}
                  <span className="text-sm font-semibold sm:text-base">kWh</span>
                </dd>
              </div>
            </div>
            <div className="shrink-0 text-right">
              <span className="inline-flex items-center gap-0.5 rounded-full bg-[#CBECE3] px-2.5 py-0.5 text-[11px] font-bold text-[#0F6351] tabular-nums">
                <ArrowUp aria-hidden="true" className="h-3 w-3" />
                {meta.totalDelta}
              </span>
              <p className="mt-1 text-[10px] font-medium text-[#476887]">
                {meta.compareLabel}
              </p>
            </div>
          </div>

          {/* Average per Reading */}
          <div className="flex items-center justify-between gap-3 rounded-2xl border border-white/85 bg-white/75 px-4 py-4 shadow-[0_10px_28px_rgba(17,56,93,0.09)] backdrop-blur-md motion-safe:transition motion-safe:duration-300 motion-safe:hover:-translate-y-0.5 hover:shadow-[0_14px_32px_rgba(17,56,93,0.14)]">
            <div className="flex items-center gap-3.5">
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-[#BEDAF1] text-[#17395C]">
                <Calendar aria-hidden="true" className="h-5 w-5" />
              </span>
              <div>
                <dt className="text-xs font-medium text-[#2A4A6A] sm:text-[13px]">
                  Average per Reading
                </dt>
                <dd className="mt-0.5 text-xl font-bold tracking-tight text-[#0D233A] tabular-nums sm:text-2xl">
                  {number.format(average)}{' '}
                  <span className="text-sm font-semibold sm:text-base">kWh</span>
                </dd>
              </div>
            </div>
            <div className="shrink-0 text-right">
              <span className="inline-flex items-center gap-0.5 rounded-full bg-[#CBECE3] px-2.5 py-0.5 text-[11px] font-bold text-[#0F6351] tabular-nums">
                <ArrowUp aria-hidden="true" className="h-3 w-3" />
                {meta.avgDelta}
              </span>
              <p className="mt-1 text-[10px] font-medium text-[#476887]">
                {meta.compareLabel}
              </p>
            </div>
          </div>

          {/* Peak Usage */}
          <div className="flex items-center justify-between gap-3 rounded-2xl border border-white/30 bg-gradient-to-br from-[#35638D] to-[#23476B] px-4 py-4 text-white shadow-[0_12px_30px_rgba(16,45,76,0.28)] motion-safe:transition motion-safe:duration-300 motion-safe:hover:-translate-y-0.5 hover:shadow-[0_16px_34px_rgba(16,45,76,0.36)]">
            <div className="flex items-center gap-3.5">
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-[#8BBCE3] text-[#0D233A]">
                <TrendingUp aria-hidden="true" className="h-5 w-5" />
              </span>
              <div>
                <dt className="text-xs font-medium text-[#DCECF8] sm:text-[13px]">
                  Peak Usage ({peakLabel})
                </dt>
                <dd className="mt-0.5 text-xl font-bold tracking-tight text-white tabular-nums sm:text-2xl">
                  {number.format(peakValue)}{' '}
                  <span className="text-sm font-semibold sm:text-base">kWh</span>
                </dd>
              </div>
            </div>
            <div className="shrink-0 text-right">
              <span className="inline-flex items-center gap-0.5 rounded-full bg-[#B9E2EE] px-2.5 py-0.5 text-[11px] font-bold text-[#0E4357] tabular-nums">
                <ArrowUp aria-hidden="true" className="h-3 w-3" />
                {meta.peakDelta}
              </span>
              <p className="mt-1 text-[10px] font-medium text-[#CFE3F4]">
                {meta.compareLabel}
              </p>
            </div>
          </div>
        </dl>

        {/* Middle Row: Consumption Trend + Reading Breakdown */}
        <div className="relative z-10 mt-4 grid gap-4 lg:grid-cols-[minmax(0,1.72fr)_minmax(0,1fr)]">
          {/* Consumption Trend */}
          <section className="rounded-2xl border border-white/85 bg-white/80 p-5 shadow-[0_12px_32px_rgba(17,56,93,0.09)] backdrop-blur-md">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h3 className="flex items-center gap-2.5 text-base font-bold tracking-tight text-[#112A45] sm:text-lg">
                <BarChart3 aria-hidden="true" className="h-5 w-5 text-[#174673]" />
                Consumption Trend
              </h3>

              <div
                role="group"
                aria-label="Consumption trend period"
                className="inline-flex items-center gap-1.5 rounded-full border border-[#C3DCF0] bg-[#E8F2FA] p-1"
              >
                {Object.keys(energyPeriods).map((name) => {
                  const active = period === name;
                  return (
                    <button
                      key={name}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setPeriod(name)}
                      className={`rounded-full px-3.5 py-1 text-xs font-semibold transition ${
                        active
                          ? 'bg-[#1D4872] text-white shadow-sm'
                          : 'text-[#284B6E] hover:bg-white/80'
                      }`}
                    >
                      {name}
                    </button>
                  );
                })}
              </div>
            </div>

            <ConsumptionTrendChart readings={readings} meta={meta} />
          </section>

          {/* Reading Breakdown */}
          <section className="rounded-2xl border border-white/85 bg-white/80 p-5 shadow-[0_12px_32px_rgba(17,56,93,0.09)] backdrop-blur-md">
            <h3 className="flex items-center gap-2.5 text-base font-bold tracking-tight text-[#112A45] sm:text-lg">
              <List aria-hidden="true" className="h-5 w-5 text-[#174673]" />
              Reading Breakdown
            </h3>

            <div className="mt-4 overflow-hidden rounded-xl">
              <table className="w-full border-collapse text-left text-sm">
                <caption className="sr-only">Reading Breakdown</caption>
                <thead>
                  <tr className="bg-[#C3DCF0]/90 text-[#13304E]">
                    <th scope="col" className="rounded-l-lg px-3.5 py-2.5 font-semibold">
                      Period
                    </th>
                    <th scope="col" className="rounded-r-lg px-3.5 py-2.5 text-right font-semibold">
                      Usage (kWh)
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#C4DDF0]/70 tabular-nums text-[#1A3756]">
                  {readings.map(([label, value]) => (
                    <tr key={label} className="transition-colors hover:bg-[#DFEEF9]/65">
                      <th scope="row" className="px-3.5 py-2.5 font-medium">
                        {label}
                      </th>
                      <td className="px-3.5 py-2.5 text-right font-semibold text-[#0E2640]">
                        {number.format(value)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>

        {/* Bottom Row: Key Insights + Usage by Building */}
        <div className="relative z-10 mt-4 grid gap-4 lg:grid-cols-[minmax(0,1.62fr)_minmax(0,1fr)]">
          {/* Key Insights */}
          <section className="rounded-2xl border border-white/30 bg-gradient-to-br from-[#2F5981] to-[#1F4162] p-5 text-white shadow-[0_14px_34px_rgba(16,45,76,0.28)]">
            <h3 className="flex items-center gap-2.5 text-base font-bold tracking-tight sm:text-lg">
              <Lightbulb aria-hidden="true" className="h-5 w-5 text-[#B4DAFA]" />
              Key Insights
            </h3>

            <div className="mt-4 grid gap-5 divide-y divide-white/20 sm:grid-cols-3 sm:gap-0 sm:divide-x sm:divide-y-0">
              {/* Target Achievement */}
              <div className="flex items-center gap-3.5 sm:pr-4">
                <TargetRing percentage={meta.insights.targetPct} />
                <div>
                  <p className="text-sm font-semibold text-white">Target Achievement</p>
                  <p className="mt-0.5 text-xs text-[#CFE3F4]">On track to meet goal</p>
                </div>
              </div>

              {/* Consumption Drop */}
              <div className="flex flex-col justify-center pt-4 sm:items-center sm:px-4 sm:pt-0 sm:text-center">
                <div className="flex items-center gap-2.5">
                  <span className="grid h-9 w-9 place-items-center rounded-full border-2 border-[#A7D5F7] text-[#E4F3FD]">
                    <ArrowDown aria-hidden="true" className="h-4 w-4" />
                  </span>
                  <span className="text-2xl font-bold tracking-tight tabular-nums">
                    {meta.insights.dropPct}
                  </span>
                </div>
                <p className="mt-1.5 text-sm font-semibold text-white">Consumption Drop</p>
                <p className="text-xs text-[#CFE3F4]">{meta.insights.dropSub}</p>
              </div>

              {/* CO2 Reduced */}
              <div className="flex flex-col justify-center pt-4 sm:items-center sm:pl-4 sm:pt-0 sm:text-center">
                <div className="flex items-center gap-2.5">
                  <Leaf aria-hidden="true" className="h-7 w-7 fill-[#9FD0F6]/30 text-[#9FD0F6]" />
                  <span className="text-2xl font-bold tracking-tight tabular-nums">
                    {meta.insights.co2}
                  </span>
                </div>
                <p className="mt-1.5 text-sm font-semibold text-white">
                  CO<sub>2</sub> Reduced
                </p>
                <p className="text-xs text-[#CFE3F4]">with efficient usage</p>
              </div>
            </div>
          </section>

          {/* Usage by Type */}
          <section className="rounded-2xl border border-white/85 bg-white/80 p-5 shadow-[0_12px_32px_rgba(17,56,93,0.09)] backdrop-blur-md">
            <h3 className="flex items-center gap-2.5 text-base font-bold tracking-tight text-[#112A45] sm:text-lg">
              <PieChart aria-hidden="true" className="h-5 w-5 text-[#174673]" />
              Usage by Type
            </h3>
            <UsageDonutChart items={meta.breakdownByType} />
          </section>
        </div>
      </div>
    </dialog>
  );
}
