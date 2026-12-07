import { format } from "date-fns";
import { CalendarDays, ChevronDown, RotateCcw } from "lucide-react";
import type { DateRange } from "react-day-picker";

import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Checkbox } from "@/components/ui/checkbox";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import {
  DATA_END,
  DATA_START,
  DATE_PRESETS,
  EMPTY_FILTERS,
  fmtInt,
  isFiltered,
  shortDate,
  TOTAL_LABEL_WEB_VERSION,
  type Filters,
} from "@/lib/analytics";
import { cn } from "@/lib/utils";

const OPTIONS = {
  device: ["Android", "iOS", "Web"],
  source: ["Organic Search", "Paid Search", "Paid Social", "Email", "Referral", "Direct", "Unknown"],
  tier: ["Tier 1", "Tier 2", "Tier 3", "Unknown"],
  userType: ["New", "Returning"],
  appVersion: ["5.1", "5.2", TOTAL_LABEL_WEB_VERSION],
};

const toDate = (s: string) => {
  const [y, m, d] = s.split("-").map(Number);
  return new Date(y ?? 1970, (m ?? 1) - 1, d ?? 1);
};
const toStr = (d: Date) => format(d, "yyyy-MM-dd");

function MultiSelect({
  label,
  options,
  selected,
  onChange,
}: {
  label: string;
  options: string[];
  selected: string[];
  onChange: (next: string[]) => void;
}) {
  const summary =
    selected.length === 0 ? "All" : selected.length === 1 ? selected[0] : `${selected.length} selected`;
  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          size="sm"
          className={cn("shrink-0 gap-1.5 font-normal", selected.length > 0 && "border-chart-blue")}
        >
          <span className="text-muted-foreground">{label}:</span>
          <span className="font-medium">{summary}</span>
          <ChevronDown className="size-3.5 text-muted-foreground" />
        </Button>
      </PopoverTrigger>
      <PopoverContent align="start" className="w-56 p-1.5">
        {options.map((o) => (
          <label
            key={o}
            className="flex cursor-pointer items-center gap-2.5 rounded-md px-2 py-1.5 text-sm hover:bg-accent"
          >
            <Checkbox
              checked={selected.includes(o)}
              onCheckedChange={(c) =>
                onChange(c === true ? [...selected, o] : selected.filter((s) => s !== o))
              }
            />
            {o}
          </label>
        ))}
        {selected.length > 0 && (
          <button
            type="button"
            onClick={() => onChange([])}
            className="mt-1 w-full rounded-md px-2 py-1.5 text-left text-xs text-muted-foreground hover:bg-accent"
          >
            Clear selection
          </button>
        )}
      </PopoverContent>
    </Popover>
  );
}

export function FilterBar({
  filters,
  onChange,
  shown,
  total,
}: {
  filters: Filters;
  onChange: (next: Filters) => void;
  shown: number | null;
  total: number | null;
}) {
  const preset = DATE_PRESETS.find((p) => p.from === filters.from && p.to === filters.to);
  const range: DateRange | undefined = filters.from
    ? { from: toDate(filters.from), to: filters.to ? toDate(filters.to) : undefined }
    : undefined;
  const set = <K extends keyof Filters>(key: K, value: Filters[K]) =>
    onChange({ ...filters, [key]: value });

  return (
    <div className="sticky top-0 z-30 border-b bg-background/95 backdrop-blur">
      <div className="mx-auto max-w-7xl px-4 py-3 sm:px-6">
        <div className="-mx-4 flex items-center gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:px-0 lg:flex-wrap lg:overflow-visible lg:pb-0">
          <div
            role="group"
            aria-label="Date range"
            className="flex shrink-0 items-center rounded-lg border bg-card p-0.5"
          >
            {DATE_PRESETS.map((p) => (
              <button
                key={p.id}
                type="button"
                aria-pressed={preset?.id === p.id}
                onClick={() => onChange({ ...filters, from: p.from, to: p.to })}
                className={cn(
                  "whitespace-nowrap rounded-md px-2.5 py-1 text-sm transition-colors",
                  preset?.id === p.id
                    ? "bg-primary font-medium text-primary-foreground"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                {p.label}
              </button>
            ))}
          </div>

          <Popover>
            <PopoverTrigger asChild>
              <Button
                variant="outline"
                size="sm"
                className={cn("shrink-0 gap-1.5 font-normal", !preset && "border-chart-blue")}
              >
                <CalendarDays className="size-3.5 text-muted-foreground" />
                {preset ? (
                  <span className="text-muted-foreground">Custom dates</span>
                ) : (
                  <span className="font-medium">
                    {filters.from ? shortDate(filters.from) : "…"} –{" "}
                    {filters.to ? shortDate(filters.to) : "…"}
                  </span>
                )}
              </Button>
            </PopoverTrigger>
            <PopoverContent align="start" className="w-auto p-0">
              <Calendar
                mode="range"
                selected={range}
                defaultMonth={toDate(filters.from ?? DATA_START)}
                startMonth={toDate(DATA_START)}
                endMonth={toDate(DATA_END)}
                disabled={{ before: toDate(DATA_START), after: toDate(DATA_END) }}
                onSelect={(r) => {
                  if (!r?.from) return onChange({ ...filters, from: null, to: null });
                  onChange({ ...filters, from: toStr(r.from), to: toStr(r.to ?? r.from) });
                }}
              />
            </PopoverContent>
          </Popover>

          <MultiSelect label="Device" options={OPTIONS.device} selected={filters.device} onChange={(v) => set("device", v)} />
          <MultiSelect label="Traffic source" options={OPTIONS.source} selected={filters.source} onChange={(v) => set("source", v)} />
          <MultiSelect label="City tier" options={OPTIONS.tier} selected={filters.tier} onChange={(v) => set("tier", v)} />
          <MultiSelect label="User type" options={OPTIONS.userType} selected={filters.userType} onChange={(v) => set("userType", v)} />
          <MultiSelect label="App version" options={OPTIONS.appVersion} selected={filters.appVersion} onChange={(v) => set("appVersion", v)} />

          <Button
            variant="ghost"
            size="sm"
            className="shrink-0 gap-1.5"
            disabled={!isFiltered(filters)}
            onClick={() => onChange(EMPTY_FILTERS)}
          >
            <RotateCcw className="size-3.5" />
            Reset filters
          </Button>
        </div>
        <p className="mt-2 text-xs text-muted-foreground" aria-live="polite">
          {shown === null || total === null ? (
            "Loading sessions…"
          ) : (
            <>
              Showing <span className="font-semibold text-foreground">{fmtInt(shown)}</span> of{" "}
              {fmtInt(total)} sessions
            </>
          )}
        </p>
      </div>
    </div>
  );
}
