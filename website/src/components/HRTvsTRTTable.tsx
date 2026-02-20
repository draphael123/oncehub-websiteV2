'use client';

import type { AvailabilityEntry } from '@/types';
import { DaysOutPill } from './StateBadge';

interface HRTvsTRTTableProps {
  entries: AvailabilityEntry[];
}

export function HRTvsTRTTable({ entries }: HRTvsTRTTableProps) {
  const byState = new Map<
    string,
    { hrt?: AvailabilityEntry; trt?: AvailabilityEntry }
  >();
  for (const e of entries) {
    if (e.category !== 'HRT' && e.category !== 'TRT') continue;
    if (!e.location?.trim()) continue;
    const key = e.location.trim();
    const cur = byState.get(key) ?? {};
    if (e.category === 'HRT') cur.hrt = e;
    else cur.trt = e;
    byState.set(key, cur);
  }

  const rows = Array.from(byState.entries())
    .filter(([, v]) => v.hrt != null && v.trt != null)
    .map(([state, v]) => ({
      state,
      hrtDays: v.hrt!.daysOut,
      trtDays: v.trt!.daysOut,
      diff: v.hrt!.daysOut - v.trt!.daysOut,
    }))
    .sort((a, b) => b.diff - a.diff);

  if (rows.length === 0) {
    return (
      <div className="rounded-lg border border-[#334155] bg-[#1e293b] p-6 text-center text-[#94a3b8]">
        No states with both HRT and TRT data.
      </div>
    );
  }

  return (
    <div className="overflow-x-auto rounded-lg border border-[#334155] bg-[#1e293b]">
      <table className="w-full min-w-[400px] text-left text-sm">
        <thead>
          <tr className="border-b border-[#334155]">
            <th className="px-4 py-3 font-medium text-[#94a3b8]">State</th>
            <th className="px-4 py-3 font-medium text-[#94a3b8]">HRT Days Out</th>
            <th className="px-4 py-3 font-medium text-[#94a3b8]">TRT Days Out</th>
            <th className="px-4 py-3 font-medium text-[#94a3b8]">Difference</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr
              key={r.state}
              className="border-b border-[#334155]/70 last:border-0 hover:bg-[#334155]/30"
            >
              <td className="px-4 py-2 font-medium text-[#f1f5f9]">{r.state}</td>
              <td className="px-4 py-2">
                <DaysOutPill daysOut={r.hrtDays} />
              </td>
              <td className="px-4 py-2">
                <DaysOutPill daysOut={r.trtDays} />
              </td>
              <td className="px-4 py-2 text-[#94a3b8]">
                {r.diff > 0 ? `+${r.diff}` : r.diff} (HRT − TRT)
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
