// Pure data helpers for the ShopKart funnel dashboard. No React, no I/O.

export const TOTAL_LABEL_WEB_VERSION = "Web (no app)";
export const DATA_START = "2026-10-05";
export const DATA_END = "2026-11-29";
export const SALE_START = "2026-11-02";
export const SALE_END = "2026-11-08";
export const FREE_SHIPPING_THRESHOLD = 499;

export interface Session {
  date: string;
  hour: number;
  userType: string;
  device: string;
  appVersion: string;
  source: string;
  tier: string;
  viewed: boolean;
  cart: boolean;
  checkout: boolean;
  payment: boolean;
  order: boolean;
  cartValue: number | null;
  shippingFee: number | null;
  paymentMethod: string;
  duration: number | null;
}

export interface Filters {
  from: string | null;
  to: string | null;
  device: string[];
  source: string[];
  tier: string[];
  userType: string[];
  appVersion: string[];
}

export const EMPTY_FILTERS: Filters = {
  from: null,
  to: null,
  device: [],
  source: [],
  tier: [],
  userType: [],
  appVersion: [],
};

export const DATE_PRESETS = [
  { id: "all", label: "All", from: null, to: null },
  { id: "before", label: "Before Diwali sale", from: DATA_START, to: "2026-11-01" },
  { id: "sale", label: "Diwali sale week 2–8 Nov", from: SALE_START, to: SALE_END },
  { id: "after", label: "After sale", from: "2026-11-09", to: DATA_END },
] as const;

const num = (v: string | undefined): number | null => {
  if (v === undefined || v.trim() === "") return null;
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
};
const flag = (v: string | undefined) => v?.trim() === "1";
const text = (v: string | undefined) => (v ?? "").trim();

export function parseRow(r: Record<string, string | undefined>): Session {
  return {
    date: text(r["date"]),
    hour: num(r["hour"]) ?? 0,
    userType: text(r["user_type"]),
    device: text(r["device"]),
    appVersion: text(r["app_version"]) || TOTAL_LABEL_WEB_VERSION,
    source: text(r["traffic_source"]),
    tier: text(r["city_tier"]),
    viewed: flag(r["viewed_product"]),
    cart: flag(r["added_to_cart"]),
    checkout: flag(r["started_checkout"]),
    payment: flag(r["attempted_payment"]),
    order: flag(r["order_placed"]),
    cartValue: num(r["cart_value_inr"]),
    shippingFee: num(r["shipping_fee_inr"]),
    paymentMethod: text(r["payment_method"]),
    duration: num(r["session_duration_min"]),
  };
}

const pass = (selected: string[], value: string) =>
  selected.length === 0 || selected.includes(value);

export function applyFilters(rows: Session[], f: Filters): Session[] {
  return rows.filter(
    (r) =>
      (f.from === null || r.date >= f.from) &&
      (f.to === null || r.date <= f.to) &&
      pass(f.device, r.device) &&
      pass(f.source, r.source) &&
      pass(f.tier, r.tier) &&
      pass(f.userType, r.userType) &&
      pass(f.appVersion, r.appVersion),
  );
}

export function isFiltered(f: Filters): boolean {
  return (
    f.from !== null ||
    f.to !== null ||
    f.device.length + f.source.length + f.tier.length + f.userType.length + f.appVersion.length > 0
  );
}

/** Safe ratio: null when the denominator is zero. */
export const ratio = (a: number, b: number): number | null => (b > 0 ? a / b : null);

export interface Kpis {
  sessions: number;
  views: number;
  carts: number;
  checkouts: number;
  payments: number;
  orders: number;
  revenue: number;
  conversion: number | null;
  aov: number | null;
  cartAbandonment: number | null;
  checkoutToPayment: number | null;
  paymentSuccess: number | null;
}

export function computeKpis(rows: Session[]): Kpis {
  let views = 0;
  let carts = 0;
  let checkouts = 0;
  let payments = 0;
  let orders = 0;
  let revenue = 0;
  for (const r of rows) {
    if (r.viewed) views++;
    if (r.cart) carts++;
    if (r.checkout) checkouts++;
    if (r.payment) payments++;
    if (r.order) {
      orders++;
      revenue += r.cartValue ?? 0;
    }
  }
  const abandon = ratio(orders, carts);
  return {
    sessions: rows.length,
    views,
    carts,
    checkouts,
    payments,
    orders,
    revenue,
    conversion: ratio(orders, rows.length),
    aov: ratio(revenue, orders),
    cartAbandonment: abandon === null ? null : 1 - abandon,
    checkoutToPayment: ratio(payments, checkouts),
    paymentSuccess: ratio(orders, payments),
  };
}

export interface FunnelStep {
  step: string;
  count: number;
  ofPrevious: number | null;
  isLeak: boolean;
}

export function computeFunnel(k: Kpis): FunnelStep[] {
  const raw: [string, number][] = [
    ["Visit", k.sessions],
    ["Product view", k.views],
    ["Add to cart", k.carts],
    ["Checkout", k.checkouts],
    ["Payment", k.payments],
    ["Order", k.orders],
  ];
  const steps = raw.map(([step, count], i) => {
    const prev = i === 0 ? undefined : raw[i - 1];
    return { step, count, ofPrevious: prev ? ratio(count, prev[1]) : null, isLeak: false };
  });
  let leak: FunnelStep | undefined;
  for (const s of steps) {
    if (s.ofPrevious !== null && (!leak || s.ofPrevious < (leak.ofPrevious ?? 1))) leak = s;
  }
  if (leak) leak.isLeak = true;
  return steps;
}

export interface SegmentRow {
  name: string;
  sessions: number;
  orders: number;
  conversion: number;
  share: number;
}

export function conversionBy(rows: Session[], key: (r: Session) => string): SegmentRow[] {
  const map = new Map<string, { sessions: number; orders: number }>();
  for (const r of rows) {
    const k = key(r);
    const e = map.get(k) ?? { sessions: 0, orders: 0 };
    e.sessions++;
    if (r.order) e.orders++;
    map.set(k, e);
  }
  return [...map.entries()].map(([name, e]) => ({
    name,
    sessions: e.sessions,
    orders: e.orders,
    conversion: e.orders / e.sessions,
    share: e.sessions / rows.length,
  }));
}

export const PAYMENT_METHODS = ["UPI", "Card", "COD", "Wallet"] as const;

export interface PaymentRow {
  method: string;
  v51: number | null;
  v52: number | null;
  n51: number;
  n52: number;
}

/** Payment success by method and app version, Android payment attempts only. */
export function androidPaymentSuccess(rows: Session[]): PaymentRow[] {
  return PAYMENT_METHODS.map((method) => {
    let n51 = 0;
    let ok51 = 0;
    let n52 = 0;
    let ok52 = 0;
    for (const r of rows) {
      if (r.device !== "Android" || !r.payment || r.paymentMethod !== method) continue;
      if (r.appVersion === "5.1") {
        n51++;
        if (r.order) ok51++;
      } else if (r.appVersion === "5.2") {
        n52++;
        if (r.order) ok52++;
      }
    }
    return { method, v51: ratio(ok51, n51), v52: ratio(ok52, n52), n51, n52 };
  });
}

export interface ShippingRow {
  name: string;
  checkouts: number;
  payments: number;
  rate: number | null;
  paysFee: boolean;
}

export function checkoutToPaymentByCartSize(rows: Session[]): ShippingRow[] {
  const under = { checkouts: 0, payments: 0 };
  const over = { checkouts: 0, payments: 0 };
  for (const r of rows) {
    if (!r.checkout || r.cartValue === null) continue;
    const b = r.cartValue < FREE_SHIPPING_THRESHOLD ? under : over;
    b.checkouts++;
    if (r.payment) b.payments++;
  }
  return [
    { name: "Under ₹499 (₹79 fee)", ...under, rate: ratio(under.payments, under.checkouts), paysFee: true },
    { name: "₹499+ (free shipping)", ...over, rate: ratio(over.payments, over.checkouts), paysFee: false },
  ];
}

const DAY = 86_400_000;
const toUtc = (d: string) => {
  const [y, m, day] = d.split("-").map(Number);
  return Date.UTC(y ?? 1970, (m ?? 1) - 1, day ?? 1);
};

/** Monday of the week containing the given YYYY-MM-DD date. */
export function weekStart(date: string): string {
  const t = toUtc(date);
  const dow = (new Date(t).getUTCDay() + 6) % 7;
  return new Date(t - dow * DAY).toISOString().slice(0, 10);
}

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
export function shortDate(date: string): string {
  const [, m, d] = date.split("-").map(Number);
  return `${d ?? ""} ${MONTHS[(m ?? 1) - 1] ?? ""}`;
}

export interface TimeRow {
  key: string;
  label: string;
  sessions: number;
  orders: number;
  conversion: number;
  highlight: boolean;
}

export function byWeek(rows: Session[]): TimeRow[] {
  const cache = new Map<string, string>();
  const map = new Map<string, { sessions: number; orders: number }>();
  for (const r of rows) {
    let w = cache.get(r.date);
    if (w === undefined) {
      w = weekStart(r.date);
      cache.set(r.date, w);
    }
    const e = map.get(w) ?? { sessions: 0, orders: 0 };
    e.sessions++;
    if (r.order) e.orders++;
    map.set(w, e);
  }
  return [...map.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([key, e]) => ({
      key,
      label: shortDate(key),
      ...e,
      conversion: e.orders / e.sessions,
      highlight: key === SALE_START,
    }));
}

export function byHour(rows: Session[]): TimeRow[] {
  const buckets = Array.from({ length: 24 }, () => ({ sessions: 0, orders: 0 }));
  for (const r of rows) {
    const b = buckets[r.hour];
    if (!b) continue;
    b.sessions++;
    if (r.order) b.orders++;
  }
  return buckets.map((e, h) => ({
    key: String(h),
    label: `${String(h).padStart(2, "0")}:00`,
    ...e,
    conversion: e.sessions > 0 ? e.orders / e.sessions : 0,
    highlight: false,
  }));
}

export function median(values: number[]): number | null {
  if (values.length === 0) return null;
  const s = [...values].sort((a, b) => a - b);
  const mid = Math.floor(s.length / 2);
  const hi = s[mid] ?? 0;
  return s.length % 2 === 1 ? hi : ((s[mid - 1] ?? hi) + hi) / 2;
}

export const BIN_SIZE = 2;
export const BIN_MAX = 44;

export interface HistRow {
  start: number;
  label: string;
  buyers: number;
  abandoners: number;
  buyersN: number;
  abandonersN: number;
}

export function durationHistogram(rows: Session[]) {
  const n = BIN_MAX / BIN_SIZE;
  const buyers = new Array<number>(n).fill(0);
  const abandoners = new Array<number>(n).fill(0);
  const buyerDur: number[] = [];
  const abandonDur: number[] = [];
  for (const r of rows) {
    if (r.duration === null || !r.cart) continue;
    const target = r.order ? buyers : abandoners;
    (r.order ? buyerDur : abandonDur).push(r.duration);
    if (r.duration < 0 || r.duration >= BIN_MAX) continue;
    const i = Math.floor(r.duration / BIN_SIZE);
    target[i] = (target[i] ?? 0) + 1;
  }
  const bins: HistRow[] = buyers.map((b, i) => ({
    start: i * BIN_SIZE,
    label: `${i * BIN_SIZE}–${(i + 1) * BIN_SIZE} min`,
    buyersN: b,
    abandonersN: abandoners[i] ?? 0,
    buyers: buyerDur.length > 0 ? b / buyerDur.length : 0,
    abandoners: abandonDur.length > 0 ? (abandoners[i] ?? 0) / abandonDur.length : 0,
  }));
  return {
    bins,
    buyersMedian: median(buyerDur),
    abandonersMedian: median(abandonDur),
    buyersCount: buyerDur.length,
    abandonersCount: abandonDur.length,
  };
}

const intIN = new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 });
export const fmtInt = (n: number) => intIN.format(Math.round(n));
export const fmtInr = (n: number | null) => (n === null ? "—" : `₹${fmtInt(n)}`);
export const fmtPct = (r: number | null) => (r === null ? "—" : `${(r * 100).toFixed(1)}%`);
export const fmtMin = (n: number | null) => (n === null ? "—" : `${n.toFixed(1)} min`);
