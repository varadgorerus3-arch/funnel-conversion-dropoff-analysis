import { Info } from "lucide-react";

import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { fmtInr, fmtInt, fmtPct, type Kpis } from "@/lib/analytics";

export function KpiCards({ k }: { k: Kpis }) {
  const cards = [
    { label: "Sessions", value: fmtInt(k.sessions), formula: "Count of shopping sessions in the current filters" },
    { label: "Orders", value: fmtInt(k.orders), formula: "Sessions where an order was placed" },
    { label: "Conversion rate", value: fmtPct(k.conversion), formula: "Orders ÷ Sessions" },
    { label: "Revenue", value: fmtInr(k.revenue), formula: "Sum of cart value for sessions with an order placed" },
    { label: "Avg order value", value: fmtInr(k.aov), formula: "Revenue ÷ Orders" },
    { label: "Cart abandonment", value: fmtPct(k.cartAbandonment), formula: "1 − Orders ÷ Add-to-carts" },
    { label: "Checkout → Payment rate", value: fmtPct(k.checkoutToPayment), formula: "Payment attempts ÷ Checkouts started" },
    { label: "Payment success rate", value: fmtPct(k.paymentSuccess), formula: "Orders ÷ Payment attempts" },
  ];
  return (
    <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
      {cards.map((c) => (
        <div key={c.label} className="rounded-xl border bg-card p-4 sm:p-5">
          <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-2">
            <p className="min-w-0 text-xs font-medium text-muted-foreground sm:text-sm">{c.label}</p>
            <Tooltip>
              <TooltipTrigger asChild>
                <button
                  type="button"
                  aria-label={`How ${c.label} is calculated`}
                  className="shrink-0 rounded-full text-muted-foreground/70 hover:text-foreground"
                >
                  <Info className="size-4" />
                </button>
              </TooltipTrigger>
              <TooltipContent className="max-w-56">{c.formula}</TooltipContent>
            </Tooltip>
          </div>
          <p className="mt-2 text-2xl font-semibold tracking-tight tabular-nums sm:text-3xl">
            {c.value}
          </p>
        </div>
      ))}
    </div>
  );
}
