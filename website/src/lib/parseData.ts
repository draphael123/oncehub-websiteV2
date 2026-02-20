import type { AvailabilityEntry, DailySnapshot, TrendPoint } from '@/types';

const RESULTS_TAB_REGEX = /Results (\d{2})-(\d{2})-(\d{4})/;

export function parseTabNameToDate(tabName: string): string | null {
  const match = tabName.match(RESULTS_TAB_REGEX);
  if (!match) return null;
  const [, month, day, year] = match;
  return `${year}-${month}-${day}`;
}

export function isResultsTab(tabName: string): boolean {
  return RESULTS_TAB_REGEX.test(tabName) && !tabName.includes('Summary');
}

export function parseSheetRow(row: unknown[]): AvailabilityEntry | null {
  if (!Array.isArray(row) || row.length < 10) return null;
  const categoryRaw = String(row[0] ?? '').trim();
  const category =
    categoryRaw === 'HRT'
      ? 'HRT'
      : categoryRaw === 'TRT'
        ? 'TRT'
        : categoryRaw === 'Provider'
          ? 'Provider'
          : null;
  if (!category) return null;

  const location = String(row[1] ?? '').trim();
  const name = String(row[2] ?? '').trim();
  const url = String(row[3] ?? '').trim();
  const daysOutRaw = row[4];
  const daysOut =
    typeof daysOutRaw === 'number'
      ? Math.max(0, Math.round(daysOutRaw))
      : parseInt(String(daysOutRaw ?? '0'), 10) || 0;
  const scoreRaw = row[6];
  const score =
    typeof scoreRaw === 'number'
      ? Math.min(100, Math.max(0, Math.round(scoreRaw)))
      : parseInt(String(scoreRaw ?? '0'), 10) || 0;
  const change = String(row[7] ?? '').trim() || 'Stable';
  const firstAvailable = String(row[8] ?? '').trim();
  const scrapedAt = String(row[9] ?? '').trim();

  return {
    category,
    location,
    name,
    url,
    daysOut,
    score,
    change,
    firstAvailable,
    scrapedAt,
  };
}

export function rowsToEntries(rows: unknown[][]): AvailabilityEntry[] {
  const entries: AvailabilityEntry[] = [];
  for (let i = 1; i < rows.length; i++) {
    const entry = parseSheetRow(rows[i]);
    if (entry && entry.name) entries.push(entry);
  }
  return entries;
}

export function snapshotToTrendPoint(snapshot: DailySnapshot): TrendPoint {
  const entries = snapshot.entries;
  const n = entries.length || 1;
  const hrt = entries.filter((e) => e.category === 'HRT');
  const trt = entries.filter((e) => e.category === 'TRT');
  const provider = entries.filter((e) => e.category === 'Provider');
  const avg = (arr: AvailabilityEntry[]) =>
    arr.length ? arr.reduce((s, e) => s + e.daysOut, 0) / arr.length : 0;
  let worsened = 0;
  let improved = 0;
  let stable = 0;
  for (const e of entries) {
    if (e.change.toLowerCase().includes('worsened')) worsened++;
    else if (e.change.toLowerCase().includes('improved')) improved++;
    else stable++;
  }
  const availableToday = entries.filter((e) => e.daysOut === 0).length;
  return {
    date: snapshot.date,
    avgDaysOut_HRT: Math.round(avg(hrt) * 100) / 100,
    avgDaysOut_TRT: Math.round(avg(trt) * 100) / 100,
    avgDaysOut_Provider: Math.round(avg(provider) * 100) / 100,
    pctAvailableToday: Math.round((availableToday / n) * 10000) / 100,
    worsened,
    improved,
    stable,
  };
}

export interface TodayKPIs {
  totalLinks: number;
  pctAvailableToday: number;
  avgDaysOut: number;
  avgDaysOutStatesOnly: number;
}

export function getTodayKpis(entries: AvailabilityEntry[]): TodayKPIs {
  const n = entries.length || 1;
  const availableToday = entries.filter((e) => e.daysOut === 0).length;
  const statesOnly = entries.filter((e) => e.location?.trim());
  const avgDays = (arr: AvailabilityEntry[]) =>
    arr.length ? arr.reduce((s, e) => s + e.daysOut, 0) / arr.length : 0;
  return {
    totalLinks: entries.length,
    pctAvailableToday: Math.round((availableToday / n) * 10000) / 100,
    avgDaysOut: Math.round(avgDays(entries) * 100) / 100,
    avgDaysOutStatesOnly: Math.round(avgDays(statesOnly) * 100) / 100,
  };
}

export interface CategoryBreakdownRow {
  category: 'HRT' | 'TRT' | 'Provider';
  avgDaysOut: number;
  countAt0: number;
  countAt1To3: number;
  total: number;
}

export function getCategoryBreakdown(entries: AvailabilityEntry[]): CategoryBreakdownRow[] {
  const categories: ('HRT' | 'TRT' | 'Provider')[] = ['HRT', 'TRT', 'Provider'];
  return categories.map((category) => {
    const subset = entries.filter((e) => e.category === category);
    const avgDaysOut = subset.length
      ? subset.reduce((s, e) => s + e.daysOut, 0) / subset.length
      : 0;
    const countAt0 = subset.filter((e) => e.daysOut === 0).length;
    const countAt1To3 = subset.filter((e) => e.daysOut >= 1 && e.daysOut <= 3).length;
    return {
      category,
      avgDaysOut: Math.round(avgDaysOut * 100) / 100,
      countAt0,
      countAt1To3,
      total: subset.length,
    };
  });
}
