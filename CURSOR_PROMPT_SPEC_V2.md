# Oncehub Availability Dashboard — Cursor Build Spec (Vercel + Google Sheets)

## What We're Building

A data visualization dashboard deployed on Vercel that reads directly from the existing Google Sheets spreadsheet. The scraper already runs daily via GitHub Actions and uploads results to Google Sheets automatically. The website just needs to read that data and render it beautifully.

**No scraper changes needed. No new data infrastructure. Just build the website.**

---

## Repo Context

This website lives inside the existing `oncehub-report` GitHub repo in a `/website/` subfolder.

The existing repo already has:
- A GitHub Actions secret `GOOGLE_SHEETS_CREDENTIALS` (service account JSON)
- A GitHub Actions secret `GOOGLE_SHEET_ID` = `1vOXJEegJHJizatcXErv_dOLuWCiz_z8fGZasSDde2tc`
- A GitHub Actions secret `VERCEL_REVALIDATE_SECRET` for cache busting
- A `website-revalidate.yml` workflow that calls `/api/revalidate` after each daily scrape

---

## Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Styling**: Tailwind CSS
- **Charts**: Recharts
- **Data**: Google Sheets API v4 (via `googleapis` npm package — already in repo dependencies)
- **Deployment**: Vercel (set root directory to `/website` in Vercel project settings)

---

## Project Structure

Create a `/website/` folder in the repo root:

```
/website/
  package.json
  next.config.ts
  tailwind.config.ts
  tsconfig.json
  .env.local              ← local dev only, never commit
  src/
    app/
      page.tsx            ← Today's dashboard (default)
      trends/
        page.tsx          ← Historical trend charts
      layout.tsx
      globals.css
    components/
      KPICard.tsx
      TodayTable.tsx
      FilterBar.tsx
      TrendLineChart.tsx
      WorseneImprovedChart.tsx
      StateBadge.tsx
      HRTvsTRTTable.tsx
    lib/
      sheets.ts           ← All Google Sheets fetching logic
      parseData.ts        ← Data transformation helpers
    types.ts
    api/
      revalidate/
        route.ts          ← POST /api/revalidate endpoint
      data/
        route.ts          ← GET /api/data (fetches from Sheets, cached)
```

---

## Environment Variables

Add these to Vercel project settings (Environment Variables) AND to `/website/.env.local` for local dev:

```
GOOGLE_SHEETS_CREDENTIALS=<paste the full service account JSON, single line>
GOOGLE_SHEET_ID=1vOXJEegJHJizatcXErv_dOLuWCiz_z8fGZasSDde2tc
REVALIDATE_SECRET=<same value as VERCEL_REVALIDATE_SECRET in GitHub secrets>
```

---

## Google Sheets Structure

The spreadsheet has many tabs. The relevant ones are:

**Daily Results tabs** — named like `Results 02-20-2026 06:10:09 EST`
Each tab has these columns:
- `A`: Category (HRT / TRT / Provider)
- `B`: Location (state name, blank for providers)
- `C`: Name (e.g. "HRT Arizona", "Provider: Ashley Escoe")
- `D`: URL
- `E`: Days Out (number, 0 = today available)
- `F`: Availability (icon, ignore)
- `G`: Score (0–100)
- `H`: Change (text like "Stable", "Worsened (1d worse)", "Improved (1d better)")
- `I`: First Available Date
- `J`: Scraped At

**Summary tab** — named `Summary` — contains pre-computed stats (lowest/highest wait states). Read this for the KPI summary cards.

---

## Data Fetching Strategy (`/website/src/lib/sheets.ts`)

```typescript
// Use ISR — cache for 1 hour, revalidate on demand via /api/revalidate
export const revalidate = 3600;

// 1. Authenticate using service account from env
// 2. Get spreadsheet metadata to find all tabs
// 3. Find the most recent "Results" tab by parsing date from tab name (MM-DD-YYYY format)
// 4. Fetch last 30 "Results" tabs for trend data (one per day)
// 5. Parse and return structured data
```

Tab name date parsing: tabs are named `Results MM-DD-YYYY HH:MM:SS EST`. Extract the date with:
```typescript
const match = tabName.match(/Results (\d{2})-(\d{2})-(\d{4})/);
// gives month, day, year
```

Sort tabs descending (newest first) and take the top 30 for trends.

---

## TypeScript Types (`/website/src/types.ts`)

```typescript
export interface AvailabilityEntry {
  category: 'HRT' | 'TRT' | 'Provider';
  location: string;       // state name, empty for providers
  name: string;           // e.g. "HRT Arizona"
  url: string;
  daysOut: number;        // 0 = today, 1+ = days ahead
  score: number;          // 0-100
  change: string;         // "Stable" | "Worsened..." | "Improved..."
  firstAvailable: string; // date string
  scrapedAt: string;
}

export interface DailySnapshot {
  date: string;           // YYYY-MM-DD
  tabName: string;
  entries: AvailabilityEntry[];
}

export interface TrendPoint {
  date: string;
  avgDaysOut_HRT: number;
  avgDaysOut_TRT: number;
  avgDaysOut_Provider: number;
  pctAvailableToday: number;  // % with daysOut === 0
  worsened: number;
  improved: number;
  stable: number;
}
```

---

## Pages

### Page 1: Today's Dashboard (`/`)

Fetches only the most recent Results tab.

**Layout (top to bottom):**

1. **Header bar**: "Oncehub Availability Dashboard" + last updated timestamp + "Today: Feb 20, 2026"

2. **KPI Cards row (4 cards)**:
   - Total Links Scraped (e.g. 66)
   - % Available Today (daysOut === 0)
   - Avg Days Out (overall)
   - Avg Days Out — States Only (excludes providers)

3. **Category Breakdown (3 side-by-side cards)**:
   - HRT | TRT | Provider
   - Each shows: Avg Days Out / Count at 0 days / Count at 1-3 days

4. **HRT vs TRT State Comparison Table**:
   - Only show states that have BOTH an HRT and TRT entry
   - Columns: State | HRT Days Out | TRT Days Out | Difference
   - Color code each Days Out cell: 🟢 0 days / 🟡 1-2 days / 🔴 3+ days
   - Sort by Difference descending (biggest gap first)

5. **Filter Bar**: Toggle buttons — All / HRT / TRT / Provider

6. **Full Data Table** (filtered by the toggle above):
   - Columns: Name | Type | Location | Days Out | Score | Change | First Available
   - Color-coded "Days Out" pill: green/yellow/red
   - Color-coded "Change" badge: gray=Stable, red=Worsened, green=Improved
   - Sortable columns (click header)

---

### Page 2: Trends (`/trends`)

Fetches last 30 daily snapshots.

**Layout (top to bottom):**

1. **Line Chart — Avg Wait Time Over Time**:
   - X axis: Date (last 30 days)
   - Y axis: Average days out (0–5 range typical)
   - 3 lines: HRT (blue #3b82f6), TRT (emerald #10b981), Provider (purple #8b5cf6)
   - Use Recharts `LineChart` with `ResponsiveContainer`
   - Add a reference line at Y=0 labeled "Available Today"

2. **Bar Chart — Daily Change Breakdown**:
   - X axis: Date (last 14 days)
   - Y axis: Count of entries
   - Stacked bars: Worsened (red), Improved (green), Stable (gray)
   - Derive from the `change` field in each snapshot
   - Use Recharts `BarChart` with `stackId="a"`

3. **Line Chart — % Available Today**:
   - X axis: Date (last 30 days)
   - Y axis: Percentage (0–100%)
   - Single line showing % of all entries where daysOut === 0

---

## API Routes

### `/api/data` (GET)
Server-side route that fetches from Google Sheets and returns JSON.
Cache with `next: { revalidate: 3600 }` on the fetch.

Returns:
```typescript
{
  today: AvailabilityEntry[];    // most recent tab
  snapshots: DailySnapshot[];    // last 30 days for trends
  lastUpdated: string;           // ISO datetime of most recent scrape
}
```

### `/api/revalidate` (POST)
Called by GitHub Actions after each daily scrape to bust the cache.

```typescript
// route.ts
import { revalidatePath } from 'next/cache';

export async function POST(request: Request) {
  const { searchParams } = new URL(request.url);
  const secret = searchParams.get('secret');
  
  if (secret !== process.env.REVALIDATE_SECRET) {
    return Response.json({ error: 'Invalid secret' }, { status: 401 });
  }
  
  revalidatePath('/');
  revalidatePath('/trends');
  return Response.json({ revalidated: true, timestamp: new Date().toISOString() });
}
```

---

## Visual Design

**Color palette:**
- Background: `#0f172a` (dark navy)
- Card surface: `#1e293b`
- Border: `#334155`
- Text primary: `#f1f5f9`
- Text muted: `#94a3b8`
- Accent blue: `#3b82f6`
- Green (good): `#22c55e`
- Yellow (warning): `#eab308`
- Red (bad): `#ef4444`

**Status color logic for Days Out:**
- 0 days → green pill
- 1-2 days → yellow pill
- 3+ days → red pill

**Change badge colors:**
- "Stable" → gray
- Contains "Worsened" → red
- Contains "Improved" → green

**Overall aesthetic**: Clean dark dashboard. Think Linear.app or Vercel's own dashboard. Cards with subtle borders, no heavy shadows.

---

## Vercel Configuration

In `/website/next.config.ts`:
```typescript
const nextConfig = {
  // No special config needed — standard Next.js App Router setup
};
export default nextConfig;
```

**In Vercel project settings:**
- Root Directory: `website`
- Framework Preset: Next.js
- Build Command: `npm run build` (default)
- Output Directory: `.next` (default)

**Environment variables to add in Vercel dashboard:**
- `GOOGLE_SHEETS_CREDENTIALS` — the full service account JSON as a single-line string
- `GOOGLE_SHEET_ID` — `1vOXJEegJHJizatcXErv_dOLuWCiz_z8fGZasSDde2tc`
- `REVALIDATE_SECRET` — same value as `VERCEL_REVALIDATE_SECRET` in GitHub

---

## Local Dev Setup

```bash
cd website
npm install
# create .env.local with the 3 env vars above
npm run dev
# visit http://localhost:3000
```

---

## GitHub Actions: Enable Revalidation

In the existing repo, the `website-revalidate.yml` workflow is already written but disabled. To re-enable it, **uncomment the schedule trigger** in that file. It will call `/api/revalidate?secret=...` after each daily scrape, which tells Vercel to refresh the cached data.

Also: in `daily-scrape.yml`, the `Upload to Google Sheets` step already calls the revalidation endpoint at the end — so the website will update automatically every day when new data is scraped.

---

## Step-by-Step Build Order

1. Scaffold `/website/` with `npx create-next-app@latest website --typescript --tailwind --app --no-src-dir` (then move files into `src/` if preferred)
2. Install `recharts`, `googleapis`, `date-fns`
3. Build `lib/sheets.ts` — auth + fetch most recent tab + fetch 30 tabs for trends
4. Build `types.ts` and `lib/parseData.ts` helpers
5. Build `/api/data/route.ts` returning structured JSON
6. Build `/api/revalidate/route.ts`
7. Build `KPICard.tsx`, `FilterBar.tsx`, `TodayTable.tsx`, `HRTvsTRTTable.tsx`
8. Wire up `app/page.tsx` — Today's Dashboard
9. Build `TrendLineChart.tsx`, `WorseneImprovedChart.tsx`
10. Wire up `app/trends/page.tsx`
11. Polish styling (dark theme, color pills, responsive layout)
12. Deploy to Vercel — set root directory to `website`, add env vars

---

## Key Implementation Notes

- **Do not modify** anything outside of `/website/`. The scraper, GitHub Actions workflows (except re-enabling the revalidation schedule), and root `package.json` stay untouched.
- **Credentials**: `GOOGLE_SHEETS_CREDENTIALS` is a full JSON object. Store it as a single-line JSON string in Vercel env vars. Parse it with `JSON.parse(process.env.GOOGLE_SHEETS_CREDENTIALS!)` in `sheets.ts`.
- **Tab sorting**: Tab names are `Results MM-DD-YYYY HH:MM:SS EST`. When loading 30 days of history, sort descending and take the first 30. Skip tabs named "Summary" or anything without "Results" in the name.
- **Missing data gracefully**: If a day's tab has fewer than 60 rows (partial scrape), still include it — just note the count in the trend.
- **Loading states**: Use React Suspense or simple loading skeletons. The data fetch happens server-side so it should be fast, but add a skeleton for the tables and charts.
- **Score field**: The `score` column (G) is 0–100. Show it as a small badge in the table but don't over-emphasize it.
