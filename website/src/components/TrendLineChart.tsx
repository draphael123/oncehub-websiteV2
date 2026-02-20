'use client';

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  ReferenceLine,
} from 'recharts';
import type { TrendPoint } from '@/types';
import { format, parseISO } from 'date-fns';

interface TrendLineChartProps {
  data: TrendPoint[];
  title?: string;
}

export function TrendLineChart({ data, title }: TrendLineChartProps) {
  const chartData = [...data].reverse();
  return (
    <div className="rounded-lg border border-[#334155] bg-[#1e293b] p-4">
      {title && (
        <h3 className="mb-4 text-sm font-medium text-[#94a3b8]">{title}</h3>
      )}
      <div className="h-[300px] w-full">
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
              domain={[0, 'auto']}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: '#1e293b',
                border: '1px solid #334155',
                borderRadius: '8px',
                color: '#f1f5f9',
              }}
              labelFormatter={(v) => format(parseISO(v), 'MMM d, yyyy')}
            />
            <ReferenceLine y={0} stroke="#22c55e" strokeDasharray="2 2" label={{ value: 'Available Today', fill: '#94a3b8' }} />
            <Legend
              wrapperStyle={{ fontSize: 12 }}
              formatter={(value) => <span className="text-[#94a3b8]">{value}</span>}
            />
            <Line
              type="monotone"
              dataKey="avgDaysOut_HRT"
              name="HRT"
              stroke="#3b82f6"
              strokeWidth={2}
              dot={false}
            />
            <Line
              type="monotone"
              dataKey="avgDaysOut_TRT"
              name="TRT"
              stroke="#10b981"
              strokeWidth={2}
              dot={false}
            />
            <Line
              type="monotone"
              dataKey="avgDaysOut_Provider"
              name="Provider"
              stroke="#8b5cf6"
              strokeWidth={2}
              dot={false}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
