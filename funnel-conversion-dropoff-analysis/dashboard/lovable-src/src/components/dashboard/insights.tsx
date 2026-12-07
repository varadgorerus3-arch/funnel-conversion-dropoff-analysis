const INSIGHTS = [
  {
    title: "Android v5.2 broke UPI payments",
    finding: "Android UPI success fell from 94% to 48% after v5.2 shipped on 2 Nov. iOS is unaffected.",
    evidence: "Payment success by method and app version, Android sessions only (Q4).",
    recommendation:
      "Ship a P0 hotfix, default Android v5.2 users to Card/COD until it is fixed, and alert on payment success by app version.",
    impact: "≈ ₹27k/month",
    metric: "Android UPI success > 90%",
  },
  {
    title: "Surprise ₹79 shipping fee loses small carts",
    finding: "Only 39% of under-₹499 checkouts reach payment, versus 78% with free shipping.",
    evidence: "Checkout → Payment rate by cart size (Q4).",
    recommendation:
      "Show the fee and an “Add ₹X for free delivery” nudge in the cart; A/B test a ₹399 threshold.",
    impact: "≈ ₹6k/month + bigger baskets",
    metric: "Checkout → Payment for carts < ₹499",
  },
  {
    title: "Paid Social buys traffic, not customers",
    finding:
      "32% of sessions but 1.1% conversion vs 3.4% for other channels; its share jumped from 23% to 38% in November.",
    evidence: "Sessions and conversion by traffic source (Q3).",
    recommendation:
      "Optimise for cost per order, tighten audiences, and land ads on matching product pages.",
    impact: "≈ ₹40k/month (least certain)",
    metric: "Paid Social conversion and cost per order",
  },
];

export function Insights() {
  return (
    <section aria-labelledby="insights-heading">
      <h2 id="insights-heading" className="text-xl font-semibold tracking-tight">
        Insights &amp; Recommendations
      </h2>
      <div className="mt-4 grid gap-4 lg:grid-cols-3">
        {INSIGHTS.map((i, idx) => (
          <article key={i.title} className="rounded-xl border bg-card p-5 sm:p-6">
            <span
              className={
                idx === 0
                  ? "inline-flex rounded-full bg-chart-orange/10 px-2.5 py-0.5 text-xs font-semibold text-chart-orange"
                  : "inline-flex rounded-full bg-chart-blue/10 px-2.5 py-0.5 text-xs font-semibold text-chart-blue"
              }
            >
              Priority {idx + 1}
            </span>
            <h3 className="mt-3 text-base font-semibold leading-snug">{i.title}</h3>
            <dl className="mt-4 space-y-3 text-sm">
              {(
                [
                  ["Finding", i.finding],
                  ["Evidence", i.evidence],
                  ["Recommendation", i.recommendation],
                  ["Impact", i.impact],
                  ["Success metric", i.metric],
                ] as const
              ).map(([term, body]) => (
                <div key={term}>
                  <dt className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                    {term}
                  </dt>
                  <dd className="mt-0.5 leading-relaxed">{body}</dd>
                </div>
              ))}
            </dl>
          </article>
        ))}
      </div>
    </section>
  );
}

export function DataQualityNotes() {
  return (
    <footer className="rounded-xl border bg-card p-5 text-sm sm:p-6">
      <h2 className="font-semibold">Data quality notes</h2>
      <ul className="mt-2 grid gap-x-8 gap-y-1 text-muted-foreground sm:grid-cols-2">
        <li>240 duplicate rows removed</li>
        <li>~400 device labels standardised</li>
        <li>~900 missing source/city values labelled Unknown</li>
        <li>81 negative durations blanked</li>
      </ul>
    </footer>
  );
}
