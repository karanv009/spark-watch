'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  Zap,
  Droplets,
  ArrowLeft,
} from 'lucide-react';

import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';

// Sample data for the three time filters
const chartData = {
  Daily: [
    { name: '8 AM', energy: 30, water: 20 },
    { name: '10 AM', energy: 45, water: 32 },
    { name: '12 PM', energy: 65, water: 48 },
    { name: '2 PM', energy: 55, water: 42 },
    { name: '4 PM', energy: 80, water: 60 },
    { name: '6 PM', energy: 50, water: 35 },
  ],
  Weekly: [
    { name: 'Mon', energy: 45, water: 32 },
    { name: 'Tue', energy: 60, water: 40 },
    { name: 'Wed', energy: 52, water: 36 },
    { name: 'Thu', energy: 75, water: 55 },
    { name: 'Fri', energy: 65, water: 44 },
    { name: 'Sat', energy: 40, water: 28 },
    { name: 'Sun', energy: 35, water: 25 },
  ],
  Monthly: [
    { name: 'Week 1', energy: 55, water: 38 },
    { name: 'Week 2', energy: 70, water: 50 },
    { name: 'Week 3', energy: 60, water: 42 },
    { name: 'Week 4', energy: 82, water: 58 },
  ],
};

const buildings = [
  { name: 'Library', usage: 85 },
  { name: 'Hostel', usage: 70 },
  { name: 'Academic Block', usage: 60 },
  { name: 'Cafeteria', usage: 45 },
];

const utilities = [
  { title: 'Electricity', key: 'energy', unit: 'kWh', icon: Zap, color: 'text-amber-300', bg: 'bg-amber-300/10' },
  { title: 'Water', key: 'water', unit: 'L', icon: Droplets, color: 'text-sky-300', bg: 'bg-sky-300/10' },
];

export default function AnalyticsPage() {
  const [period, setPeriod] = useState('Weekly');

  const selectedData = chartData[period];

  return (
    <main className="min-h-screen bg-[#101D18] text-white px-5 py-8 md:px-10 lg:px-16">

      {/* Page heading */}
      <div className="max-w-7xl mx-auto">

        <Link
          href="/"
          className="inline-flex items-center gap-2 text-sm text-white/50 hover:text-spark-mint mb-8"
        >
          <ArrowLeft size={16} />
          Back to Home
        </Link>

        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 mb-8">
          <div>
            <p className="text-spark-mint text-xs tracking-[0.25em] uppercase mb-2">
              Spark-Watch / Dashboard
            </p>
            <h1 className="text-3xl md:text-4xl font-bold">
              Campus Analytics
            </h1>
            <p className="text-white/50 mt-2">
              Explore sample electricity and water readings with daily, weekly, and monthly views.
            </p>
          </div>

          <Link
            href="/dashboard"
            className="self-start rounded-full border border-spark-mint/40 px-4 py-2 text-sm font-semibold text-spark-mint hover:bg-spark-dark md:self-auto"
          >
            View your dashboard
          </Link>
        </div>

        <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2">
          {utilities.map(({ title, key, unit, icon: Icon, color, bg }) => {
            const total = selectedData.reduce((sum, reading) => sum + reading[key], 0);
            return (
              <div key={key} className="rounded-2xl border border-white/10 bg-white/[0.04] p-5">
                <div className="mb-4 flex items-center justify-between">
                  <span className="text-sm text-white/70">{title} · {period.toLowerCase()} sample total</span>
                  <div className={`rounded-xl p-2 ${bg}`}>
                    <Icon className={`h-5 w-5 ${color}`} aria-hidden="true" />
                  </div>
                </div>
                <p className="text-3xl font-bold">
                  {total} <span className="text-sm font-normal text-white/65">{unit}</span>
                </p>
              </div>
            );
          })}
        </div>

        {/* Time filter */}
        <div className="flex flex-wrap items-center justify-between gap-4 mb-5">
          <div>
            <h2 className="text-xl font-semibold">Resource Trends</h2>
            <p className="text-sm text-white/40 mt-1">
              Compare energy and water usage
            </p>
          </div>

          <div className="flex gap-1 rounded-xl border border-white/10 bg-white/[0.04] p-1">
            {Object.keys(chartData).map((item) => (
              <button
                key={item}
                type="button"
                aria-pressed={period === item}
                onClick={() => setPeriod(item)}
                className={`px-4 py-2 rounded-lg text-sm transition ${
                  period === item
                    ? 'bg-spark-dark text-spark-mint'
                    : 'text-white/50 hover:text-white'
                }`}
              >
                {item}
              </button>
            ))}
          </div>
        </div>

        {/* Energy chart */}
        <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-5 mb-6">
          <div className="mb-5">
            <h3 className="font-semibold">Electricity Consumption (kWh)</h3>
            <p className="text-xs text-white/40 mt-1">
              Illustrative usage trend
            </p>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={selectedData}>
                <defs>
                  <linearGradient id="energyFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#D8F3DF" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#D8F3DF" stopOpacity={0} />
                  </linearGradient>
                </defs>

                <CartesianGrid stroke="#ffffff12" vertical={false} />
                <XAxis
                  dataKey="name"
                  stroke="#ffffff60"
                  tickLine={false}
                  axisLine={false}
                />
                <YAxis
                  stroke="#ffffff60"
                  tickLine={false}
                  axisLine={false}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#172B25',
                    border: '1px solid #ffffff20',
                    borderRadius: '12px',
                    color: '#fff',
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="energy"
                  name="Electricity (kWh)"
                  stroke="#D8F3DF"
                  strokeWidth={3}
                  fill="url(#energyFill)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Water and building charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

          <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-5">
            <h3 className="font-semibold">Water Consumption (L)</h3>
            <p className="text-xs text-white/40 mt-1 mb-5">
              Illustrative usage trend
            </p>

            <div className="h-56">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={selectedData}>
                  <CartesianGrid stroke="#ffffff12" vertical={false} />
                  <XAxis dataKey="name" stroke="#ffffff60" />
                  <YAxis stroke="#ffffff60" />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#172B25',
                      border: '1px solid #ffffff20',
                      borderRadius: '12px',
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="water"
                    name="Water (L)"
                    stroke="#83C9F5"
                    fill="#83C9F5"
                    fillOpacity={0.15}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-5">
            <h3 className="font-semibold">Electricity by Building (kWh)</h3>
            <p className="text-xs text-white/40 mt-1 mb-5">
              Sample comparison across buildings
            </p>

            <div className="h-56">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={buildings}>
                  <CartesianGrid stroke="#ffffff12" vertical={false} />
                  <XAxis dataKey="name" stroke="#ffffff60" />
                  <YAxis stroke="#ffffff60" />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#172B25',
                      border: '1px solid #ffffff20',
                      borderRadius: '12px',
                    }}
                  />
                  <Bar
                    dataKey="usage"
                    name="Electricity (kWh)"
                    fill="#D8F3DF"
                    radius={[6, 6, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

        </div>

        <p className="text-center text-xs text-white/30 mt-8">
          Spark-Watch · Smart Campus Monitoring
        </p>

      </div>
    </main>
  );
}
