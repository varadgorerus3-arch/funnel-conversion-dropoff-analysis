# Funnel Conversion & Drop-off Analysis: Stage 1 Problem Statement

## Product context (recommended)

**ShopKart** (fictional): a mid-size fashion and lifestyle e-commerce app in India, with Android, iOS and mobile web.

**Why this context:** an e-commerce purchase funnel is the most common funnel interviewers ask about. Every step is easy to picture, the money impact is obvious (each lost user is a lost order), and it gives us natural segments to compare (device, traffic source, new vs returning users, payment method).

## The funnel we will analyze

| # | Stage | What the user does |
|---|-------|--------------------|
| 1 | Visit | Opens the app or site (a session starts) |
| 2 | Product view | Opens at least one product page |
| 3 | Add to cart | Adds an item to the cart |
| 4 | Checkout started | Taps "Checkout" and enters address |
| 5 | Payment attempted | Picks a payment method and tries to pay |
| 6 | Order placed | Payment succeeds and the order is confirmed |

## Problem statement

ShopKart's traffic grew about 30% last quarter, but orders grew only about 8%. Overall visit-to-order conversion has fallen, and the team does not know **which step of the purchase journey is leaking users, or for whom**. Without that, the product team is guessing what to fix next.

**We need to find where and why users drop off between visiting the app and placing an order, so the team can focus its next quarter on the one or two fixes with the biggest revenue impact.**

## Users

- **Primary: shoppers.** New visitors browsing for the first time, and returning customers who already know the app. Their goal is to find something they like and pay for it quickly and safely.
- **Internal stakeholders (who use this analysis):**
  - Product Manager, Checkout and Growth: decides what to build next.
  - Marketing: wants to know which traffic sources bring buyers, not just visitors.
  - Leadership: wants to know if conversion is improving and how much revenue is at stake.

## Business goal

Raise overall **visit-to-order conversion from about 2.5% to 3.0%** within two quarters by fixing the biggest drop-off points, without raising marketing spend.

## Business questions the analysis should answer

1. **Where is the biggest leak?** What is the conversion rate between each pair of funnel stages, and which step loses the most users?
2. **Who drops off?** How do drop-off rates differ by device (Android, iOS, web), new vs returning users, and city tier?
3. **Which channels bring buyers?** Which traffic sources (organic, paid ads, social, email, referral) have the best and worst conversion to order?
4. **Is checkout or payment the problem?** Among users who start checkout, how many fail at payment, and does it vary by payment method (UPI, card, COD, wallet)?
5. **When do people drop?** Is there a pattern by day of week or time of day, and has conversion changed week over week?
6. **How fast do buyers move?** How long do users take between stages, and do slow sessions convert less?
7. **What is the drop-off worth?** If we cut the biggest drop-off by 10 percentage points, how many extra orders and how much extra revenue would that bring?

## KPIs we will track

| KPI | Formula | Why it matters |
|-----|---------|----------------|
| **Overall conversion rate** (North Star for this project) | Orders ÷ Visits | One number that says if the funnel is getting better |
| **Step conversion rate** | Users at stage N+1 ÷ users at stage N | Shows exactly which step is weak |
| **Drop-off rate** | 1 − step conversion rate | The same signal framed as "loss", easier to rank |
| **Cart abandonment rate** | 1 − (Orders ÷ Add-to-cart users) | Standard e-commerce health metric |
| **Payment success rate** | Orders ÷ Payment attempts | Separates "user changed mind" from "payment broke" |
| **Conversion by segment** | Overall conversion split by device, source, user type, city tier | Finds who to fix it for |
| **Median time to convert** | Median minutes from visit to order | Friction signal: slow usually means confusing |
| **Revenue at risk** | Users lost at a step × later-stage conversion × average order value | Turns drop-off into rupees for prioritizing |

## How Viraj would say it in an interview

"I picked an e-commerce purchase funnel where traffic was growing but orders were not. I broke the journey into six steps, measured step-by-step conversion, and cut it by device, channel and user type to find where the leak was and who it hit. Then I sized each leak in revenue terms, so the recommendation wasn't just 'checkout is bad' but 'fixing payment failures on Android is worth about X lakh a month, so it goes first.'"

## Next: Stage 2

Generate a realistic fake event-level dataset (about 50,000 sessions over 8 weeks) with the columns needed to answer every question above, including a few planted problems for the analysis to find.
