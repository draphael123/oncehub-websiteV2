import Link from 'next/link';
import { fetchTodayAndSnapshots } from '@/lib/sheets';
import { snapshotToTrendPoint } from '@/lib/parseData';
import { TrendLineChart } from '@/components/TrendLineChart';
import { WorseneImprovedChart } from '@/components/WorseneImprovedChart';
import { PctAvailableChart } from '@/components/PctAvailableChart';

export const revalidate = 3600;
export const dynamic = 'force-dynamic';

export default async function TrendsPage() {
  const { snapshots } = await fetchTodayAndSnapshots();
  const trendPoints = snapshots.map(snapshotToTrendPoint);

  return (
    <div className="min-h-screen">
      <header className="border-b border-[#334155] bg-[#1e293b]/80 px-6 py-4">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <Link
              href="/"
              className="text-sm text-[#94a3b8] hover:text-[#f1f5f9]"
            >
              ← Dashboard
            </Link>
            <h1 className="text-xl font-semibold text-[#f1f5f9]">
              Trends
            </h1>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl space-y-8 px-6 py-6">
        <section>
          <TrendLineChart
            data={trendPoints}
            title="Avg Wait Time Over Time (last 30 days)"
          />
        </section>
        <section>
          <WorseneImprovedChart data={trendPoints} lastN={14} />
        </section>
        <section>
          <PctAvailableChart data={trendPoints} />
        </section>
      </main>
    </div>
  );
}
