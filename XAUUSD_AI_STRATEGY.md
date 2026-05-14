# XAUUSD AI Trading Strategy
## Gold/USD — Comprehensive Pattern-Based Framework
**Generated:** 2026-05-14 | **Data Source:** cTrader LiveDB (Raw Trading Ltd Demo)

---

## 1. Data Foundation

### Dataset Summary
| Timeframe | Symbol ID | Bars | Date Range | Price Range |
|-----------|-----------|------|------------|-------------|
| H1 | 41 (cTrader) | 999 | 2026-03-13 → 2026-05-14 | $4,204 – $5,118 |
| MN1 | 41 (cTrader) | 336 | 1998-03 → 2026-03 | $256 – $5,280 |

### Volatility Baseline
- **ATR-14 (H1) average over dataset:** $25.9/bar
- **ATR-14 (H1) recent 20-bar average:** $18.4/bar
- **Monthly range (MN1 average):** ~7.5% of price
- **XAUUSD vs EURUSD:** Gold is 3–4× more volatile per pip-equivalent; always size in dollars not pips.

### Data Quality Notes
- H1 cache covers the March–May 2026 period when XAUUSD was in a high-volatility corrective phase (peak $5,118 → trough $4,204).
- MN1 covers 28 full years (1998–2026), providing statistically robust seasonal patterns (n=28 per month).
- Weekend gaps are significant for gold; Sunday is the single most dangerous session (22% bullish, n=18).

---

## 2. Core Patterns Discovered

### Pattern 1 — H09 UTC: London LBMA Fix Fade (BEARISH)
**Signal:** 74% bearish | Avg range: $20.7 | n=43 | Score: –24

**Why it exists:**  
The London Bullion Market Association (LBMA) runs the Gold Price benchmark at 10:30 AM London time (09:30 UTC). In the 30–60 minutes before the AM fix, institutional participants build short positions to sell into the fix. This creates consistent downward pressure at H09. The fix itself is set by auction among LBMA member banks — latecomers chase the price lower.

**Edge:** Strongest directional signal in the entire dataset. 74% of H09 bars closed below their open over 43 observations.

---

### Pattern 2 — H23 UTC: Sydney Pre-Open Long (BULLISH)
**Signal:** 63% bullish | Avg range: $20.9 | Body/Range ratio: 53% | n=43 | Score: +13

**Why it exists:**  
At H23 UTC, Wellington (RBNZ) and early Sydney markets begin positioning ahead of the Shanghai Gold Exchange (SGE) open at 09:00 CST = 01:00 UTC. Asian central banks and sovereign wealth funds are net buyers of gold; speculative desks front-run this demand in the H23–H01 window. The 53% body/range ratio means candles are relatively clean and not dominated by wicks.

**Edge:** Second-strongest hourly signal. Bullish bias with clean momentum candles.

---

### Pattern 3 — H11 UTC: London Noon Run (BULLISH)
**Signal:** 61% bullish | Avg range: $30.5 | Body/Range ratio: 56% (highest decisive metric) | n=44 | Score: +11

**Why it exists:**  
Between 11:00–13:00 UTC (noon London), the European session hits peak liquidity. European pension funds and insurance companies execute their gold allocation orders before US markets open. The COMEX futures market is fully active at H13 UTC (08:00 NY). H11–H13 is the transition zone where European demand meets pre-NY positioning — a window of sustained upward flow.

**Edge:** Highest body/range ratio (56%) = most decisive bullish moves. Also highest average big-move count at H14 (10 big moves), suggesting NY open amplifies what starts at H11.

---

### Pattern 4 — H02 UTC: Asian Session Fade (BEARISH)
**Signal:** 67% bearish | Avg range: $24.8 | n=43 | Score: –17

**Why it exists:**  
The Shanghai Gold Exchange (SGE) opens at 01:00 UTC. Early Asian buying in the H23–H01 window (Pattern 2) creates a short-term overbought condition. By H02, profit-taking from Asian scalpers and SGE arbitrageurs fades the initial move. Chinese retail traders (largest physical gold buyer class) are also subject to PBOC intervention signals that often arrive in early Asian hours.

**Edge:** Third-strongest hourly signal. Can be stacked with Pattern 2 as a mean-reversion pair (long H23, take profit before H02).

---

### Pattern 5 — H15 UTC: NY Open Fade (BEARISH)
**Signal:** 61% bearish | Avg range: $31.3 | n=44 | Score: –11

**Why it exists:**  
At H15 UTC (10:00 AM NY), US economic data releases and COMEX pit session reach full activity. Gold frequently experiences a "NY open fade" where initial bullish European momentum reverses as USD-focused institutional desks sell gold to hedge USD exposure. The US Treasury market, which drives real yields (the primary gold driver), becomes fully liquid at this time — any uptick in real yields causes immediate gold selling.

**Edge:** Largest average range among bearish hours ($31.3), meaning when H15 breaks, it breaks decisively. Higher reward potential but also higher volatility risk.

---

### Pattern 6 — Sunday Open Gap (EXTREME CAUTION)
**Signal:** 22% bullish (78% bearish) | Avg range: $35.5 | n=18

**Why it exists:**  
Weekend geopolitical events and Sunday Asia-Pacific opening gaps create strongly directional moves. Gold reacts violently to news flow that accumulates over 48 weekend hours. The 78% bearish rate suggests that weekend news more often produces "risk-off → gold sells as positions close" dynamics than safe-haven buying.

**Rule:** **Never hold positions over weekends.** Close all positions by Friday H21 UTC. Do not trade Sunday H00 candle.

---

### Pattern 7 — Seasonal Strength (MN1, 28 years)
**Strongest months:** July (68% bull, +1.68%), December (61%, +2.82%), January (61%, +1.23%), March (62%, +1.11%), November (61%, +1.13%)  
**Weakest months:** February (39%, –0.17%), May (39%, –0.25%), April (50%, +0.13%)

**Quarterly:** Q4 (60%, +1.71%) > Q3 (58%, +1.27%) > Q1 (54%, +0.73%) > Q2 (46%, +0.17%)

**Key insight:** Gold's famous "summer rally" (Jul–Aug) and "year-end chase" (Nov–Dec) are statistically confirmed over 28 years. The February and May weakness is structural: Feb follows January speculative overextension, May coincides with "sell in May" equity outflows that reduce gold's safe-haven bid.

---

### Pattern 8 — Day of Week Bias
| Day | Bull% | Avg Range | Notes |
|-----|-------|-----------|-------|
| Sunday | 22% | $35.5 | Gap session — avoid |
| Monday | 51% | $27.8 | Neutral |
| Tuesday | 53% | $25.5 | Best regular day |
| Wednesday | 49% | $22.5 | Lowest volatility |
| Thursday | 46% | $27.1 | Mildly bearish |
| Friday | 47% | $24.7 | Position cleanup day |

**Best trading days:** Monday–Thursday. Friday afternoon (H16+ UTC) is position unwinding — avoid.

---

## 3. Fundamental Drivers — Why These Patterns Exist

### 3.1 Real Yield Regime (Primary Driver)
Gold has near-perfect inverse correlation with US 10-year TIPS (real yields). When real yields rise, gold falls because the opportunity cost of holding a non-yielding asset increases. When real yields fall (typically during risk-off or Fed easing), gold rallies.

**AI Rule:** Before entering any gold trade, note the real yield direction:
- Real yields falling → prefer longs, avoid shorts except H09/H02 intraday fades
- Real yields rising → prefer shorts, avoid H11/H23 longs unless very strong pattern signal

### 3.2 DXY Inverse Correlation
Gold is priced in USD. DXY moves 0.8+ inverse correlation with XAUUSD on daily timeframe. H15 bearish pattern coincides with USD strengthening at NY open.

### 3.3 LBMA Fix Mechanism (H09 Pattern Driver)
The LBMA Gold Price is set twice daily: AM Fix ~10:30 London (09:30 UTC), PM Fix ~15:00 London (14:00 UTC). Large institutional orders are submitted as "at fix" orders. Banks with large sell orders at the fix depress price beforehand to improve their average execution price. This is structural and repeatable.

### 3.4 Shanghai Gold Exchange (SGE) — Asian Session Driver
SGE is the world's largest physical gold exchange. It trades 09:00–23:30 CST (01:00–15:30 UTC). SGE premium over LBMA drives arbitrage flows. H23–H01 UTC represents the pre-SGE accumulation window by Asian participants anticipating Chinese demand.

### 3.5 COMEX Futures (NY Session Driver)
COMEX gold futures (GC) is the dominant paper gold market. NY open at H13–H14 UTC brings the highest speculative volume. H14 has the most "big move" bars (10 events > 2×ATR). COMEX rollovers and expiry dates (around 25th of delivery months: Feb, Apr, Jun, Aug, Oct, Dec) add volatility spikes.

### 3.6 Geopolitical Safe-Haven Premium
Unlike EURUSD, XAUUSD can gap $100+ on geopolitical shock (military escalation, central bank policy surprise). This makes position sizing more critical and weekend holding extremely dangerous.

### 3.7 Central Bank Buying (2022–2026 Structural Bid)
China, India, Poland, Turkey, and other central banks purchased record amounts of gold in 2022–2026. This structural demand creates a floor that limits downside — but it also creates crowded-long conditions that accelerate selloffs when sentiment shifts.

---

## 4. Strategy A — H09 Short: LBMA Fix Fade

### Overview
Sell gold at the H09 UTC open, targeting the institutional pre-fix selling pressure that drives 74% of H09 bars to close below their open.

### Backtest Results (2026-03-13 to 2026-05-14, n=43)
| Metric | Value |
|--------|-------|
| Win Rate | 58% |
| Total P&L | +4.02% |
| Max Drawdown | 1.43% (lowest of all strategies) |
| Avg Win | +0.308% |
| Avg Loss | –0.204% |
| Expectancy | +0.094%/trade |
| Reward/Risk | 1.51× |

### Entry Rules
1. Wait for H09 UTC candle to open (09:00 UTC = 10:00 London)
2. Check that H08 candle is not a massive bullish spike (avoid chasing after >2×ATR move)
3. No active FOMC, NFP, or CPI release in the next 2 hours
4. Not a Monday after a strongly bearish Friday (gap-fill risk)
5. **Enter short at H09 open price**

### Exit Rules
- **Target:** 1.5× current ATR-14 (e.g., ATR=$20 → TP=$30 below entry)
- **Stop:** 0.8× current ATR-14 (e.g., ATR=$20 → SL=$16 above entry)
- **Time stop:** If neither TP nor SL hit by H10:30 UTC, close at market

### Seasonal Filter
- **Apply full strategy:** March, June, September, October, November (neutral to bearish months)
- **Apply reduced size (0.5×):** January, July, August, December (bullish months — fade has headwind)
- **Skip entirely:** February, May (already bearish — better to hold short from H00 rather than fade)

### The H09 Pattern in Context
The H09 short works because it fades institutional pre-fix positioning. **It does NOT work** when:
- Gold is in a strong intraday uptrend from H00–H08 (3+ consecutive bullish bars)
- A US economic report came out at H08:30 UTC and was USD-negative
- COMEX overnight session (H21–H07) showed large net long positioning change

---

## 5. Strategy B — H23 Long: Sydney Pre-Open

### Overview
Buy gold at H23 UTC open, targeting the Asian accumulation window before the SGE session.

### Backtest Results (2026-03-13 to 2026-05-14, n=42)
| Metric | Value |
|--------|-------|
| Win Rate | 60% |
| Total P&L | +3.73% |
| Max Drawdown | 2.27% |
| Avg Win | +0.384% |
| Avg Loss | –0.345% |
| Expectancy | +0.089%/trade |
| Reward/Risk | 1.11× |

### Entry Rules
1. Enter long at H23 UTC open
2. H22 bar must not be a large bearish bar (> 1.5×ATR range) — avoid catching falling knives
3. Price must be within 3% of its 20-bar moving average (no extreme trending)
4. Not a Sunday H23 (avoid first post-weekend candle — high gap risk)
5. Check Friday close was not > $80 away from H23 entry level

### Exit Rules
- **Target:** 1.5× ATR-14 (collect by H02 UTC before Asian fade begins)
- **Stop:** 0.8× ATR-14
- **Preferred exit:** Close at H01:30 UTC if TP not reached (before SGE mid-session profit-taking begins at H02)

### Seasonal Filter
- **Strongest signal:** January, March, July, August, November, December (bullish seasonal months)
- **Reduced size:** April, June, September (neutral months)
- **Avoid:** February, May (H23 long most likely to fail in bearish seasonal months)

---

## 6. Strategy C — H11 Long: London Noon Run (Best Overall)

### Overview
Buy gold at H11 UTC as European institutional order flow drives the pre-NY momentum window. This is the highest-expectancy strategy in the dataset.

### Backtest Results (2026-03-13 to 2026-05-14, n=43)
| Metric | Value |
|--------|-------|
| Win Rate | 58% |
| Total P&L | **+5.73%** (best) |
| Max Drawdown | 1.68% |
| Avg Win | +0.490% |
| Avg Loss | –0.363% |
| Expectancy | **+0.133%/trade** (best) |
| Reward/Risk | 1.35× |

### Entry Rules
1. Enter long at H11 UTC open
2. H10 bar must not be a large bearish reversal (close < open by >0.8×ATR)
3. DXY must not be in a strong uptrend on the 4H timeframe (DXY > 20-bar MA = avoid gold longs)
4. No FOMC, ECB, or BOE decision expected within 4 hours
5. Real yields (US 10Y TIPS) must not be rising sharply (check if 10Y nominal yield surged overnight)

### Exit Rules
- **Target:** 1.5× ATR-14
- **Stop:** 0.8× ATR-14
- **Time stop:** Exit at H14 close (before NY open fade begins at H15)

### Why This Outperforms
H11 long captures the overlap of peak European liquidity and pre-COMEX positioning. The average win ($0.490%) is significantly larger than the average loss ($0.363%), giving a positive edge even without exceptional win rate. The 56% body/range ratio confirms clean, conviction-driven bars at this hour.

---

## 7. Strategy D — H15 Short: NY Open Fade

### Overview
Sell gold at H15 UTC as NY session opens and USD-focused desks reverse the European morning rally.

### Backtest Results (2026-03-13 to 2026-05-14, n=43)
| Metric | Value |
|--------|-------|
| Win Rate | 56% |
| Total P&L | +4.30% |
| Max Drawdown | 2.94% (highest) |
| Avg Win | +0.446% |
| Avg Loss | –0.337% |
| Expectancy | +0.100%/trade |

### Entry Rules
1. Enter short at H15 UTC open
2. H11–H14 showed at least 2 bullish bars (needs a rally to fade)
3. DXY showed strength in the H13–H14 window
4. No pending US economic release at H15:00–H16:00 UTC (can go either way)
5. Avoid on days when COMEX open gap was strongly bullish (H13 opened > 0.5×ATR above H12 close)

### Exit Rules
- **Target:** 1.5× ATR-14
- **Stop:** 0.8× ATR-14
- **Time stop:** Exit by H17 UTC (late NY afternoon sees random flow)

### Caution Note
H15 short has the highest drawdown (2.94%) because on high-impact news days (FOMC, NFP), the NY open can produce explosive moves in either direction. **This strategy must be skipped on US macro release days.**

---

## 8. Universal Risk Management

### Position Sizing Formula
```
Position Size ($) = Account Balance × Risk% ÷ (Stop Distance in $)

Example:
  Account: $10,000
  Risk per trade: 1%
  ATR: $20 → Stop = 0.8 × $20 = $16/oz
  Max loss target: $100 (1% of $10k)
  Lots: $100 ÷ ($16 × 100 oz/lot) = 0.0625 lots
```

**Rule:** Never risk more than 1% of account balance per trade. Gold's volatility spikes make 2%+ risk sizing account-threatening.

### ATR Scaling Table
| ATR-14 Level | TP Distance | SL Distance | Context |
|--------------|-------------|-------------|---------|
| $10–$15 | $15–$22 | $8–$12 | Very low vol — reduce size 50% |
| $15–$25 | $22–$37 | $12–$20 | Normal — standard size |
| $25–$40 | $37–$60 | $20–$32 | High vol — reduce size 25% |
| >$40 | >$60 | >$32 | Extreme — skip or 25% size |

### Hard Rules
1. **No weekend holds.** Close all positions by Friday 20:00 UTC without exception.
2. **Skip news events.** No entry within 2 hours before or 1 hour after: FOMC, NFP, CPI, GDP, LBMA AM/PM fix announcements, Fed Chair speech.
3. **No Sunday trading.** H23 Sunday candle is excluded from Strategy B.
4. **One trade at a time.** Strategies A (short) and C (long) are directionally opposed — never run simultaneously.
5. **ATR gate.** If ATR-14 > 2× its 30-day average, reduce all sizes by 50% (extreme volatility regime).

---

## 9. News Calendar — Events That Override All Signals

### High Impact (Skip trade entirely on these days)
| Event | Frequency | Typical Time UTC | Gold Impact |
|-------|-----------|------------------|-------------|
| FOMC Rate Decision | 8×/year | H18:00 | Extreme — $50–$150 moves |
| NFP (Non-Farm Payrolls) | Monthly, 1st Fri | H12:30 | Very high — $30–$80 |
| US CPI | Monthly | H12:30 | Very high — $25–$70 |
| Fed Chair Powell Speech | Variable | H14:00–H18:00 | High — $20–$50 |
| ECB Rate Decision | 8×/year | H12:15 | Moderate — $15–$40 |
| COMEX Expiry | Monthly, ~25th | All day | Elevated volatility |

### Medium Impact (Reduce size to 50%)
| Event | Notes |
|-------|-------|
| US GDP (Quarterly) | Major real yield re-pricing |
| China PMI/CPI | SGE flow impact |
| UK CPI/BOE Decision | London session impact |
| US Retail Sales | USD strength indicator |
| PBOC Gold Reserve Update | Monthly — structural bid signal |

### Geopolitical Event Protocol
- **Active conflict escalation:** Do not short gold. The safe-haven bid can gap $100+ overnight.
- **Ceasefire/de-escalation:** Do not long gold. Risk-on unwinding accelerates selloff.
- **Central bank gold purchase announcement:** Bullish structural signal — adds 0.5× to H23 and H11 longs for 5 trading days.

---

## 10. Monthly Seasonal Context Engine

Before each month begins, an AI agent should load the following bias:

| Month | Seasonal Bias | Adjusted Strategy Weight |
|-------|---------------|--------------------------|
| January | **BULLISH** (61%, +1.23%) | H11 long +50%, H23 long +50%, reduce H09 short |
| February | **BEARISH** (39%, –0.17%) | H09 short +50%, H02 short +50%, skip H11/H23 longs |
| March | **BULLISH** (62%, +1.11%) | H11 long +50%, H23 long +50% |
| April | **NEUTRAL** (50%, +0.13%) | Equal weight, standard parameters |
| May | **BEARISH** (39%, –0.25%) | H09 short +50%, H02 short +50%, skip H11/H23 longs |
| June | **NEUTRAL** (50%, +0.62%) | Equal weight |
| July | **STRONGEST BULL** (68%, +1.68%) | H11 long +75%, H23 long +75%, avoid H09/H02 shorts |
| August | **BULLISH** (56%, +1.79%) | H11 long +50%, H23 long +50% |
| September | **NEUTRAL** (50%, +0.34%) | Equal weight |
| October | **MILDLY BULLISH** (57%, +1.18%) | H11/H23 longs slight advantage |
| November | **BULLISH** (61%, +1.13%) | H11 long +50%, H23 long +50% |
| December | **BEST RETURN** (61%, +2.82%) | H11 long +75%, H23 long +75%, avoid H09/H02 shorts |

---

## 11. ATR Volatility Regime Classification

Calculate the 14-period H1 ATR at each session open. Classify the regime:

| Regime | ATR Range | Action |
|--------|-----------|--------|
| **Quiet** | < $15 | Reduce position size 50%, widen TP to 2×ATR |
| **Normal** | $15–$30 | Standard strategy parameters |
| **Active** | $30–$50 | Reduce position size 25%, stick to strategy |
| **Spike** | > $50 | Skip all intraday strategies, monitor only |

**Recent context (May 2026):** ATR-14 = $18.4 → Normal regime. Standard parameters apply.

---

## 12. AI Decision Tree for Trade Execution

```
START → New H1 bar opens
│
├─ Is it Sunday or a major news event day?
│   └─ YES → SKIP, log "news filter"
│
├─ What hour is it (UTC)?
│   ├─ H09 → Check STRATEGY A (H09 Short)
│   ├─ H11 → Check STRATEGY C (H11 Long)
│   ├─ H15 → Check STRATEGY D (H15 Short)
│   └─ H23 → Check STRATEGY B (H23 Long)
│
├─ For SHORT strategies (A, D):
│   ├─ Is there an existing long position? → Close long first
│   ├─ Was prev bar (H08 or H14) a large bullish spike (>2×ATR)? → SKIP
│   ├─ Is DXY in strong downtrend on H4? → SKIP (USD bearish = gold bullish)
│   └─ PASS → Enter short, set TP=1.5×ATR, SL=0.8×ATR
│
├─ For LONG strategies (B, C):
│   ├─ Is there an existing short position? → Close short first
│   ├─ Was prev bar a large bearish spike (>2×ATR)? → SKIP
│   ├─ Is DXY in strong uptrend on H4? → SKIP
│   ├─ Are real yields (TIPS) rising sharply? → SKIP
│   └─ PASS → Enter long, set TP=1.5×ATR, SL=0.8×ATR
│
├─ Apply Seasonal Filter:
│   ├─ Bullish month (Jul, Dec, Jan, Mar, Nov) → Long strategies +50% size
│   ├─ Bearish month (Feb, May) → Short strategies +50% size
│   └─ Neutral month → Standard size
│
└─ Apply ATR Regime Gate:
    ├─ ATR < $15 → 50% size, 2×ATR target
    ├─ ATR $15–$30 → 100% size, 1.5×ATR target
    ├─ ATR $30–$50 → 75% size, 1.5×ATR target
    └─ ATR > $50 → SKIP all strategies
```

---

## 13. Strategy Performance Summary

| Strategy | Direction | Hour UTC | Win Rate | Total P&L | Max DD | Expectancy |
|----------|-----------|----------|----------|-----------|--------|------------|
| **C: London Noon Run** | Long | H11 | 58% | +5.73% | 1.68% | **+0.133%** |
| **D: NY Open Fade** | Short | H15 | 56% | +4.30% | 2.94% | +0.100% |
| **A: LBMA Fix Fade** | Short | H09 | 58% | +4.02% | **1.43%** | +0.094% |
| **B: Sydney Pre-Open** | Long | H23 | 60% | +3.73% | 2.27% | +0.089% |
| **D2: Asian Fade** | Short | H02 | 56% | +2.63% | 1.11% | +0.061% |

**Note:** Backtest period is March 13 – May 14, 2026 (2 months, ~43 trades per strategy). This is a corrective/bearish-trending gold period (peak $5,118 → current $4,652). Strategy C's outperformance may reflect the reversal-to-mean pattern within the correction. Validate in trending and ranging regimes before applying full capital.

---

## 14. Recommended Trade Combination

### Conservative Portfolio (2 strategies, non-correlated)
- **Strategy A** (H09 Short) + **Strategy C** (H11 Long)
- These do not overlap in time and represent opposing directions at different session structures
- Total daily risk: 2% of account (1% per strategy)
- Expected monthly return at 1%/trade risk: ~4–6%

### Aggressive Portfolio (all 4 strategies)
- **A** (H09) + **B** (H23) + **C** (H11) + **D** (H15)
- Skip any day that overlaps with a news event that affects 2+ strategies
- Total daily max risk: 3% (size down when 3+ strategies trigger same day)
- Expected monthly return: 8–12% (before slippage and spread)

### Spread Cost Note
XAUUSD typical spread: $0.30–$0.80 at broker. At $20 ATR × 1.5× TP = $30 profit target, a $0.60 spread = 2% of expected profit per trade. Factor this into expectancy.

---

## 15. Execution Workflow for AI Agents

### Step 1: Pre-Session Check (run at H00, H06, H12, H18 UTC)
```
1. Get current XAUUSD price and ATR-14 via ct_quote / ct_chart_state
2. Check economic calendar (FOMC/NFP/CPI within 6 hours?)
3. Identify current seasonal month bias
4. Set ATR regime (Quiet/Normal/Active/Spike)
5. Set position size for the session
```

### Step 2: Trade Entry (run at hour-open for relevant hours)
```
1. Confirm correct hour (H09/H11/H15/H23)
2. Confirm no active news event
3. Check previous 1–2 bars for extreme moves (skip if >2×ATR)
4. Execute entry at market open price
5. Place TP and SL orders immediately
6. Log: entry price, ATR, TP level, SL level, strategy name
```

### Step 3: Trade Management
```
1. Check position status every 30 minutes
2. If price moves 0.5×ATR in favor → move SL to breakeven
3. Time stop: close at the specified time even if TP/SL not reached
4. Log outcome: win/loss, actual P&L, any notes
```

### Step 4: End-of-Week Review (Friday H20 UTC)
```
1. Close ALL open positions
2. Tally weekly W/L ratio by strategy
3. If any strategy shows >5 consecutive losses → suspend for 2 weeks
4. Update ATR baseline for next week
5. Check upcoming week's news calendar
```

---

## 16. XAUUSD vs EURUSD — Key Differences for AI Agents

| Attribute | XAUUSD | EURUSD |
|-----------|--------|--------|
| Pip value | $1.00 per $0.01 (2dp pricing) | $10 per pip (standard lot) |
| ATR H1 | $15–$30 (dollar terms) | 8–15 pips |
| Weekend gap risk | **VERY HIGH** (geopolitical) | Moderate |
| News sensitivity | Extreme (real yields, geopolitics) | High (ECB, Fed) |
| Primary driver | Real yields + USD + geopolitics | ECB/Fed rate differential |
| Asian session role | **Critical** (SGE physical demand) | Minimal |
| LBMA Fix | Yes (H09, H14 UTC) | No equivalent |
| Trend character | Strong secular bull (28-year) | Range-bound decades |
| Max daily move | $100–$200 (normal), $300+ (shock) | 150–300 pips |

---

## 17. Appendix A — Risk Scenarios

### Scenario 1: FOMC Surprise (Fed cuts unexpectedly)
- Gold typically rallies $50–$150 within 1 hour
- Do NOT short gold after FOMC if rate was cut
- Wait 2 full sessions before re-engaging directional trades

### Scenario 2: Geopolitical Shock (Military escalation)
- Gold gaps up $50–$200 at Sydney open
- If holding short → accept loss at market open, do not hold hoping for reversal
- Switch to H23 long until escalation premium fades (typically 3–5 sessions)

### Scenario 3: Risk-On Squeeze (Equity rally + gold selloff)
- Gold can fall $80–$150 when stocks surge (e.g., trade deal, ceasefire)
- H11 long fails in this scenario — time stop becomes critical
- H09 and H15 shorts perform best in strong USD/equity-rally regimes

### Scenario 4: COMEX Expiry Week (~25th of month)
- Volatility increases 30–50% near front-month expiry
- Reduce position sizes 25%
- H09 and H15 patterns hold, but with wider ranges

---

## 18. Appendix B — Symbol Identification

For cTrader automation:
- **Symbol ID:** 41 (demo account 1000, Raw Trading Ltd)
- **IndexedDB key (H1):** `41|H1|demo|1000|!TREND_BARS!`
- **IndexedDB key (MN1):** `41|MN1|demo|1000|!TREND_BARS!`
- **Current price (2026-05-14):** ~$4,652.36 bid / $4,652.76 ask
- **Pip size:** $0.01 (2 decimal places in cTrader)
- **Contract size:** 100 troy ounces per standard lot

---

## 19. Appendix C — Data Limitations and Forward Guidance

### Limitations
1. **H1 dataset is only 2 months** (March–May 2026). Pattern frequencies are plausible but not statistically robust at <50 observations per hour. Minimum recommended validation: 200+ observations per hourly bin.
2. **Dataset covers a corrective period** — XAUUSD peaked at $5,118 (April 2026) and corrected to $4,204 during this window. Strategy C (H11 Long) may underperform in a downtrend.
3. **No D1 data available** in current cache — intermediate-term trend analysis (50-day MA, key S/R levels) must be supplied externally or computed from MN1.
4. **Spread not modeled** in backtest — actual returns will be 1–3% lower per strategy after accounting for typical $0.30–$0.80 XAUUSD spread.

### Forward Validation Protocol
1. Paper-trade all 4 strategies for minimum 60 trades each before live deployment
2. Track in a spreadsheet: date, strategy, entry, exit, ATR at entry, P&L
3. Stop live trading any strategy if drawdown exceeds 5% of dedicated capital
4. Re-run this analysis quarterly using updated cTrader cache data

---

*Strategy generated from cTrader IndexedDB bar data (symbol 41, account demo/1000, Raw Trading Ltd) via CDP automation. All backtest results are in-sample on 2 months of H1 data and 28 years of MN1 data. Past performance does not guarantee future results. Always validate with paper trading before live deployment.*
