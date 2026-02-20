'use client';

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import type { TrendPoint } from '@/types';
import { format, parseISO } from 'date-fns';

interface PctAvailableChartProps {
  data: TrendPoint[];
}

export function PctAvailableChart({ data }: PctAvailableChartProps) {
  const chartData = [...data].reverse();
  return (
    <div className="rounded-lg border border-[#334155] bg-[#1e293b] p-4">
      <h3 className="mb-4 text-sm font-medium text-[#94a3b8]">
        % Available Today (last 30 days)
      </h3>
      <div className="h-[280px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={chartData} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
            <XAxis
              dataKey="date"
              tick={{ fill: '#94a3b8', fontSize: 11 }}
              tickFormatter={(v) => format(parseISO(v), 'MM/dd')}
            />
            <YAxis
              tick={{ fill: '#94a3b8', fontSize: 11 }}
              domain={[0, 100]}
              tickFormatter={(v) => `${v}%`}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: '#1e293b',
                border: '1px solid #334155',
                borderRadius: '8px',
                color: '#f1f5f9',
              }}
              labelFormatter={(v) => format(parseISO(v), 'MMM d, yyyy')}
              formatter={(value: number) => [`${value}%`, 'Available Today']}
            />
            <Line
              type="monotone"
              dataKey="pctAvailableToday"
              name="Available Today"
              stroke="#3b82f6"
              strokeWidth={2}
              dot={false}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
