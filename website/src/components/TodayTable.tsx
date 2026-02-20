'use client';

import { useMemo, useState } from 'react';
import type { AvailabilityEntry } from '@/types';
import { DaysOutPill, ChangeBadge } from './StateBadge';

type SortKey = 'name' | 'category' | 'location' | 'daysOut' | 'score' | 'change' | 'firstAvailable';
type Filter = 'All' | 'HRT' | 'TRT' | 'Provider';

interface TodayTableProps {
  entries: AvailabilityEntry[];
  filter: Filter;
}

export function TodayTable({ entries, filter }: TodayTableProps) {
  const [sortKey, setSortKey] = useState<SortKey>('daysOut');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc');

  const filtered = useMemo(() => {
    if (filter === 'All') return entries;
    return entries.filter((e) => e.category === filter);
  }, [entries, filter]);

  const sorted = useMemo(() => {
    return [...filtered].sort((a, b) => {
      let aVal: string | number = a[sortKey];
      let bVal: string | number = b[sortKey];
      if (sortKey === 'daysOut' || sortKey === 'score') {
        aVal = Number(aVal) ?? 0;
        bVal = Number(bVal) ?? 0;
        return sortDir === 'asc' ? (aVal as number) - (bVal as number) : (bVal as number) - (aVal as number);
      }
      aVal = String(aVal ?? '');
      bVal = String(bVal ?? '');
      const cmp = (aVal as string).localeCompare(bVal as string);
      return sortDir === 'asc' ? cmp : -cmp;
    });
  }, [filtered, sortKey, sortDir]);

  const toggleSort = (key: SortKey) => {
    if (sortKey === key) setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    else {
      setSortKey(key);
      setSortDir(key === 'daysOut' || key === 'score' ? 'asc' : 'asc');
    }
  };

  const headers: { key: SortKey; label: string }[] = [
    { key: 'name', label: 'Name' },
    { key: 'category', label: 'Type' },
    { key: 'location', label: 'Location' },
    { key: 'daysOut', label: 'Days Out' },
    { key: 'score', label: 'Score' },
    { key: 'change', label: 'Change' },
    { key: 'firstAvailable', label: 'First Available' },
  ];

  return (
    <div className="overflow-x-auto rounded-lg border border-[#334155] bg-[#1e293b]">
      <table className="w-full min-w-[800px] text-left text-sm">
        <thead>
          <tr className="border-b border-[#334155]">
            {headers.map(({ key, label }) => (
              <th
                key={key}
                className="cursor-pointer select-none whitespace-nowrap px-4 py-3 font-medium text-[#94a3b8] hover:text-[#f1f5f9]"
                onClick={() => toggleSort(key)}
              >
                {label}
                {sortKey === key && (
                  <span className="ml-1 text-[#3b82f6]">{sortDir === 'asc' ? '↑' : '↓'}</span>
                )}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {sorted.map((row, i) => (
            <tr
              key={`${row.name}-${row.url}-${i}`}
              className="border-b border-[#334155]/70 last:border-0 hover:bg-[#334155]/30"
            >
              <td className="px-4 py-2 text-[#f1f5f9]">{row.name}</td>
              <td className="px-4 py-2 text-[#94a3b8]">{row.category}</td>
              <td className="px-4 py-2 text-[#94a3b8]">{row.location || '—'}</td>
              <td className="px-4 py-2">
                <DaysOutPill daysOut={row.daysOut} />
              </td>
              <td className="px-4 py-2">
                <span className="text-[#94a3b8]">{row.score}</span>
              </td>
              <td className="px-4 py-2">
                <ChangeBadge change={row.change} />
              </td>
              <td className="px-4 py-2 text-[#94a3b8]">{row.firstAvailable || '—'}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
