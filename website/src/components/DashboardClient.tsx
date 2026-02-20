'use client';

import { useState } from 'react';
import type { AvailabilityEntry } from '@/types';
import { FilterBar } from './FilterBar';
import { TodayTable } from './TodayTable';

type Filter = 'All' | 'HRT' | 'TRT' | 'Provider';

interface DashboardClientProps {
  entries: AvailabilityEntry[];
}

export function DashboardClient({ entries }: DashboardClientProps) {
  const [filter, setFilter] = useState<Filter>('All');
  return (
    <>
      <div className="mb-4">
        <FilterBar value={filter} onChange={setFilter} />
      </div>
      <TodayTable entries={entries} filter={filter} />
    </>
  );
}
