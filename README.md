# Funnel Conversion & Drop-off Analysis

**An end-to-end product analytics case study:** I found where shoppers leave an e-commerce purchase funnel, sized each leak in rupees, and turned the findings into a prioritised roadmap and an interactive dashboard.

`Python` · `Pandas` · `NumPy` · `Matplotlib` · `Jupyter` · `Lovable (React + Recharts)`

### 👉 [Open the live dashboard](https://shopkart-funnel-analytics.lovable.app)

[![Dashboard overview](funnel-conversion-dropoff-analysis/images/dashboard_1_kpis_funnel.jpg)](https://shopkart-funnel-analytics.lovable.app)

---

## TL;DR

| | |
|---|---|
| **Problem** | Traffic grew about 30%, but orders grew only about 8%. Nobody knew which step of the purchase journey was leaking, or for whom. |
| **Data** | 20,000 shopping sessions over 8 weeks (synthetic, realistic, with planted data-quality issues) |
| **Answer** | Three fixable leaks, worth **about ₹73k a month** together (**+25% revenue**). They would lift conversion from **2.6% to about 3.3%**, beating the 3.0% goal. |
| **#1 priority** | An Android app release (v5.2) broke UPI payments. Success fell **from 94% to 48%**. |

---

## 1. The problem

**ShopKart** is a fictional mid-size fashion e-commerce app in India, available on Android, iOS and mobile web. The purchase funnel has six steps:

`Visit → Product view → Add to cart → Checkout → Payment → Order`

> **Problem statement:** Find where and why users drop off between visiting the app and placing an order, so the product team can focus next quarter on the one or two fixes with the biggest revenue impact.
>
> **Goal:** Raise visit-to-order conversion from about 2.5% to 3.0% within two quarters, without raising marketing spend.

**Business questions**
1. Which step loses the most users?
2. Who drops off: by device, new vs returning users, city tier?
3. Which traffic sources bring buyers, not just visitors?
4. Is the problem at checkout or at payment?
5. When do people drop off, and is it getting better or worse?
6. How fast do buyers move through the funnel?
7. What is each drop-off worth in revenue?

Full brief: [`01_problem_statement.md`](funnel-conversion-dropoff-analysis/01_problem_statement.md)

## 2. Approach

| Step | What I did | Files |
|---|---|---|
| **Data** | Generated 20,000 realistic sessions with growth, weekend and evening peaks, and a Diwali sale spike. I also planted data-quality issues and 3 hidden insights for the analysis to find. | [`data/`](funnel-conversion-dropoff-analysis/data/) |
| **Cleaning** | Removed 240 duplicate rows, standardised about 400 device labels, labelled about 900 missing source/city values as "Unknown", and blanked 81 negative durations. I kept blanks that are structural (for example, no payment method when the shopper never reached payment). | [`analysis/funnel_analysis.ipynb`](funnel-conversion-dropoff-analysis/analysis/funnel_analysis.ipynb) |
| **Analysis** | Calculated KPIs, step-by-step funnel conversion, segment and channel breakdowns, payment success by app version, trends, and revenue sizing with stated assumptions | [`analysis/`](funnel-conversion-dropoff-analysis/analysis/) ([HTML version](funnel-conversion-dropoff-analysis/analysis/funnel_analysis.html)) |
| **Dashboard** | Built an interactive Lovable dashboard: 8 KPI cards, 7 question-led charts, filters, and the recommendations | [`dashboard/`](funnel-conversion-dropoff-analysis/dashboard/) |

## 3. KPIs

| KPI | Formula | Value |
|---|---|---|
| **Conversion rate** (North Star) | Orders ÷ Visits | **2.6%** |
| Product view → Add to cart | Cart adders ÷ Product viewers | 12.1% *(biggest leak by volume)* |
| Checkout → Payment | Payment attempts ÷ Checkouts | 70.4% |
| Payment success rate | Orders ÷ Payment attempts | 85.8% |
| Cart abandonment | 1 − Orders ÷ Cart adders | 66.8% |
| Average order value | Revenue ÷ Orders | ₹1,040 |
| Median time to convert | Median session length of buyers | 19 min |
| Revenue at risk | Lost users × downstream conversion × AOV | see below |

![Funnel](funnel-conversion-dropoff-analysis/analysis/charts/q1_funnel.png)

## 4. Key insights and recommendations

### Priority 1: Android v5.2 broke UPI payments
![Checkout and payment](funnel-conversion-dropoff-analysis/analysis/charts/q4_checkout_payment.png)
- **Finding:** after v5.2 shipped on 2 Nov, Android UPI payment success fell **from 94% to 48%**. iOS and other payment methods were unaffected.
- **Recommendation:** fix it as a P0 hotfix. Until then, default Android v5.2 users to Card or COD, and alert on payment success by app version.
- **Impact:** about **₹27k a month**, from a low-effort fix that recovers shoppers who had already decided to buy.

### Priority 2: A surprise ₹79 shipping fee loses small carts
- **Finding:** carts under ₹499 only see the shipping fee at checkout. **39%** of those shoppers go on to pay, against **78%** for carts with free shipping.
- **Recommendation:** show the fee and an "Add ₹X for free delivery" nudge in the cart, and A/B test a ₹399 threshold.
- **Impact:** about **₹6k a month**, plus bigger baskets.

### Priority 3: Paid Social buys traffic, not customers
![Channels](funnel-conversion-dropoff-analysis/analysis/charts/q3_channels.png)
- **Finding:** Paid Social brings **32%** of sessions but converts at only **1.1%**, against 3.4% for the other channels. Its share jumped from 23% to 38% in November, which is why traffic rose while orders lagged.
- **Recommendation:** optimise campaigns for cost per order, tighten audiences, and land ads on matching product pages.
- **Impact:** about **₹40k a month**. It's the biggest prize, but the least certain, so it ranks third.

![Revenue sizing](funnel-conversion-dropoff-analysis/analysis/charts/q7_revenue_sizing.png)

**Why the order is UPI → shipping → Paid Social, even though Paid Social is worth the most:** I ranked by confidence and effort as well as size. The UPI fix is a certain, cheap bug fix. The Paid Social estimate depends on the softest assumption and needs another team (Marketing) to change how it works.

## Dashboard

**Live dashboard:** **https://shopkart-funnel-analytics.lovable.app**

| | |
|---|---|
| ![KPIs and funnel](funnel-conversion-dropoff-analysis/images/dashboard_1_kpis_funnel.jpg) | ![Channels](funnel-conversion-dropoff-analysis/images/dashboard_2_channels.jpg) |
| ![Checkout and payment](funnel-conversion-dropoff-analysis/images/dashboard_3_checkout_payment.jpg) | ![Trends and time to convert](funnel-conversion-dropoff-analysis/images/dashboard_4_time.jpg) |
| ![Revenue sizing](funnel-conversion-dropoff-analysis/images/dashboard_5_revenue.jpg) | ![Insights and recommendations](funnel-conversion-dropoff-analysis/images/dashboard_6_insights.jpg) |

Filter by date (before, during or after the Diwali sale), device, traffic source, city tier, user type and app version. Every KPI and chart updates instantly. Try **Device = Android + App version = 5.2** to watch UPI success collapse.

Built in Lovable from a single prompt ([`dashboard/lovable_prompt.md`](funnel-conversion-dropoff-analysis/dashboard/lovable_prompt.md)). The project-specific source code is in [`dashboard/lovable-src/`](funnel-conversion-dropoff-analysis/dashboard/lovable-src/).

## What I learned as a PM

- **Averages hide broken segments.** Overall, Android looked fine (2.5% vs 2.6%). Only by breaking it down by **app version** did the UPI bug show up. Now I always drill one level deeper before concluding.
- **Put every leak in rupees.** "Checkout is bad" starts a debate. "Fixing UPI is worth ₹27k a month" gets a decision. Revenue sizing turns analysis into a roadmap.
- **Rank by confidence and effort, not just size.** The biggest number (Paid Social) wasn't the first priority, because it was the least certain and needed another team.
- **Separate "users changed their mind" from "the product broke".** Splitting checkout→payment from payment→order showed that two different problems needed two different owners: UX/pricing and engineering.
- **Traffic growth can hide a weaker funnel.** Sessions doubled in Diwali week, but conversion didn't move. Volume metrics alone would have told a happier story than the truth.
- **Clean before you trust.** 240 duplicate sessions and split device labels would have quietly skewed every rate.

## Repo structure
```
funnel-conversion-dropoff-analysis/
├── 01_problem_statement.md        # PM brief: users, goal, questions, KPIs
├── data/
│   ├── generate_dataset.py        # reproducible synthetic data (seed 42)
│   ├── shopkart_funnel_sessions.csv         # raw (with planted issues)
│   ├── shopkart_funnel_sessions_clean.csv   # cleaned
│   ├── 02_dataset_guide.md        # every column and why it exists
│   └── 03_answer_key_SPOILERS.md
├── analysis/
│   ├── funnel_analysis.ipynb      # cleaning, KPIs, 7 questions, insights
│   ├── funnel_analysis.html       # same notebook, viewable in any browser
│   └── charts/                    # q1–q7 PNGs
├── dashboard/
│   ├── lovable_prompt.md
│   ├── dashboard_sessions.csv
│   └── lovable-src/               # dashboard source code
└── images/
```

## Run it yourself
```bash
pip install pandas numpy matplotlib jupyter
cd funnel-conversion-dropoff-analysis
python data/generate_dataset.py          # optional: rebuild the raw data
cd analysis && jupyter notebook funnel_analysis.ipynb
```

---
*The data is synthetic and created for this portfolio project. ShopKart is a fictional company.*
