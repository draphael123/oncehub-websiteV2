export interface AvailabilityEntry {
  category: 'HRT' | 'TRT' | 'Provider';
  location: string;
  name: string;
  url: string;
  daysOut: number;
  score: number;
  change: string;
  firstAvailable: string;
  scrapedAt: string;
}

export interface DailySnapshot {
  date: string;
  tabName: string;
  entries: AvailabilityEntry[];
}

export interface TrendPoint {
  date: string;
  avgDaysOut_HRT: number;
  avgDaysOut_TRT: number;
  avgDaysOut_Provider: number;
  pctAvailableToday: number;
  worsened: number;
  improved: number;
  stable: number;
}
