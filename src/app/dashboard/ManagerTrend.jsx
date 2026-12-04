'use client';

import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';

const axisStyle = { fill: '#465547', fontSize: 12 };

export default function ManagerTrend({ points, unit }) {
  return (
    <div className="manager-trend-chart" aria-hidden="true">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={points} margin={{ top: 8, right: 15, left: 0, bottom: 4 }}>
          <CartesianGrid stroke="#dddacf" vertical={false} />
          <XAxis dataKey="period_start" tickFormatter={value => value.slice(5, 10)} tick={axisStyle} minTickGap={22} />
          <YAxis width={48} tick={axisStyle} />
          <Tooltip formatter={value => [value + ' ' + unit, 'Consumption']} labelFormatter={value => value.slice(0, 10) + ' UTC'} />
          <Area dataKey="consumption" stroke="#526d3c" strokeWidth={2} fill="#dce8ca" dot={points.length < 18} isAnimationActive={false} />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
