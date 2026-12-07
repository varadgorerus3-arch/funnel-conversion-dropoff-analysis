"""
Generate a fake session-level funnel dataset for ShopKart (fictional e-commerce app).

One row = one shopping session. Columns record how far the session got in the
6-step funnel: Visit -> Product view -> Add to cart -> Checkout -> Payment -> Order.

Period: 8 weeks, 2026-10-05 to 2026-11-29 (includes the Diwali sale week).
Run:  python generate_dataset.py   -> writes shopkart_funnel_sessions.csv
"""
import numpy as np
import pandas as pd
from pathlib import Path

rng = np.random.default_rng(42)
N_SESSIONS = 20_000
START = pd.Timestamp("2026-10-05")
DAYS = 56
APP_BUG_DATE = pd.Timestamp("2026-11-02")  # Android v5.2 release
DIWALI_SALE = (pd.Timestamp("2026-11-02"), pd.Timestamp("2026-11-08"))
FREE_SHIP_THRESHOLD = 499

# ---------- 1. When do sessions happen? (trend + seasonality) ----------
day_idx = np.arange(DAYS)
dates = START + pd.to_timedelta(day_idx, unit="D")
weight = 1 + 0.035 * (day_idx / 7)                 # ~3.5% traffic growth per week
weight *= np.where(dates.dayofweek >= 5, 1.25, 1.0)  # weekends busier
in_sale = (dates >= DIWALI_SALE[0]) & (dates <= DIWALI_SALE[1])
weight *= np.where(in_sale, 1.8, 1.0)               # Diwali sale spike
day_choice = rng.choice(DAYS, size=N_SESSIONS, p=weight / weight.sum())

hour_w = np.array([1, .6, .4, .3, .3, .5, 1, 2, 3, 3.5, 4, 4, 4.5, 4.5, 4, 4, 4.5,
                   5, 6, 7.5, 8.5, 8, 6, 3])        # evening peak 7-10 PM
hours = rng.choice(24, size=N_SESSIONS, p=hour_w / hour_w.sum())
minutes = rng.integers(0, 60, N_SESSIONS)
seconds = rng.integers(0, 60, N_SESSIONS)
session_start = (START + pd.to_timedelta(day_choice, unit="D") + pd.to_timedelta(hours, unit="h")
                 + pd.to_timedelta(minutes, unit="m") + pd.to_timedelta(seconds, unit="s"))

# ---------- 2. Who is the user? ----------
user_type = rng.choice(["New", "Returning"], N_SESSIONS, p=[0.58, 0.42])
n_users = 11_000
user_id = np.where(user_type == "New",
                   rng.integers(100001, 100001 + n_users, N_SESSIONS),
                   rng.integers(100001, 100001 + n_users // 2, N_SESSIONS))
device = rng.choice(["Android", "iOS", "Web"], N_SESSIONS, p=[0.55, 0.20, 0.25])
city_tier = rng.choice(["Tier 1", "Tier 2", "Tier 3"], N_SESSIONS, p=[0.45, 0.35, 0.20])
traffic_source = rng.choice(
    ["Organic Search", "Paid Search", "Paid Social", "Email", "Referral", "Direct"],
    N_SESSIONS, p=[0.24, 0.16, 0.24, 0.08, 0.06, 0.22])
# Paid Social grows over time (marketing pushed Instagram ads)
late = day_choice >= 28
shift = late & (rng.random(N_SESSIONS) < 0.20)
traffic_source = np.where(shift, "Paid Social", traffic_source)

app_version = np.where(device == "Web", None,
                       np.where(session_start >= APP_BUG_DATE,
                                np.where(rng.random(N_SESSIONS) < 0.85, "5.2", "5.1"),
                                "5.1"))

# ---------- 3. Walk each session down the funnel ----------
def p(base, mods):
    out = np.full(N_SESSIONS, base, dtype=float)
    for mask, mult in mods:
        out = np.where(mask, out * mult, out)
    return np.clip(out, 0, 0.99)

ret = user_type == "Returning"
src = traffic_source
p_view = p(0.66, [(src == "Paid Social", 0.80), (src == "Email", 1.2), (ret, 1.1)])
p_cart = p(0.115, [(src == "Paid Social", 0.45), (src == "Email", 1.5), (src == "Referral", 1.3),
                  (ret, 1.35), (in_sale[day_choice], 1.25)])
p_checkout = p(0.52, [(ret, 1.15), (device == "Web", 0.9)])

reached_view = rng.random(N_SESSIONS) < p_view
reached_cart = reached_view & (rng.random(N_SESSIONS) < p_cart)
reached_checkout = reached_cart & (rng.random(N_SESSIONS) < p_checkout)

# Cart value: lognormal around ~Rs 900; lower in tier 3; higher in sale
cart_value = rng.lognormal(mean=6.7, sigma=0.6, size=N_SESSIONS)
cart_value *= np.where(city_tier == "Tier 3", 0.75, 1.0)
cart_value *= np.where(in_sale[day_choice], 1.15, 1.0)
cart_value = np.round(np.clip(cart_value, 149, 9999), 0)
shipping_fee = np.where(cart_value < FREE_SHIP_THRESHOLD, 79, 0)

# HIDDEN INSIGHT: shipping fee revealed at checkout -> big drop for small carts
p_pay = p(0.74, [(shipping_fee > 0, 0.55), (ret, 1.08)])
reached_payment = reached_checkout & (rng.random(N_SESSIONS) < p_pay)

payment_method = rng.choice(["UPI", "Card", "COD", "Wallet"], N_SESSIONS, p=[0.52, 0.20, 0.20, 0.08])
payment_method = np.where(city_tier == "Tier 3",
                          rng.choice(["UPI", "Card", "COD", "Wallet"], N_SESSIONS, p=[0.40, 0.08, 0.47, 0.05]),
                          payment_method)

# HIDDEN INSIGHT: Android app v5.2 broke UPI payments
p_success = np.where(payment_method == "COD", 0.97,
             np.where(payment_method == "Card", 0.86, 0.92))
upi_bug = (device == "Android") & (app_version == "5.2") & (payment_method == "UPI")
p_success = np.where(upi_bug, 0.45, p_success)
order_placed = reached_payment & (rng.random(N_SESSIONS) < p_success)

payment_status = np.where(~reached_payment, None, np.where(order_placed, "Success", "Failed"))
payment_method = np.where(reached_payment, payment_method, None)

stage_names = np.array(["Visit", "Product View", "Add to Cart", "Checkout", "Payment", "Order"])
stage_num = (reached_view.astype(int) + reached_cart + reached_checkout + reached_payment + order_placed)
furthest_stage = stage_names[stage_num]

# Time in session: more steps = longer; buyers ~12-25 min
session_minutes = np.round(rng.gamma(2.0, 1.5, N_SESSIONS) + stage_num * rng.gamma(2.2, 1.6, N_SESSIONS), 1)

cart_value = np.where(reached_cart, cart_value, np.nan)
shipping_fee = np.where(reached_checkout, shipping_fee, np.nan)
order_id = np.where(order_placed, [f"ORD{100000 + i}" for i in range(N_SESSIONS)], None)

df = pd.DataFrame({
    "session_id": [f"S{200000 + i}" for i in range(N_SESSIONS)],
    "user_id": [f"U{u}" for u in user_id],
    "session_start": session_start,
    "user_type": user_type,
    "device": device,
    "app_version": app_version,
    "traffic_source": traffic_source,
    "city_tier": city_tier,
    "viewed_product": reached_view.astype(int),
    "added_to_cart": reached_cart.astype(int),
    "started_checkout": reached_checkout.astype(int),
    "attempted_payment": reached_payment.astype(int),
    "order_placed": order_placed.astype(int),
    "furthest_stage": furthest_stage,
    "cart_value_inr": cart_value,
    "shipping_fee_inr": shipping_fee,
    "payment_method": payment_method,
    "payment_status": payment_status,
    "order_id": order_id,
    "session_duration_min": session_minutes,
}).sort_values("session_start").reset_index(drop=True)

# ---------- 4. Plant data-quality issues (for the cleaning step) ----------
idx = lambda frac: rng.choice(len(df), int(len(df) * frac), replace=False)
df.loc[idx(0.03), "traffic_source"] = None              # tracking lost UTM tag
df.loc[idx(0.015), "city_tier"] = None                  # location permission denied
df["device"] = df["device"].astype(object)
messy = idx(0.02)                                        # inconsistent labels
df.loc[messy, "device"] = df.loc[messy, "device"].map(
    {"Android": "android", "iOS": "IOS", "Web": "web "})
neg = idx(0.004)                                         # clock-sync glitch
df.loc[neg, "session_duration_min"] = -df.loc[neg, "session_duration_min"]
dups = df.sample(n=240, random_state=7)                  # double-logged sessions
df = pd.concat([df, dups]).sample(frac=1, random_state=11).sort_values("session_start").reset_index(drop=True)

df["session_start"] = df["session_start"].dt.strftime("%Y-%m-%d %H:%M:%S")
out = Path(__file__).with_name("shopkart_funnel_sessions.csv")
df.to_csv(out, index=False)
print(f"Wrote {len(df):,} rows to {out}")
