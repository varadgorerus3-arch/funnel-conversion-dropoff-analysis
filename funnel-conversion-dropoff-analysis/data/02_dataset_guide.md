# Stage 2: ShopKart Funnel Dataset Guide

**File:** `shopkart_funnel_sessions.csv` (20,240 rows × 20 columns)
**Made by:** `generate_dataset.py` (fixed random seed, so it rebuilds exactly the same file)
**Period:** 5 Oct 2026 to 29 Nov 2026 (8 weeks, including the Diwali sale week, 2 to 8 Nov)
**One row = one shopping session.** The 0/1 columns show how far that session got in the funnel.

## Why 20,000 rows and not 5,000

Real e-commerce apps convert about 2 to 3% of visits into orders. With 5,000 sessions we'd get only about 130 orders. Once you split those by device, channel and payment method, each group has 5 to 10 orders, which is too few to tell a real pattern from random noise. 20,000 sessions gives about 520 orders, which is enough to split. The file is still small: about 2 MB, so it opens easily in Excel, Pandas and Lovable.

## Columns

| Column | Example | What it is | Why it exists (the PM reason) |
|---|---|---|---|
| `session_id` | S200123 | Unique ID for each session | The row's primary key. We use it to find duplicate rows |
| `user_id` | U100457 | The shopper (one shopper can have several sessions) | Lets us count unique users and compare them with session counts |
| `session_start` | 2026-11-04 20:13:52 | When the session began | Used for trends, the Diwali spike, and day-of-week and hour patterns |
| `user_type` | New / Returning | First-time or repeat shopper | Returning users usually convert better, which is a common question |
| `device` | Android / iOS / Web | Platform used | Bugs and UX problems are often specific to one platform |
| `app_version` | 5.1 / 5.2 | App build (empty for Web) | Links a change in metrics to a specific release |
| `traffic_source` | Paid Social | Where the visit came from | Marketing asks which channels bring buyers, not just clicks |
| `city_tier` | Tier 1/2/3 | City size group | Tier 2/3 shoppers in India behave differently: smaller carts and more COD |
| `viewed_product` | 1 | Opened at least one product page (funnel step 2) | Funnel step flag |
| `added_to_cart` | 1 | Added an item to the cart (step 3) | Funnel step flag |
| `started_checkout` | 0 | Started checkout (step 4) | Funnel step flag |
| `attempted_payment` | 0 | Tried to pay (step 5) | Funnel step flag |
| `order_placed` | 0 | Order confirmed (step 6) | **The outcome we care most about** |
| `furthest_stage` | Add to Cart | Last step the session reached, as text | Makes counting drop-off by stage a one-line group-by |
| `cart_value_inr` | 849 | Cart total in ₹ (only filled if added to cart) | Used for revenue at risk and to spot small-cart behaviour |
| `shipping_fee_inr` | 79 / 0 | Delivery fee shown at checkout (only filled if checkout started) | The free-shipping threshold can affect checkout |
| `payment_method` | UPI / Card / COD / Wallet | How they tried to pay (only filled if payment was attempted) | Payment failures often depend on the method |
| `payment_status` | Success / Failed | Result of the payment attempt | Shows "payment broke" apart from "shopper changed their mind" |
| `order_id` | ORD100456 | Order reference (only filled if an order was placed) | How finance and ops would join this data to their order records |
| `session_duration_min` | 14.2 | Minutes spent in the session | A friction signal, used for "time to convert" |

**Empty cells are expected in some columns.** `cart_value_inr`, `shipping_fee_inr`, `payment_method`, `payment_status` and `order_id` are blank when the session never reached that step. That is real structure, not dirty data. A good analyst says this out loud.

## Built-in patterns (realistic behaviour)

- **Growth:** traffic rises about 3.5% a week.
- **Weekly pattern:** weekends get about 25% more traffic.
- **Daily pattern:** traffic peaks from 7 to 10 PM and is quietest from 2 to 5 AM.
- **Diwali sale (2 to 8 Nov):** traffic is about 1.8× normal, more shoppers add to cart, and carts are bigger.
- **Shopper mix:** returning users and Email or Referral traffic convert better. Tier 3 cities have smaller carts and use COD more.

## Data-quality issues you'll fix in Stage 3

| Issue | How many | Real-world cause |
|---|---|---|
| Exact duplicate rows | 240 | Tracking fired twice for the same session |
| Missing `traffic_source` | about 600 | UTM tag lost in a redirect |
| Missing `city_tier` | about 300 | User denied location permission |
| Inconsistent `device` labels (`android`, `IOS`, `web `) | about 400 | Different teams log the same value differently |
| Negative `session_duration_min` | 81 | Device clock out of sync |

## Hidden insights (3 to find)

The answers are not in this file, so you can find them yourself in Stage 3. Hints:

1. One **app release** changed something for one group of users. Compare payment success across versions.
2. One **marketing channel** brings lots of visits but very few orders.
3. Something **revealed at checkout** makes small-cart shoppers leave.

The answer key is in `03_answer_key_SPOILERS.md`. Open it after Stage 3, or ask Claude.
