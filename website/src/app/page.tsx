import Link from 'next/link';
import { format } from 'date-fns';
import { fetchTodayAndSnapshots } from '@/lib/sheets';
import { getTodayKpis, getCategoryBreakdown } from '@/lib/parseData';
import { KPICard } from '@/components/KPICard';
import { FilterBar } from '@/components/FilterBar';
import { TodayTable } from '@/components/TodayTable';
import { HRTvsTRTTable } from '@/components/HRTvsTRTTable';
import { DashboardClient } from '@/components/DashboardClient';

export const revalidate = 3600;
export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const { today, lastUpdated } = await fetchTodayAndSnapshots();
  const kpis = getTodayKpis(today);
  const categoryBreakdown = getCategoryBreakdown(today);
  const todayDate = today.length && today[0]?.scrapedAt
    ? format(new Date(today[0].scrapedAt), 'MMM d, yyyy')
    : format(new Date(), 'MMM d, yyyy');

  return (
    <div className="min-h-screen">
      <header className="border-b border-[#334155] bg-[#1e293b]/80 px-6 py-4">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4">
          <h1 className="text-xl font-semibold text-[#f1f5f9]">
            Oncehub Availability Dashboard
          </h1>
          <div className="flex items-center gap-4 text-sm text-[#94a3b8]">
            <span>Last updated: {lastUpdated ? format(new Date(lastUpdated), 'MMM d, HH:mm') : '—'}</span>
            <span>Today: {todayDate}</span>
            <Link href="/trends" className="text-[#3b82f6] hover:underline">Trends</Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl space-y-6 px-6 py-6">
        <section>
          <h2 className="mb-3 text-sm font-medium text-[#94a3b8]">Overview</h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <KPICard title="Total Links Scraped" value={kpis.totalLinks} />
            <KPICard title="% Available Today" value={`${kpis.pctAvailableToday}%`} />
            <KPICard title="Avg Days Out" value={kpis.avgDaysOut} />
            <KPICard title="Avg Days Out — States Only" value={kpis.avgDaysOutStatesOnly} />
          </div>
        </section>

        <section>
          <h2 className="mb-3 text-sm font-medium text-[#94a3b8]">Category Breakdown</h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            {categoryBreakdown.map((row) => (
              <div
                key={row.category}
                className="rounded-lg border border-[#334155] bg-[#1e293b] p-4"
              >
                <p className="text-sm font-medium text-[#f1f5f9]">{row.category}</p>
                <p className="mt-1 text-2xl font-semibold text-[#3b82f6]">
                  {row.avgDaysOut} <span className="text-sm font-normal text-[#94a3b8]">avg days</span>
                </p>
                <p className="mt-2 text-xs text-[#94a3b8]">
                  At 0 days: {row.countAt0} · At 1–3 days: {row.countAt1To3} · Total: {row.total}
                </p>
              </div>
            ))}
          </div>
        </section>

        <section>
          <h2 className="mb-3 text-sm font-medium text-[#94a3b8]">HRT vs TRT State Comparison</h2>
          <HRTvsTRTTable entries={today} />
        </section>

        <section>
          <h2 className="mb-3 text-sm font-medium text-[#94a3b8]">Full Data Table</h2>
          <DashboardClient entries={today} />
        </section>
      </main>
    </div>
  );
}
