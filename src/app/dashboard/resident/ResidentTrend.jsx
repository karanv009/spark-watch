'use client';

import { useId } from 'react';
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import styles from './resident.module.css';

const dateLabel = new Intl.DateTimeFormat('en', { month: 'short', day: 'numeric', timeZone: 'UTC' });
const valueLabel = new Intl.NumberFormat('en', { maximumFractionDigits: 3 });
const dayMs = 86_400_000;

export default function ResidentTrend({ points, unit, days, endDay }) {
  const fill = useId().replace(/:/g, '');
  const totals = new Map(points.map(point => [Date.parse(point.period_start), point.consumption]));
  const data = Array.from({ length: Number(days) }, (_, index) => {
    const day = endDay - (Number(days) - index - 1) * dayMs;
    return { day, value: totals.get(day) ?? null };
  });

  return (
    <>
      <div className={styles.chart}>
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} accessibilityLayer margin={{ top: 10, right: 20, bottom: 5, left: 2 }}>
            <defs>
              <linearGradient id={fill} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#59d8ff" stopOpacity={0.48} />
                <stop offset="100%" stopColor="#59d8ff" stopOpacity={0.03} />
              </linearGradient>
            </defs>
            <CartesianGrid vertical={false} stroke="#9bcffa" strokeOpacity={0.2} />
            <XAxis dataKey="day" tickFormatter={day => dateLabel.format(day)} tick={{ fill: '#cbe7ff', fontSize: 11 }} minTickGap={26} />
            <YAxis width={54} tick={{ fill: '#cbe7ff', fontSize: 11 }} />
            <Tooltip contentStyle={{ background: '#112a4b', borderColor: '#5a9bc6', color: '#fff' }}
              itemStyle={{ color: '#a5f3fc' }} labelFormatter={day => dateLabel.format(day)}
              formatter={value => [valueLabel.format(value) + ' ' + unit, 'Usage']} />
            <Area dataKey="value" name={'Usage (' + unit + ')'} stroke="#70e6ff" strokeWidth={2.5} fill={'url(#' + fill + ')'}
              dot={{ r: 3, fill: '#a5f3fc', strokeWidth: 0 }} isAnimationActive={false} />
          </AreaChart>
        </ResponsiveContainer>
      </div>
      <details className={styles.dailyValues}>
        <summary>Daily consumption ({unit})</summary>
        <ul>{points.map(point => <li key={point.period_start}>
          <time dateTime={point.period_start}>{dateLabel.format(new Date(point.period_start))}</time>
          <span>{valueLabel.format(point.consumption)} {unit}</span>
        </li>)}</ul>
      </details>
    </>
  );
}
