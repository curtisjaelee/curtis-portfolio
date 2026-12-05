---
title: Is the Stock Market a Random Walk?
short_title: Random Walk?
year: 2026
context: UCLA COMPTNG 16A final project
summary: Testing the Black–Scholes random-walk assumptions on five years of daily prices for 463 S&P 500 stocks, then asking whether machine learning can do better.
outcome: 4.7×
outcome_label: more extreme days than the normal model predicts
problem: Black–Scholes assumes daily returns are normal, independent from day to day, and spread out like √t. Do real stock prices actually behave that way?
approach: "Cleaned 619,040 rows down to 463 stocks × 1,258 days, then ran six tests: distribution, √t scaling, diversification, a VaR backtest, betas and two time-split ML models."
result: The random walk describes an ordinary day well, but misses fat tails, losses that cluster, and volatility that changes over time.
data: [Python, pandas, NumPy, Hypothesis testing, Logistic regression, Linear regression, Backtesting, matplotlib]
lead: data
featured: true
order: 1
downloads:
  - label: Full report (PDF)
    href: ./report.pdf
  - label: Jupyter notebook
    href: ./notebook.ipynb
links:
  dataset: https://www.kaggle.com/datasets/camnugent/sandp500
---

<div class="stat-row">
<div><b>4.7×</b><span>more days beyond 3 standard deviations than a normal curve predicts</span></div>
<div><b>10 stocks</b><span>remove 90% of the risk diversification can remove</span></div>
<div><b>24%</b><span>of stocks where an ML model beat "always guess up"</span></div>
</div>

## The scorecard

| # | Question | Did the random walk hold? |
|---|---|---|
| 1 | Are daily log returns normally distributed? | In the middle, yes. In the tails, no |
| 2 | Does risk grow like √t? | Up to ~10 days, yes. Over a quarter, no |
| 3 | Does diversification reduce risk as the formula says? | Yes, almost exactly |
| 4 | Does a normal 99% VaR predict real losses? | Right frequency, wrong size, and breaches cluster |
| 5 | Do betas drift toward 1 over time (Blume)? | No, they spread out |
| 6 | Can a model predict tomorrow's direction, or next month's volatility? | Direction: no. Volatility: not with a simple model |

## 1. Are daily returns normal? <span class="verdict broke">Broke in the tails</span>

If prices follow a random walk, daily log returns should form a bell curve. AAPL's don't: the peak is
much taller than a normal curve with the same mean and spread, and the two biggest moves (−8.3% and +7.9%, both the day
after an earnings announcement) are days a normal curve treats as almost impossible.

<figure class="chart"><iframe src="./q1-fat-tails.html" height="400" title="AAPL daily log returns versus a normal curve"></iframe><figcaption>Hover a bar for its range. Same shape across all 463 stocks: 1.28% of days fall beyond 3 sd vs. 0.27% predicted, excess kurtosis averages 11.5 (normal = 0), and skew is −0.42, so big down days outnumber big up days.</figcaption></figure>

## 2. Does risk grow like √t? <span class="verdict held">Held short term</span>

If days are independent, variances add, so an n-day move should be √n times a 1-day move. That's the rule
used to scale a 1-day VaR to 10 days. It holds to about two weeks (98% at 5 days, 96% at 10), then the real
spread falls behind: 87% at 60 days. Returns partly reverse over a quarter, so the √n rule slightly *overstates*
long-horizon risk.

<figure class="chart"><iframe src="./q2-sqrt-n.html" height="380" title="Actual versus square-root-of-n standard deviation"></iframe><figcaption>Hover for the exact ratio at each horizon. Caveat: five years hold only ~21 separate 60-day windows per stock, so the long end is noisy.</figcaption></figure>

## 3. Does diversification work? <span class="verdict held">Held</span>

For an equal-weight portfolio of n stocks, variance should fall toward the average covariance between stocks.
I drew 200 random portfolios at every size from 1 to 50. The simulation sits right on top of the formula.

<figure class="chart"><iframe src="./q3-diversification.html" height="400" title="Diversification curve"></iframe><figcaption>The floor is market risk, the part every stock shares. It's about a quarter of a single stock's variance, and no amount of diversification within stocks removes it.</figcaption></figure>

## 4. How good is a normal 99% VaR? <span class="verdict broke">Right count, wrong size</span>

I estimated a one-day 99% VaR for a $1M equal-weight portfolio on the first three years, then tested it on the
next 502 days. Both methods were breached on 0.8% of days (4 of 502), close to the 1% target. The details are
less reassuring:

- **Fat tails, in dollars:** historical VaR ($24,503) is 21% larger than normal VaR ($20,272).
- **Breaches cluster:** two came on back-to-back trading days (June 24 and 27, 2016, after the Brexit vote). Under independence that should almost never happen.
- **VaR says how often, not how much:** on breach days, losses were 1.3–2× the VaR.
- **It was tested in a calm market:** 2017 volatility was about half of 2015–16 (see question 6).

<figure class="chart"><iframe src="./q4-var-backtest.html" height="420" title="VaR backtest, February 2016 to February 2018"></iframe><figcaption>Hover any day for its P&L. Dots are the four breach days.</figcaption></figure>

## 5. Do betas move toward 1? <span class="verdict broke">Reversed</span>

Using the single-index model (the equal-weight average of all stocks as the market), betas ranged from 0.31 to 2.07.
Utilities had the lowest (ED, SO, DUK, XEL, EIX), and energy and materials the highest (FCX, CHK, WMB, MRO, URI),
because the 2014–16 oil crash was the market's biggest swing factor. AAPL's beta was 0.81.

Blume's adjustment says betas regress toward 1, so regressing later betas on earlier ones should give a slope below 1.
I got **1.37**: high betas got higher and low betas got lower. The ranking was stable but the spread widened, so a beta
estimated in 2013–15 would have misjudged 2016–18 risk.

<figure class="chart"><iframe src="./q5-blume.html" height="420" title="Beta 2013 to 2015 versus beta 2016 to 2018"></iframe><figcaption>Hover any dot to see the stock. Points above the dashed line got more market-sensitive.</figcaption></figure>

## 6. Can a model predict the market? <span class="verdict held">Direction: no</span>

**Direction.** If prices are a random walk, past returns shouldn't predict tomorrow's direction. I trained a logistic
regression from scratch (gradient descent, time-ordered split, scaling fit on training data only) on four features:
today's return, the past week's return, recent volatility and the market's return. For AAPL it scored 52.7% against a
53.0% "always guess up" baseline. Across all 463 stocks it averaged 2 points *below* the baseline and beat it for only 24%.
That supports weak-form efficiency.

<figure class="chart"><iframe src="./q6a-direction.html" height="380" title="Model accuracy minus baseline across 463 stocks"></iframe><figcaption>Hover a bar to see which stocks fall there. 70% did worse than the baseline, 6% tied exactly (the model learned to always guess "up"), 24% did better. The long left tail is overfitting.</figcaption></figure>

**Volatility.** I expected this part to work, because calm and turbulent periods cluster. It didn't: a linear forecast
of next month's volatility from this month's scored R² = −1.26 for AAPL (worse than predicting the average), and only 6%
of stocks got a positive R². Two reasons:

- **Clustering fades fast:** the autocorrelation of the market's absolute daily return is 0.25 at 1 day but only 0.07 at 20 days.
- **The level of volatility shifted:** it was about 15% in 2015–16, fell to 7% in 2017 and jumped to 17% in early 2018.

<figure class="chart"><iframe src="./q6b-volatility-by-year.html" height="330" title="Market volatility by year"></iframe><figcaption>Volatility isn't constant, which contradicts Black–Scholes. Capturing it would need a model where volatility drifts back toward a long-run level (GARCH-style).</figcaption></figure>

## What I didn't expect

1. **Blume's adjustment reversed:** betas spread out instead of converging. That may reflect the 2016 commodity recovery rather than a general pattern.
2. **Volatility clustered, but couldn't be forecast a month ahead:** the clustering faded within weeks, and 2017 was unusually calm.
3. **VaR breaches arrived together**, not as independent 1% events.

## Data and limitations

[S&P 500 daily prices on Kaggle](https://www.kaggle.com/datasets/camnugent/sandp500), February 2013 to February 2018.
I dropped 35 stocks with missing history and 7 whose biggest one-day "moves" were splits, spin-offs or data errors
(DISCA, DISCK, BAX, NI, EBAY, LNT, ARNC). I kept 4 real news-driven jumps (VRTX, CHK, WMB, AMD).

- **No major crash:** the period has nothing like 2008 or 2020, so the fat tails here are probably understated.
- **Survivorship bias:** only companies in the index in 2018 are included, so the data looks safer than the real market was.
- **Not dividend-adjusted, and an equal-weight market proxy** rather than the cap-weighted index.
- **One train/test split** for questions 4 and 6. Rolling windows would give a more reliable read.
