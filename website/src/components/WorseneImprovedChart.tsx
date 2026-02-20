'use client';

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import type { TrendPoint } from '@/types';
import { format, parseISO } from 'date-fns';

interface WorseneImprovedChartProps {
  data: TrendPoint[];
  lastN?: number;
}

const COLORS = {
  worsened: '#ef4444',
  improved: '#22c55e',
  stable: '#64748b',
};

export function WorseneImprovedChart({ data, lastN = 14 }: WorseneImprovedChartProps) {
  const chartData = [...data]
    .reverse()
    .slice(-lastN)
    .map((d) => ({
      date: d.date,
      Worsened: d.worsened,
      Improved: d.improved,
      Stable: d.stable,
    }));

  return (
    <div className="rounded-lg border border-[#334155] bg-[#1e293b] p-4">
      <h3 className="mb-4 text-sm font-medium text-[#94a3b8]">
        Daily Change Breakdown (last {lastN} days)
      </h3>
      <div className="h-[300px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={chartData} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
            <XAxis
              dataKey="date"
              tick={{ fill: '#94a3b8', fontSize: 11 }}
              tickFormatter={(v) => format(parseISO(v), 'MM/dd')}
            />
            <YAxis tick={{ fill: '#94a3b8', fontSize: 11 }} />
            <Tooltip
              contentStyle={{
                backgroundColor: '#1e293b',
                border: '1px solid #334155',
                borderRadius: '8px',
                color: '#f1f5f9',
              }}
              labelFormatter={(v) => format(parseISO(v), 'MMM d, yyyy')}
            />
            <Legend
              wrapperStyle={{ fontSize: 12 }}
              formatter={(value) => <span className="text-[#94a3b8]">{value}</span>}
            />
            <Bar dataKey="Worsened" stackId="a" fill={COLORS.worsened} />
            <Bar dataKey="Improved" stackId="a" fill={COLORS.improved} />
            <Bar dataKey="Stable" stackId="a" fill={COLORS.stable} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
