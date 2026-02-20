import { fetchTodayAndSnapshots } from '@/lib/sheets';
import { NextResponse } from 'next/server';

export const revalidate = 3600;
export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const { today, snapshots, lastUpdated } = await fetchTodayAndSnapshots();
    return NextResponse.json({
      today,
      snapshots,
      lastUpdated,
    });
  } catch (err) {
    console.error('API /api/data error:', err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to fetch data' },
      { status: 500 }
    );
  }
}
