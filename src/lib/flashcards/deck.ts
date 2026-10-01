import type { Flashcard } from "./types";

/**
 * A static, hand-written deck of common SIE/Series 7 exam terms — general
 * securities-industry knowledge, not investment advice and not a substitute
 * for a real exam-prep course. Definitions are deliberately short (this is
 * a flashcard, not a textbook) and aimed at what the exam actually tests,
 * not full nuance. The "Charting & Technicals" category reuses concepts
 * already explained in more depth elsewhere in this app (see the dashboard
 * indicator/pattern hover glossaries) — flagged here rather than duplicated
 * verbatim, so the two don't drift out of sync.
 */
export const FLASHCARD_DECK: Flashcard[] = [
  // Regulation & Markets
  {
    id: "finra",
    category: "Regulation & Markets",
    term: "FINRA",
    definition:
      "Financial Industry Regulatory Authority — the self-regulatory organization (SRO) that licenses and oversees broker-dealers and their registered reps in the U.S.",
  },
  {
    id: "sec",
    category: "Regulation & Markets",
    term: "SEC",
    definition:
      "Securities and Exchange Commission — the federal government agency with ultimate authority over U.S. securities markets; FINRA operates under SEC oversight.",
  },
  {
    id: "sipc",
    category: "Regulation & Markets",
    term: "SIPC",
    definition:
      "Securities Investor Protection Corporation — protects customers if a brokerage fails (missing securities/cash up to set limits). It does NOT protect against market losses.",
  },
  {
    id: "reg-t",
    category: "Regulation & Markets",
    term: "Regulation T",
    definition:
      "Federal Reserve rule setting the initial margin requirement for buying securities on margin — currently 50% of the purchase price.",
  },
  {
    id: "blue-sky-laws",
    category: "Regulation & Markets",
    term: "Blue Sky Laws",
    definition: "State-level securities regulations, separate from and in addition to federal securities law.",
  },
  {
    id: "prospectus",
    category: "Regulation & Markets",
    term: "Prospectus",
    definition:
      "The legal disclosure document given to investors describing a securities offering — required before or at the time of sale for a new issue.",
  },
  {
    id: "primary-secondary-market",
    category: "Regulation & Markets",
    term: "Primary vs. Secondary Market",
    definition:
      "Primary market: where new securities are first issued (issuer raises capital directly, e.g. an IPO). Secondary market: where existing securities trade between investors (e.g. NYSE).",
  },
  {
    id: "broker-dealer",
    category: "Regulation & Markets",
    term: "Broker-Dealer",
    definition:
      "A firm acting as a broker (agent, executing trades for clients for a commission) and/or a dealer (principal, trading its own inventory for a markup/markdown).",
  },

  // Order Types & Trading
  {
    id: "market-order",
    category: "Order Types & Trading",
    term: "Market Order",
    definition: "An order to buy/sell immediately at the best available current price — guarantees execution, not price.",
  },
  {
    id: "limit-order",
    category: "Order Types & Trading",
    term: "Limit Order",
    definition:
      "An order to buy at or below (or sell at or above) a specified price — guarantees price, not execution.",
  },
  {
    id: "stop-order",
    category: "Order Types & Trading",
    term: "Stop Order (Stop-Loss)",
    definition:
      "Becomes a market order once the stock trades at or through the stop price — commonly used to limit a loss on a long position.",
  },
  {
    id: "stop-limit-order",
    category: "Order Types & Trading",
    term: "Stop-Limit Order",
    definition:
      "Becomes a limit order (not a market order) once the stop price is reached — adds price protection but risks no execution at all in a fast-moving market.",
  },
  {
    id: "gtc",
    category: "Order Types & Trading",
    term: "GTC (Good-Til-Canceled)",
    definition: "An order that stays open until it's executed or the investor cancels it, rather than expiring at end of day.",
  },
  {
    id: "day-order",
    category: "Order Types & Trading",
    term: "Day Order",
    definition: "An order that automatically expires at the end of the trading day if not executed. The default order type unless specified otherwise.",
  },
  {
    id: "short-sale",
    category: "Order Types & Trading",
    term: "Short Sale",
    definition:
      "Selling borrowed shares to profit from an expected price decline, then buying them back later to return to the lender. Loss potential is theoretically unlimited.",
  },
  {
    id: "bid-ask-spread",
    category: "Order Types & Trading",
    term: "Bid-Ask Spread",
    definition:
      "The gap between the highest price a buyer will pay (bid) and the lowest a seller will accept (ask/offer) — a narrower spread generally means more liquidity.",
  },

  // Equities & Corporate Actions
  {
    id: "common-stock",
    category: "Equities & Corporate Actions",
    term: "Common Stock",
    definition:
      "Represents ownership with voting rights; dividends are not guaranteed and common holders are paid last in a liquidation, after all creditors and preferred stockholders.",
  },
  {
    id: "preferred-stock",
    category: "Equities & Corporate Actions",
    term: "Preferred Stock",
    definition:
      "A fixed-dividend security with priority over common stock for dividends and liquidation proceeds, but typically no voting rights.",
  },
  {
    id: "cumulative-preferred",
    category: "Equities & Corporate Actions",
    term: "Cumulative Preferred Stock",
    definition: "If a dividend is skipped, it accumulates as 'arrears' and must be paid in full before any common dividend is paid.",
  },
  {
    id: "ex-dividend-date",
    category: "Equities & Corporate Actions",
    term: "Ex-Dividend Date",
    definition:
      "The first date a stock trades without the right to the next dividend — a buyer on or after this date does not receive that dividend.",
  },
  {
    id: "stock-split",
    category: "Equities & Corporate Actions",
    term: "Stock Split",
    definition:
      "Increases share count and proportionally reduces price per share (e.g. 2-for-1) — total market value is unchanged; it doesn't create value on its own.",
  },
  {
    id: "par-value",
    category: "Equities & Corporate Actions",
    term: "Par Value (Stock)",
    definition: "An arbitrary accounting value assigned to a share at issuance — for common stock it has little relation to market price.",
  },
  {
    id: "market-cap",
    category: "Equities & Corporate Actions",
    term: "Market Capitalization",
    definition: "Share price × total shares outstanding — the market's current valuation of a company's equity.",
  },

  // Debt & Fixed Income
  {
    id: "bond-basics",
    category: "Debt & Fixed Income",
    term: "Bond",
    definition:
      "A debt security — the issuer borrows the face value from investors and pays periodic interest (the coupon), returning principal at maturity.",
  },
  {
    id: "coupon-rate",
    category: "Debt & Fixed Income",
    term: "Coupon Rate",
    definition: "The fixed annual interest rate a bond pays, stated as a % of face (par) value — set at issuance and does not change.",
  },
  {
    id: "current-yield",
    category: "Debt & Fixed Income",
    term: "Current Yield",
    definition: "Annual coupon payment ÷ current market price of the bond — moves inversely with price, unlike the fixed coupon rate.",
  },
  {
    id: "ytm",
    category: "Debt & Fixed Income",
    term: "Yield to Maturity (YTM)",
    definition:
      "The total annualized return if a bond is held to maturity, accounting for coupon payments, price paid, and the gain/loss to par at maturity.",
  },
  {
    id: "bond-price-rate-relationship",
    category: "Debt & Fixed Income",
    term: "Bond Price vs. Interest Rates",
    definition:
      "Inverse relationship: when market interest rates rise, existing bond prices fall (their fixed coupon becomes less attractive), and vice versa.",
  },
  {
    id: "municipal-bond",
    category: "Debt & Fixed Income",
    term: "Municipal Bond",
    definition: "Debt issued by a state/local government; interest is generally exempt from federal income tax (and often state tax for in-state residents).",
  },
  {
    id: "callable-bond",
    category: "Debt & Fixed Income",
    term: "Callable Bond",
    definition:
      "Gives the issuer the right to redeem the bond before maturity, usually when rates have fallen — a real risk for the holder, who then has to reinvest at lower rates.",
  },
  {
    id: "credit-rating",
    category: "Debt & Fixed Income",
    term: "Credit Rating",
    definition: "An agency's (e.g. Moody's, S&P) assessment of an issuer's ability to repay debt — lower-rated ('junk'/high-yield) bonds pay higher coupons to compensate for higher default risk.",
  },

  // Options
  {
    id: "call-option",
    category: "Options",
    term: "Call Option",
    definition: "Gives the buyer the right (not obligation) to BUY the underlying at the strike price before/at expiration — bought when expecting the price to rise.",
  },
  {
    id: "put-option",
    category: "Options",
    term: "Put Option",
    definition: "Gives the buyer the right (not obligation) to SELL the underlying at the strike price before/at expiration — bought when expecting the price to fall.",
  },
  {
    id: "strike-price",
    category: "Options",
    term: "Strike Price",
    definition: "The fixed price at which an option's underlying can be bought (call) or sold (put) if the option is exercised.",
  },
  {
    id: "premium-option",
    category: "Options",
    term: "Premium (Options)",
    definition: "The price the option buyer pays the seller (writer) up front — the maximum the buyer can lose is the premium paid.",
  },
  {
    id: "itm-otm",
    category: "Options",
    term: "In the Money / Out of the Money",
    definition:
      "A call is in-the-money when the stock price is above the strike (put: below). Out-of-the-money is the reverse — exercising would not be profitable.",
  },
  {
    id: "covered-call",
    category: "Options",
    term: "Covered Call",
    definition:
      "Selling a call option while owning the underlying shares — caps upside in exchange for premium income, a common income-generating strategy.",
  },

  // Accounts & Margin
  {
    id: "margin-account",
    category: "Accounts & Margin",
    term: "Margin Account",
    definition: "An account that lets an investor borrow from the broker-dealer to buy securities, using the securities themselves as collateral.",
  },
  {
    id: "maintenance-margin",
    category: "Accounts & Margin",
    term: "Maintenance Margin",
    definition:
      "The minimum equity % a margin account must keep after a purchase (FINRA minimum 25% for long positions) — falling below it triggers a margin call.",
  },
  {
    id: "margin-call",
    category: "Accounts & Margin",
    term: "Margin Call",
    definition: "A demand from the broker-dealer for the investor to deposit more cash/securities after equity falls below the maintenance requirement.",
  },
  {
    id: "cash-account",
    category: "Accounts & Margin",
    term: "Cash Account",
    definition: "An account where securities must be paid for in full by settlement — no borrowing against positions.",
  },
  {
    id: "discretionary-account",
    category: "Accounts & Margin",
    term: "Discretionary Account",
    definition: "An account where the client has given the rep written authority to decide asset, and action (buy/sell), without asking first each time.",
  },
  {
    id: "suitability",
    category: "Accounts & Margin",
    term: "Suitability",
    definition: "The requirement that a recommendation be appropriate for a specific customer's profile — objectives, risk tolerance, time horizon, and financial situation.",
  },

  // Charting & Technicals — ties directly into this app's own dashboard
  {
    id: "support-level",
    category: "Charting & Technicals",
    term: "Support Level",
    definition:
      "A price zone where a security has historically stopped falling and reversed higher — read as a level buyers have defended before, not a guarantee. (See the dashboard's S/R pattern detector for a live example.)",
  },
  {
    id: "resistance-level",
    category: "Charting & Technicals",
    term: "Resistance Level",
    definition:
      "A price zone where a security has historically stopped rising and reversed lower — the mirror of support. (See the dashboard's S/R pattern detector.)",
  },
  {
    id: "moving-average",
    category: "Charting & Technicals",
    term: "Moving Average",
    definition:
      "The average closing price over a fixed lookback window (e.g. 20 or 50 days), recalculated each bar — smooths noise to show the underlying trend direction.",
  },
  {
    id: "golden-cross",
    category: "Charting & Technicals",
    term: "Golden Cross",
    definition: "When a shorter-term moving average crosses above a longer-term one — classically read as a bullish trend-change signal.",
  },
  {
    id: "death-cross",
    category: "Charting & Technicals",
    term: "Death Cross",
    definition: "When a shorter-term moving average crosses below a longer-term one — classically read as a bearish trend-change signal.",
  },
  {
    id: "rsi-term",
    category: "Charting & Technicals",
    term: "RSI (Relative Strength Index)",
    definition:
      "A momentum oscillator (0-100) — classically, above 70 is read as overbought and below 30 as oversold. (Try it live on the dashboard or in Practice mode.)",
  },
];
