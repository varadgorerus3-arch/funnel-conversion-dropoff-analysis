# Dashboard: ShopKart Funnel Analytics

An interactive dashboard built with [Lovable](https://lovable.dev) from the cleaned dataset.

- **Live app:** see the link in the main [README](../README.md#dashboard)
- **Prompt used to build it:** [`lovable_prompt.md`](lovable_prompt.md). The whole app came from this one prompt, and no fix-ups were needed.
- **Data it loads:** [`dashboard_sessions.csv`](dashboard_sessions.csv) (the cleaned data with only the columns the dashboard needs)

## Stack
React 19 · TypeScript · TanStack Start/Router · Tailwind CSS · shadcn/ui · Recharts · PapaParse

## How it works
The browser loads the CSV once and parses it with PapaParse. Every KPI and chart is then recalculated in memory with `useMemo` whenever a filter changes. There is no backend. Filters are stored in the URL, so a filtered view can be shared.

## Source in this folder (`lovable-src/`)
These are the files written for this project. The rest of the app is standard Lovable / shadcn/ui setup.

| File | What it does |
|---|---|
| `src/lib/analytics.ts` | Pure functions: CSV parsing, filters, KPIs, funnel, segment and channel conversion, payment and shipping analysis, weekly/hourly trends, duration histogram |
| `src/components/dashboard/dashboard.tsx` | Page layout, data loading, loading/empty/error states |
| `src/components/dashboard/filter-bar.tsx` | Sticky filter bar: date presets, custom date range, multi-select filters |
| `src/components/dashboard/kpi-cards.tsx` | 8 KPI cards, each with a tooltip showing its formula |
| `src/components/dashboard/charts.tsx` | One chart card for each of the 7 business questions |
| `src/components/dashboard/insights.tsx` | Insights & Recommendations, plus the data-quality notes |
| `src/routes/index.tsx` | Route and URL-synced filter state |
