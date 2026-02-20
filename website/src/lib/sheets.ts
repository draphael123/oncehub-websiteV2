import { google } from 'googleapis';
import type { AvailabilityEntry, DailySnapshot } from '@/types';
import {
  isResultsTab,
  parseTabNameToDate,
  rowsToEntries,
} from '@/lib/parseData';

export const revalidate = 3600;

function getAuth() {
  const creds = process.env.GOOGLE_SHEETS_CREDENTIALS;
  const sheetId = process.env.GOOGLE_SHEET_ID;
  if (!creds || !sheetId) {
    throw new Error('Missing GOOGLE_SHEETS_CREDENTIALS or GOOGLE_SHEET_ID');
  }
  const credentials = JSON.parse(creds) as {
    client_email: string;
    private_key: string;
  };
  const auth = new google.auth.GoogleAuth({
    credentials,
    scopes: ['https://www.googleapis.com/auth/spreadsheets.readonly'],
  });
  return { auth, sheetId };
}

export async function getSpreadsheetMetadata(): Promise<{ sheetId: string; tabNames: string[] }> {
  const { auth, sheetId } = getAuth();
  const sheets = google.sheets({ version: 'v4', auth });
  const res = await sheets.spreadsheets.get({ spreadsheetId: sheetId });
  const tabNames = (res.data.sheets ?? [])
    .map((s) => s.properties?.title)
    .filter((t): t is string => typeof t === 'string');
  return { sheetId, tabNames };
}

export async function getSheetValues(
  sheetId: string,
  range: string
): Promise<unknown[][]> {
  const creds = process.env.GOOGLE_SHEETS_CREDENTIALS;
  if (!creds) throw new Error('Missing GOOGLE_SHEETS_CREDENTIALS');
  const credentials = JSON.parse(creds) as {
    client_email: string;
    private_key: string;
  };
  const auth = new google.auth.GoogleAuth({
    credentials,
    scopes: ['https://www.googleapis.com/auth/spreadsheets.readonly'],
  });
  const sheets = google.sheets({ version: 'v4', auth });
  const res = await sheets.spreadsheets.values.get({
    spreadsheetId: sheetId,
    range,
  });
  const rows = res.data.values as unknown[][] | undefined;
  return rows ?? [];
}

export function getResultsTabNamesSorted(tabNames: string[]): string[] {
  return tabNames
    .filter(isResultsTab)
    .sort((a, b) => {
      const dateA = parseTabNameToDate(a) ?? '';
      const dateB = parseTabNameToDate(b) ?? '';
      return dateB.localeCompare(dateA);
    });
}

export async function fetchTodayAndSnapshots(): Promise<{
  today: AvailabilityEntry[];
  snapshots: DailySnapshot[];
  lastUpdated: string;
}> {
  const { sheetId, tabNames } = await getSpreadsheetMetadata();
  const resultsTabs = getResultsTabNamesSorted(tabNames);
  if (resultsTabs.length === 0) {
    return {
      today: [],
      snapshots: [],
      lastUpdated: new Date().toISOString(),
    };
  }

  const tabsToFetch = resultsTabs.slice(0, 30);
  const snapshots: DailySnapshot[] = [];
  let lastUpdated = '';

  for (const tabName of tabsToFetch) {
    const date = parseTabNameToDate(tabName);
    if (!date) continue;
    try {
      const rows = await getSheetValues(sheetId, `'${tabName.replace(/'/g, "''")}'!A:J`);
      const entries = rowsToEntries(rows);
      if (entries.length > 0 && !lastUpdated) {
        const firstScraped = entries[0]?.scrapedAt;
        if (firstScraped) lastUpdated = firstScraped;
      }
      snapshots.push({ date, tabName, entries });
    } catch {
      // skip failed tab
    }
  }

  const mostRecent = snapshots[0];
  const today = mostRecent?.entries ?? [];
  if (today.length > 0 && !lastUpdated) {
    lastUpdated = today[0]?.scrapedAt ?? new Date().toISOString();
  }
  if (!lastUpdated) lastUpdated = new Date().toISOString();

  return {
    today,
    snapshots,
    lastUpdated,
  };
}
