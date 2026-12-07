Build a single-page, front-end-only analytics dashboard called **"ShopKart Funnel Analytics"**. No backend, no auth, no database.

## Data
- I've attached `dashboard_sessions.csv` (20,000 rows, one row = one shopping session, 5 Oct – 29 Nov 2026). Save it as `public/data/dashboard_sessions.csv`, load it with `fetch` + PapaParse, and compute every number client-side with `useMemo` so all charts and KPIs react to the filters.
- Columns: `date` (YYYY-MM-DD), `hour` (0–23), `user_type` (New/Returning), `device` (Android/iOS/Web), `app_version` (5.1/5.2, blank for Web), `traffic_source` (Organic Search, Paid Search, Paid Social, Email, Referral, Direct, Unknown), `city_tier` (Tier 1/2/3/Unknown), funnel flags 0/1 `viewed_product`, `added_to_cart`, `started_checkout`, `attempted_payment`, `order_placed`, `cart_value_inr` (blank if no cart), `shipping_fee_inr` (79 or 0, blank if no checkout), `payment_method` (UPI/Card/COD/Wallet, blank if no payment), `session_duration_min` (may be blank).
- Revenue = sum of `cart_value_inr` where `order_placed = 1`.

## Layout (top to bottom)
1. **Header:** title, subtitle "Purchase funnel · 5 Oct – 29 Nov 2026", and a small "Data: synthetic portfolio dataset" badge.
2. **Sticky filter bar:** Date range (presets: All, Before Diwali sale, Diwali sale week 2–8 Nov, After sale + a custom date-range picker), Device, Traffic source, City tier, User type, App version (multi-select dropdowns), and a "Reset filters" button. Show "Showing X of 20,000 sessions".
3. **KPI cards (8, in 2 rows of 4):** Sessions, Orders, Conversion rate (orders ÷ sessions), Revenue (₹, Indian format e.g. ₹5,40,929), Avg order value, Cart abandonment (1 − orders ÷ add-to-carts), Checkout → Payment rate, Payment success rate (orders ÷ payment attempts). Each card has an info tooltip with its formula.
4. **Charts section**, one card per business question. Card title = the question, plus a one-line grey takeaway under the title. Use Recharts with hover tooltips everywhere. Never use dual y-axes.
   - **Q1 Where is the biggest leak?** Horizontal funnel bar chart: Visit → Product view → Add to cart → Checkout → Payment → Order. Label each bar with count and "% of previous step"; colour the step with the lowest step-conversion orange.
   - **Q2 Who drops off?** Conversion rate bar chart with tabs: Device | User type | City tier; dashed reference line for the overall rate.
   - **Q3 Which channels bring buyers?** Two side-by-side horizontal bar charts sorted by conversion: Sessions by source and Conversion by source. Paid Social highlighted orange.
   - **Q4 Is checkout or payment the problem?** Left: grouped bars of payment success rate by payment method, v5.1 (grey) vs v5.2 (blue, UPI orange), Android sessions only. Right: Checkout → Payment rate for carts under ₹499 (₹79 shipping fee) vs ₹499+ (free shipping).
   - **Q5 When do people drop?** Two stacked charts sharing the x-axis: Weekly sessions (bars, Diwali week 2 Nov highlighted orange) and Weekly conversion rate (line). Add a small toggle to switch the x-axis to Hour of day.
   - **Q6 How fast do buyers move?** Overlaid histogram (2-minute bins, 0–44 min) of session length: buyers (blue) vs added-to-cart-but-didn't-buy (grey), with median values in the legend.
   - **Q7 What is the drop-off worth?** Horizontal bar chart of estimated extra revenue per month (static values, not filtered): Improve Paid Social targeting ₹40,300 · Fix Android v5.2 UPI bug ₹26,600 (orange, label "Do first") · Fix shipping-fee surprise ₹6,000. Under it: "Together ≈ ₹73k/month, +0.7 pp conversion (2.6% → ~3.3%), beating the 3.0% goal."
5. **"Insights & Recommendations" section:** 3 cards labelled Priority 1/2/3, each with Finding, Evidence, Recommendation, Impact, Success metric:
   - **P1 – Android v5.2 broke UPI payments.** Android UPI success fell 94% → 48% after v5.2 (2 Nov); iOS unaffected. Recommend: P0 hotfix, default Android v5.2 users to Card/COD until fixed, alert on payment success by app version. Impact ≈ ₹27k/month. Metric: Android UPI success > 90%.
   - **P2 – Surprise ₹79 shipping fee loses small carts.** Only 39% of under-₹499 checkouts reach payment vs 78% with free shipping. Recommend: show fee + "Add ₹X for free delivery" nudge in cart; A/B test ₹399 threshold. Impact ≈ ₹6k/month + bigger baskets. Metric: checkout → payment for carts < ₹499.
   - **P3 – Paid Social buys traffic, not customers.** 32% of sessions but 1.1% conversion vs 3.4% for other channels; its share jumped from 23% to 38% in November. Recommend: optimise for cost per order, tighten audiences, land ads on matching product pages. Impact ≈ ₹40k/month (least certain). Metric: Paid Social conversion and cost per order.
6. **Footer "Data quality notes":** 240 duplicate rows removed, ~400 device labels standardised, ~900 missing source/city values labelled Unknown, 81 negative durations blanked.

## Design
Clean, professional, light theme: white cards on a #f7f8fa background, 1px #e5e7eb borders, rounded-xl, generous spacing, Inter font, slate text. Chart colours: primary blue #257de0, highlight orange #f47230, neutral grey #b8b8b8. Format percentages to 1 decimal. Fully responsive (charts stack on mobile). Show a friendly empty state if filters return 0 sessions, and a loading skeleton while the CSV loads.
