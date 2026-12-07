import { useMemo, useState, type ReactNode } from "react";
import {
  Bar,
  BarChart,
  ComposedChart,
  CartesianGrid,
  Cell,
  LabelList,
  Line,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { useIsMobile } from "@/hooks/use-mobile";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  androidPaymentSuccess,
  byHour,
  byWeek,
  checkoutToPaymentByCartSize,
  computeFunnel,
  conversionBy,
  durationHistogram,
  fmtInr,
  fmtInt,
  fmtMin,
  fmtPct,
  ratio,
  type FunnelStep,
  type HistRow,
  type Kpis,
  type PaymentRow,
  type SegmentRow,
  type Session,
  type ShippingRow,
  type TimeRow,
} from "@/lib/analytics";

const BLUE = "var(--chart-blue)";
const ORANGE = "var(--chart-orange)";
const GREY = "var(--chart-grey)";
const TICK = { fontSize: 12, fill: "var(--muted-foreground)" };
const GRID = "var(--border)";
const CURSOR = { fill: "var(--muted)", opacity: 0.6 };
const pctTick = (v: number) => `${(v * 100).toFixed(0)}%`;
const pctTick1 = (v: number) => `${(v * 100).toFixed(1)}%`;

function ChartCard({
  question,
  takeaway,
  action,
  children,
  className,
}: {
  question: string;
  takeaway: string;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className={`rounded-xl border bg-card p-5 sm:p-6 ${className ?? ""}`}>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <h3 className="text-base font-semibold leading-snug">{question}</h3>
          <p className="mt-1 text-sm text-muted-foreground">{takeaway}</p>
        </div>
        {action ? <div className="shrink-0">{action}</div> : null}
      </div>
      <div className="mt-5">{children}</div>
    </section>
  );
}

function Tip({ title, lines }: { title: string; lines: [string, string][] }) {
  return (
    <div className="rounded-lg border bg-popover px-3 py-2 text-xs shadow-md">
      <p className="font-semibold text-popover-foreground">{title}</p>
      {lines.map(([k, v]) => (
        <p key={k} className="mt-1 flex justify-between gap-4 text-muted-foreground">
          <span>{k}</span>
          <span className="font-medium tabular-nums text-popover-foreground">{v}</span>
        </p>
      ))}
    </div>
  );
}

/** Reads the hovered data row out of a Recharts tooltip payload. */
function hovered<T>(p: {
  active?: boolean | undefined;
  payload?: readonly { payload?: unknown }[] | undefined;
}): T | null {
  if (!p.active) return null;
  return (p.payload?.[0]?.payload as T | undefined) ?? null;
}

/** Bar-end label that never wraps (Recharts wraps default labels to the bar width). */
function RightLabel(p: {
  x?: number | string | undefined;
  y?: number | string | undefined;
  width?: number | string | undefined;
  height?: number | string | undefined;
  value?: number | string | undefined;
}) {
  return (
    <text
      x={Number(p.x ?? 0) + Number(p.width ?? 0) + 6}
      y={Number(p.y ?? 0) + Number(p.height ?? 0) / 2}
      dominantBaseline="central"
      fontSize={12}
      fill="var(--foreground)"
    >
      {p.value}
    </text>
  );
}

function Legend({ items }: { items: { color: string; label: string }[] }) {
  return (
    <ul className="mb-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
      {items.map((i) => (
        <li key={i.label} className="flex items-center gap-1.5">
          <span className="size-2.5 shrink-0 rounded-sm" style={{ backgroundColor: i.color }} />
          {i.label}
        </li>
      ))}
    </ul>
  );
}

function SubTitle({ children }: { children: ReactNode }) {
  return <p className="mb-2 text-sm font-medium">{children}</p>;
}

/* ---------- Q1 ---------- */
function FunnelChart({ k }: { k: Kpis }) {
  const mobile = useIsMobile();
  const data = useMemo(
    () =>
      computeFunnel(k).map((s) => ({
        ...s,
        label:
          s.ofPrevious === null
            ? fmtInt(s.count)
            : `${fmtInt(s.count)} · ${fmtPct(s.ofPrevious)}${mobile ? "" : " of previous step"}`,
      })),
    [k, mobile],
  );
  const leak = data.find((s) => s.isLeak);
  const leakPrev = leak ? data[data.indexOf(leak) - 1] : undefined;
  return (
    <ChartCard
      question="Where is the biggest leak?"
      takeaway={
        leak && leakPrev
          ? `${leakPrev.step} → ${leak.step} is the weakest step: only ${fmtPct(leak.ofPrevious)} continue.`
          : "Not enough sessions to find a leak."
      }
    >
      <ResponsiveContainer width="100%" height={300}>
        <BarChart data={data} layout="vertical" margin={{ top: 0, right: mobile ? 104 : 196, bottom: 0, left: 0 }}>
          <CartesianGrid horizontal={false} stroke={GRID} />
          <XAxis type="number" tick={TICK} tickFormatter={fmtInt} axisLine={false} tickLine={false} />
          <YAxis type="category" dataKey="step" width={mobile ? 76 : 92} tick={TICK} axisLine={false} tickLine={false} />
          <Tooltip
            cursor={CURSOR}
            content={(p) => {
              const d = hovered<FunnelStep>(p);
              return d ? (
                <Tip
                  title={d.step}
                  lines={[
                    ["Sessions", fmtInt(d.count)],
                    ["% of previous step", fmtPct(d.ofPrevious)],
                    ["% of all visits", fmtPct(ratio(d.count, k.sessions))],
                  ]}
                />
              ) : null;
            }}
          />
          <Bar dataKey="count" radius={[0, 4, 4, 0]} isAnimationActive={false}>
            {data.map((d) => (
              <Cell key={d.step} fill={d.isLeak ? ORANGE : BLUE} />
            ))}
            <LabelList dataKey="label" content={RightLabel} />
          </Bar>
        </BarChart>
      </ResponsiveContainer>
      <p className="mt-2 text-xs text-muted-foreground">
        Each bar shows sessions reaching the step and the share of the previous step that continued.
      </p>
    </ChartCard>
  );
}

/* ---------- Q2 ---------- */
const SEGMENTS = {
  device: { label: "Device", key: (r: Session) => r.device },
  userType: { label: "User type", key: (r: Session) => r.userType },
  tier: { label: "City tier", key: (r: Session) => r.tier },
} as const;
type SegmentId = keyof typeof SEGMENTS;

function SegmentChart({ rows, k }: { rows: Session[]; k: Kpis }) {
  const [seg, setSeg] = useState<SegmentId>("device");
  const data = useMemo(
    () => conversionBy(rows, SEGMENTS[seg].key).sort((a, b) => a.name.localeCompare(b.name)),
    [rows, seg],
  );
  const overall = k.conversion ?? 0;
  const worst = [...data].sort((a, b) => a.conversion - b.conversion)[0];
  return (
    <ChartCard
      question="Who drops off?"
      takeaway={
        worst
          ? `${worst.name} converts lowest at ${fmtPct(worst.conversion)}, against ${fmtPct(overall)} overall.`
          : "No sessions in this view."
      }
      action={
        <Tabs value={seg} onValueChange={(v) => setSeg(v as SegmentId)}>
          <TabsList>
            {(Object.keys(SEGMENTS) as SegmentId[]).map((id) => (
              <TabsTrigger key={id} value={id}>
                {SEGMENTS[id].label}
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>
      }
    >
      <ResponsiveContainer width="100%" height={300}>
        <BarChart data={data} margin={{ top: 20, right: 84, bottom: 0, left: 0 }}>
          <CartesianGrid vertical={false} stroke={GRID} />
          <XAxis dataKey="name" tick={TICK} axisLine={false} tickLine={false} />
          <YAxis tick={TICK} tickFormatter={pctTick1} width={48} axisLine={false} tickLine={false} />
          <Tooltip cursor={CURSOR} content={(p) => <SegmentTip row={hovered<SegmentRow>(p)} />} />
          <Bar dataKey="conversion" fill={BLUE} radius={[4, 4, 0, 0]} maxBarSize={72} isAnimationActive={false}>
            <LabelList dataKey="conversion" position="top" formatter={(v: number) => fmtPct(v)} fontSize={12} fill="var(--foreground)" />
          </Bar>
          <ReferenceLine
            y={overall}
            stroke="var(--muted-foreground)"
            strokeDasharray="5 4"
            label={{ value: `Overall ${fmtPct(overall)}`, position: "right", fontSize: 11, fill: "var(--muted-foreground)" }}
          />
        </BarChart>
      </ResponsiveContainer>
    </ChartCard>
  );
}

function SegmentTip({ row }: { row: SegmentRow | null }) {
  return row ? (
    <Tip
      title={row.name}
      lines={[
        ["Conversion", fmtPct(row.conversion)],
        ["Sessions", `${fmtInt(row.sessions)} (${fmtPct(row.share)})`],
        ["Orders", fmtInt(row.orders)],
      ]}
    />
  ) : null;
}

/* ---------- Q3 ---------- */
function ChannelChart({ rows }: { rows: Session[] }) {
  const data = useMemo(
    () => conversionBy(rows, (r) => r.source).sort((a, b) => b.conversion - a.conversion),
    [rows],
  );
  const ps = data.find((d) => d.name === "Paid Social");
  const others = data.filter((d) => d.name !== "Paid Social");
  const otherConv = ratio(
    others.reduce((s, d) => s + d.orders, 0),
    others.reduce((s, d) => s + d.sessions, 0),
  );
  const height = Math.max(160, data.length * 38 + 30);
  const chart = (dataKey: "sessions" | "conversion") => (
    <ResponsiveContainer width="100%" height={height}>
      <BarChart data={data} layout="vertical" margin={{ top: 0, right: 56, bottom: 0, left: 0 }}>
        <CartesianGrid horizontal={false} stroke={GRID} />
        <XAxis
          type="number"
          tick={TICK}
          tickFormatter={dataKey === "sessions" ? fmtInt : pctTick1}
          axisLine={false}
          tickLine={false}
        />
        <YAxis type="category" dataKey="name" width={104} tick={TICK} axisLine={false} tickLine={false} />
        <Tooltip cursor={CURSOR} content={(p) => <SegmentTip row={hovered<SegmentRow>(p)} />} />
        <Bar dataKey={dataKey} radius={[0, 4, 4, 0]} isAnimationActive={false}>
          {data.map((d) => (
            <Cell key={d.name} fill={d.name === "Paid Social" ? ORANGE : BLUE} />
          ))}
          <LabelList
            dataKey={dataKey}
            position="right"
            formatter={(v: number) => (dataKey === "sessions" ? fmtInt(v) : fmtPct(v))}
            fontSize={12}
            fill="var(--foreground)"
          />
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
  return (
    <ChartCard
      className="lg:col-span-2"
      question="Which channels bring buyers?"
      takeaway={
        ps && otherConv !== null
          ? `Paid Social brings ${fmtPct(ps.share)} of sessions but converts at ${fmtPct(ps.conversion)}, against ${fmtPct(otherConv)} for all other channels.`
          : "Channels ranked by how often a session ends in an order."
      }
    >
      <div className="grid gap-6 md:grid-cols-2">
        <div>
          <SubTitle>Sessions by source</SubTitle>
          {chart("sessions")}
        </div>
        <div>
          <SubTitle>Conversion by source</SubTitle>
          {chart("conversion")}
        </div>
      </div>
    </ChartCard>
  );
}

/* ---------- Q4 ---------- */
function CheckoutPaymentChart({ rows }: { rows: Session[] }) {
  const pay = useMemo(() => androidPaymentSuccess(rows), [rows]);
  const ship = useMemo(() => checkoutToPaymentByCartSize(rows), [rows]);
  const upi = pay.find((p) => p.method === "UPI");
  const parts: string[] = [];
  if (upi && upi.v51 !== null && upi.v52 !== null)
    parts.push(`Android UPI success is ${fmtPct(upi.v51)} on v5.1 and ${fmtPct(upi.v52)} on v5.2`);
  const [small, big] = ship;
  if (small && big && small.rate !== null && big.rate !== null)
    parts.push(`${fmtPct(small.rate)} of small carts reach payment vs ${fmtPct(big.rate)} with free shipping`);
  const hasPay = pay.some((p) => p.n51 + p.n52 > 0);
  const hasShip = ship.some((s) => s.checkouts > 0);
  return (
    <ChartCard
      className="lg:col-span-2"
      question="Is checkout or payment the problem?"
      takeaway={parts.length > 0 ? `${parts.join("; ")}.` : "No checkouts or payments in this view."}
    >
      <div className="grid gap-6 md:grid-cols-2">
        <div>
          <SubTitle>Payment success by method · Android sessions only</SubTitle>
          <Legend
            items={[
              { color: GREY, label: "v5.1" },
              { color: BLUE, label: "v5.2" },
              { color: ORANGE, label: "v5.2 UPI" },
            ]}
          />
          {hasPay ? (
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={pay} margin={{ top: 20, right: 8, bottom: 0, left: 0 }} barGap={4}>
                <CartesianGrid vertical={false} stroke={GRID} />
                <XAxis dataKey="method" tick={TICK} axisLine={false} tickLine={false} />
                <YAxis domain={[0, 1]} tick={TICK} tickFormatter={pctTick} width={44} axisLine={false} tickLine={false} />
                <Tooltip
                  cursor={CURSOR}
                  content={(p) => {
                    const d = hovered<PaymentRow>(p);
                    return d ? (
                      <Tip
                        title={`${d.method} · Android`}
                        lines={[
                          ["v5.1 success", `${fmtPct(d.v51)} (${fmtInt(d.n51)} attempts)`],
                          ["v5.2 success", `${fmtPct(d.v52)} (${fmtInt(d.n52)} attempts)`],
                        ]}
                      />
                    ) : null;
                  }}
                />
                <Bar dataKey="v51" fill={GREY} radius={[4, 4, 0, 0]} maxBarSize={36} isAnimationActive={false}>
                  <LabelList dataKey="v51" position="top" formatter={(v: number | null) => (v === null ? "" : pctTick(v))} fontSize={11} fill="var(--muted-foreground)" />
                </Bar>
                <Bar dataKey="v52" radius={[4, 4, 0, 0]} maxBarSize={36} isAnimationActive={false}>
                  {pay.map((d) => (
                    <Cell key={d.method} fill={d.method === "UPI" ? ORANGE : BLUE} />
                  ))}
                  <LabelList dataKey="v52" position="top" formatter={(v: number | null) => (v === null ? "" : pctTick(v))} fontSize={11} fill="var(--foreground)" />
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <MiniEmpty>No Android payment attempts in this view.</MiniEmpty>
          )}
        </div>
        <div>
          <SubTitle>Checkout → Payment rate by cart size</SubTitle>
          <Legend
            items={[
              { color: ORANGE, label: "Pays ₹79 shipping" },
              { color: BLUE, label: "Free shipping" },
            ]}
          />
          {hasShip ? (
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={ship} margin={{ top: 20, right: 8, bottom: 0, left: 0 }}>
                <CartesianGrid vertical={false} stroke={GRID} />
                <XAxis dataKey="name" tick={TICK} axisLine={false} tickLine={false} />
                <YAxis domain={[0, 1]} tick={TICK} tickFormatter={pctTick} width={44} axisLine={false} tickLine={false} />
                <Tooltip
                  cursor={CURSOR}
                  content={(p) => {
                    const d = hovered<ShippingRow>(p);
                    return d ? (
                      <Tip
                        title={d.name}
                        lines={[
                          ["Checkout → Payment", fmtPct(d.rate)],
                          ["Checkouts started", fmtInt(d.checkouts)],
                          ["Payment attempts", fmtInt(d.payments)],
                        ]}
                      />
                    ) : null;
                  }}
                />
                <Bar dataKey="rate" radius={[4, 4, 0, 0]} maxBarSize={96} isAnimationActive={false}>
                  {ship.map((d) => (
                    <Cell key={d.name} fill={d.paysFee ? ORANGE : BLUE} />
                  ))}
                  <LabelList dataKey="rate" position="top" formatter={(v: number | null) => fmtPct(v)} fontSize={12} fill="var(--foreground)" />
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <MiniEmpty>No checkouts in this view.</MiniEmpty>
          )}
        </div>
      </div>
    </ChartCard>
  );
}

function MiniEmpty({ children }: { children: ReactNode }) {
  return (
    <div className="flex h-[260px] items-center justify-center rounded-lg border border-dashed text-sm text-muted-foreground">
      {children}
    </div>
  );
}

/* ---------- Q5 ---------- */
function TimeChart({ rows }: { rows: Session[] }) {
  const [mode, setMode] = useState<"week" | "hour">("week");
  const data = useMemo(() => (mode === "week" ? byWeek(rows) : byHour(rows)), [rows, mode]);
  const sale = data.find((d) => d.highlight);
  const peak = [...data].sort((a, b) => b.sessions - a.sessions)[0];
  const takeaway =
    mode === "week"
      ? sale
        ? `Diwali week (2 Nov) brought ${fmtInt(sale.sessions)} sessions, converting at ${fmtPct(sale.conversion)}.`
        : "Weekly traffic and conversion for the selected dates."
      : peak
        ? `Traffic peaks at ${peak.label} with ${fmtInt(peak.sessions)} sessions, converting at ${fmtPct(peak.conversion)}.`
        : "Traffic and conversion by hour of day.";
  const tip = (p: Parameters<typeof hovered>[0]) => {
    const d = hovered<TimeRow>(p);
    return d ? (
      <Tip
        title={mode === "week" ? `Week of ${d.label}` : d.label}
        lines={[
          ["Sessions", fmtInt(d.sessions)],
          ["Orders", fmtInt(d.orders)],
          ["Conversion", fmtPct(d.conversion)],
        ]}
      />
    ) : null;
  };
  const noun = mode === "week" ? "Weekly" : "Hourly";
  return (
    <ChartCard
      question="When do people drop?"
      takeaway={takeaway}
      action={
        <Tabs value={mode} onValueChange={(v) => setMode(v === "hour" ? "hour" : "week")}>
          <TabsList>
            <TabsTrigger value="week">Week</TabsTrigger>
            <TabsTrigger value="hour">Hour of day</TabsTrigger>
          </TabsList>
        </Tabs>
      }
    >
      <SubTitle>{noun} sessions</SubTitle>
      <ResponsiveContainer width="100%" height={170}>
        <BarChart data={data} syncId="q5" margin={{ top: 4, right: 8, bottom: 0, left: 0 }}>
          <CartesianGrid vertical={false} stroke={GRID} />
          <XAxis dataKey="label" tick={false} axisLine={false} tickLine={false} height={4} />
          <YAxis tick={TICK} tickFormatter={fmtInt} width={52} axisLine={false} tickLine={false} />
          <Tooltip cursor={CURSOR} content={tip} />
          <Bar dataKey="sessions" radius={[3, 3, 0, 0]} isAnimationActive={false}>
            {data.map((d) => (
              <Cell key={d.key} fill={d.highlight ? ORANGE : BLUE} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
      <div className="mt-4">
        <SubTitle>{noun} conversion rate</SubTitle>
      </div>
      <ResponsiveContainer width="100%" height={170}>
        <ComposedChart data={data} syncId="q5" margin={{ top: 4, right: 8, bottom: 0, left: 0 }}>
          <CartesianGrid vertical={false} stroke={GRID} />
          <XAxis
            dataKey="label"
            tick={TICK}
            axisLine={false}
            tickLine={false}
            interval={mode === "hour" ? 2 : 0}
          />
          <YAxis tick={TICK} tickFormatter={pctTick1} width={52} axisLine={false} tickLine={false} domain={[0, "auto"]} />
          <Tooltip cursor={CURSOR} content={tip} />
          {/* Invisible bars give this chart the same band scale as the one above, so points line up. */}
          <Bar dataKey="conversion" fill="transparent" isAnimationActive={false} />
          <Line dataKey="conversion" stroke={BLUE} strokeWidth={2} dot={{ r: 3, fill: BLUE }} isAnimationActive={false} />
        </ComposedChart>
      </ResponsiveContainer>
    </ChartCard>
  );
}

/* ---------- Q6 ---------- */
function DurationChart({ rows }: { rows: Session[] }) {
  const h = useMemo(() => durationHistogram(rows), [rows]);
  return (
    <ChartCard
      question="How fast do buyers move?"
      takeaway={
        h.buyersMedian !== null && h.abandonersMedian !== null
          ? `Buyers spend a median ${fmtMin(h.buyersMedian)}, against ${fmtMin(h.abandonersMedian)} for shoppers who left a cart behind.`
          : "Session length for buyers and for shoppers who left a cart behind."
      }
    >
      <Legend
        items={[
          { color: BLUE, label: `Buyers · median ${fmtMin(h.buyersMedian)}` },
          { color: GREY, label: `Added to cart, didn't buy · median ${fmtMin(h.abandonersMedian)}` },
        ]}
      />
      <ResponsiveContainer width="100%" height={320}>
        <BarChart data={h.bins} barCategoryGap={1} margin={{ top: 4, right: 8, bottom: 16, left: 0 }}>
          <CartesianGrid vertical={false} stroke={GRID} />
          <XAxis
            xAxisId="a"
            dataKey="start"
            tick={TICK}
            interval={1}
            axisLine={false}
            tickLine={false}
            label={{ value: "Session length (minutes, 2-minute bins)", position: "insideBottom", offset: -10, fontSize: 12, fill: "var(--muted-foreground)" }}
          />
          <XAxis xAxisId="b" dataKey="start" hide />
          <YAxis tick={TICK} tickFormatter={pctTick} width={44} axisLine={false} tickLine={false} />
          <Tooltip
            cursor={CURSOR}
            content={(p) => {
              const d = hovered<HistRow>(p);
              return d ? (
                <Tip
                  title={d.label}
                  lines={[
                    ["Buyers", `${fmtPct(d.buyers)} (${fmtInt(d.buyersN)})`],
                    ["Didn't buy", `${fmtPct(d.abandoners)} (${fmtInt(d.abandonersN)})`],
                  ]}
                />
              ) : null;
            }}
          />
          <Bar xAxisId="a" dataKey="abandoners" fill={GREY} fillOpacity={0.75} isAnimationActive={false} />
          <Bar xAxisId="b" dataKey="buyers" fill={BLUE} fillOpacity={0.65} isAnimationActive={false} />
        </BarChart>
      </ResponsiveContainer>
      <p className="mt-1 text-xs text-muted-foreground">
        Bars show the share of each group, so the two shapes compare directly ({fmtInt(h.buyersCount)}{" "}
        buyers, {fmtInt(h.abandonersCount)} cart abandoners).
      </p>
    </ChartCard>
  );
}

/* ---------- Q7 (static) ---------- */
const OPPORTUNITIES = [
  { name: "Improve Paid Social targeting", value: 40300, first: false },
  { name: "Fix Android v5.2 UPI bug", value: 26600, first: true },
  { name: "Fix shipping-fee surprise", value: 6000, first: false },
].map((o) => ({ ...o, label: o.first ? `${fmtInr(o.value)} · Do first` : fmtInr(o.value) }));

export function OpportunityChart() {
  return (
    <ChartCard
      className="lg:col-span-2"
      question="What is the drop-off worth?"
      takeaway="Estimated extra revenue per month from each fix. Fixed estimates, not affected by the filters."
    >
      <ResponsiveContainer width="100%" height={200}>
        <BarChart data={OPPORTUNITIES} layout="vertical" margin={{ top: 0, right: 130, bottom: 0, left: 0 }}>
          <CartesianGrid horizontal={false} stroke={GRID} />
          <XAxis type="number" tick={TICK} tickFormatter={(v: number) => fmtInr(v)} axisLine={false} tickLine={false} />
          <YAxis type="category" dataKey="name" width={128} tick={TICK} axisLine={false} tickLine={false} />
          <Tooltip
            cursor={CURSOR}
            content={(p) => {
              const d = hovered<(typeof OPPORTUNITIES)[number]>(p);
              return d ? (
                <Tip title={d.name} lines={[["Est. extra revenue / month", fmtInr(d.value)]]} />
              ) : null;
            }}
          />
          <Bar dataKey="value" radius={[0, 4, 4, 0]} maxBarSize={36} isAnimationActive={false}>
            {OPPORTUNITIES.map((d) => (
              <Cell key={d.name} fill={d.first ? ORANGE : BLUE} />
            ))}
            <LabelList dataKey="label" content={RightLabel} />
          </Bar>
        </BarChart>
      </ResponsiveContainer>
      <p className="mt-4 rounded-lg bg-muted px-4 py-3 text-sm">
        Together ≈ ₹73k/month, +0.7 pp conversion (2.6% → ~3.3%), beating the 3.0% goal.
      </p>
    </ChartCard>
  );
}

export function Charts({ rows, k }: { rows: Session[]; k: Kpis }) {
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <FunnelChart k={k} />
      <SegmentChart rows={rows} k={k} />
      <ChannelChart rows={rows} />
      <CheckoutPaymentChart rows={rows} />
      <TimeChart rows={rows} />
      <DurationChart rows={rows} />
      <OpportunityChart />
    </div>
  );
}
