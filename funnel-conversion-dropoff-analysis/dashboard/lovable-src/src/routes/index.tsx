import { createFileRoute } from "@tanstack/react-router";
import { useCallback, useMemo } from "react";

import { Dashboard } from "@/components/dashboard/dashboard";
import type { Filters } from "@/lib/analytics";

// Filters live in the URL so a filtered view can be shared or reloaded.
interface DashboardSearch {
  from?: string;
  to?: string;
  device?: string[];
  source?: string[];
  tier?: string[];
  user?: string[];
  version?: string[];
}

const LIST_KEYS = ["device", "source", "tier", "user", "version"] as const;
const isDate = (v: unknown): v is string => typeof v === "string" && /^\d{4}-\d{2}-\d{2}$/.test(v);
const list = (v: unknown): string[] =>
  Array.isArray(v) ? v.filter((x): x is string => typeof x === "string") : [];

function validateSearch(search: Record<string, unknown>): DashboardSearch {
  const out: DashboardSearch = {};
  const from = search["from"];
  const to = search["to"];
  if (isDate(from)) out.from = from;
  if (isDate(to)) out.to = to;
  for (const key of LIST_KEYS) {
    const values = list(search[key]);
    if (values.length > 0) out[key] = values;
  }
  return out;
}

const TITLE = "ShopKart Funnel Analytics — Purchase funnel dashboard";
const DESCRIPTION =
  "Explore 20,000 ShopKart shopping sessions: where shoppers drop off, which channels bring buyers, and what fixing each leak is worth.";

export const Route = createFileRoute("/")({
  validateSearch,
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  const search = Route.useSearch();
  const navigate = Route.useNavigate();

  const filters = useMemo<Filters>(
    () => ({
      from: search.from ?? null,
      to: search.to ?? null,
      device: search.device ?? [],
      source: search.source ?? [],
      tier: search.tier ?? [],
      userType: search.user ?? [],
      appVersion: search.version ?? [],
    }),
    [search],
  );

  const setFilters = useCallback(
    (f: Filters) => {
      const next: DashboardSearch = {};
      if (f.from) next.from = f.from;
      if (f.to) next.to = f.to;
      if (f.device.length) next.device = f.device;
      if (f.source.length) next.source = f.source;
      if (f.tier.length) next.tier = f.tier;
      if (f.userType.length) next.user = f.userType;
      if (f.appVersion.length) next.version = f.appVersion;
      void navigate({ to: ".", search: next, replace: true, resetScroll: false });
    },
    [navigate],
  );

  return <Dashboard filters={filters} onFiltersChange={setFilters} />;
}
