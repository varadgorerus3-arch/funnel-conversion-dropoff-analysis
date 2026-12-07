import { useQuery } from "@tanstack/react-query";
import Papa from "papaparse";
import { SearchX } from "lucide-react";
import { useMemo } from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { TooltipProvider } from "@/components/ui/tooltip";
import {
  applyFilters,
  computeKpis,
  EMPTY_FILTERS,
  parseRow,
  type Filters,
  type Session,
} from "@/lib/analytics";

import { Charts, OpportunityChart } from "./charts";
import { FilterBar } from "./filter-bar";
import { DataQualityNotes, Insights } from "./insights";
import { KpiCards } from "./kpi-cards";

async function loadSessions(): Promise<Session[]> {
  const res = await fetch("/data/dashboard_sessions.csv");
  if (!res.ok) throw new Error(`Could not load the data file (${res.status})`);
  const parsed = Papa.parse<Record<string, string>>(await res.text(), {
    header: true,
    skipEmptyLines: true,
  });
  return parsed.data.map(parseRow);
}

function LoadingSkeleton() {
  return (
    <div className="space-y-6" aria-busy="true" aria-label="Loading dashboard">
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        {Array.from({ length: 8 }, (_, i) => (
          <Skeleton key={i} className="h-28 rounded-xl" />
        ))}
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        {Array.from({ length: 4 }, (_, i) => (
          <Skeleton key={i} className="h-96 rounded-xl" />
        ))}
      </div>
    </div>
  );
}

export function Dashboard({
  filters,
  onFiltersChange,
}: {
  filters: Filters;
  onFiltersChange: (next: Filters) => void;
}) {
  const query = useQuery({
    queryKey: ["dashboard-sessions"],
    queryFn: loadSessions,
    staleTime: Infinity,
  });
  const all = query.data;
  const rows = useMemo(() => (all ? applyFilters(all, filters) : []), [all, filters]);
  const kpis = useMemo(() => computeKpis(rows), [rows]);

  return (
    <TooltipProvider delayDuration={100}>
      <div className="min-h-screen bg-background text-foreground">
        <header className="mx-auto max-w-7xl px-4 pb-5 pt-8 sm:px-6 sm:pt-10">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
                ShopKart Funnel Analytics
              </h1>
              <p className="mt-1 text-sm text-muted-foreground sm:text-base">
                Purchase funnel · 5 Oct – 29 Nov 2026
              </p>
            </div>
            <Badge variant="outline" className="w-fit bg-card font-normal text-muted-foreground">
              Data: synthetic portfolio dataset
            </Badge>
          </div>
        </header>

        <FilterBar
          filters={filters}
          onChange={onFiltersChange}
          shown={all ? rows.length : null}
          total={all ? all.length : null}
        />

        <main className="mx-auto max-w-7xl space-y-8 px-4 py-6 sm:px-6 sm:py-8">
          {query.isError ? (
            <div className="rounded-xl border bg-card p-10 text-center">
              <h2 className="text-lg font-semibold">The data didn't load</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Something went wrong while reading the sessions file.
              </p>
              <Button className="mt-4" onClick={() => query.refetch()}>
                Try again
              </Button>
            </div>
          ) : !all ? (
            <LoadingSkeleton />
          ) : rows.length === 0 ? (
            <>
              <div className="rounded-xl border bg-card px-6 py-14 text-center">
                <SearchX className="mx-auto size-10 text-muted-foreground" />
                <h2 className="mt-4 text-lg font-semibold">No sessions match these filters</h2>
                <p className="mx-auto mt-1 max-w-sm text-sm text-muted-foreground">
                  That combination doesn't exist in the data. Try widening the dates or removing a
                  filter.
                </p>
                <Button className="mt-5" onClick={() => onFiltersChange(EMPTY_FILTERS)}>
                  Reset filters
                </Button>
              </div>
              <div className="grid gap-4 lg:grid-cols-2">
                <OpportunityChart />
              </div>
            </>
          ) : (
            <>
              <KpiCards k={kpis} />
              <Charts rows={rows} k={kpis} />
            </>
          )}
          <Insights />
          <DataQualityNotes />
        </main>
      </div>
    </TooltipProvider>
  );
}
