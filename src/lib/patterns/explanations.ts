import type { PatternType } from "./types";

export interface PatternExplainer {
  title: string;
  whatItIs: string;
  whatItSignals: string;
  /** The point of this feature: real limitations, not textbook confidence. */
  reliability: string;
}

const SUPPORT_RELIABILITY =
  "Take this with real skepticism. A level's significance roughly scales with how many times it's been tested and over how long a span — two touches a week apart is much weaker evidence than three touches spread over two years, and this detector weights them the same. It's a zone, not a laser-precise price; treat the exact number as approximate, not a line in the sand. Many technicians believe each successful test wears the level down a little (the idea being that fewer buyers are left waiting at that price next time) — that's a widely-held practitioner heuristic, not something with solid empirical backing behind it. Separately, once a level is broken decisively — a close below it, not just a brief wick through — it very often flips into resistance on the next retest. Round numbers ($100, $50) act as psychological support independent of any historical touches, which this detector has no way to account for. Most importantly: this is a backward-looking cluster of past reversals, not a prediction. It says buyers showed up here before — not that they will again.";

const RESISTANCE_RELIABILITY =
  "Take this with real skepticism, symmetric to support. More touches over a longer span is stronger evidence than a couple of touches close together, and this detector doesn't weight for that. It's a zone, not an exact price. Each rejection wears the level down a bit, and a decisive close above it often flips it into support on a later retest. Round numbers act as resistance independent of history, which isn't captured here. This reflects where sellers showed up in the past — it doesn't guarantee they'll show up again.";

const CROSSOVER_RELIABILITY_SHARED =
  "Be skeptical of the hype around this signal specifically. It's lagging by construction — both lines are trailing averages, so the cross typically confirms a trend change well after it's already underway, often after a meaningful chunk of the move has happened. Backtests generally find it performs closer to buy-and-hold than its reputation suggests, once you account for that lag, and it can whipsaw badly in sideways markets — producing a cluster of crosses in quick succession that would have chopped up anyone trading it mechanically. It tends to look far more impressive in hindsight on a chart than as a live signal. One more thing specific to this chart: this is a 50/200-*period* cross, computed on whatever interval you've selected — if you're viewing an intraday timeframe, that's not the classic 50/200-*day* cross most financial commentary is actually referring to.";

export const PATTERN_EXPLAINERS: Record<PatternType, PatternExplainer> = {
  support: {
    title: "Support",
    whatItIs:
      "A price level where the instrument has repeatedly stopped falling and reversed higher. Found here by clustering swing lows that occurred within about 1.5% of each other.",
    whatItSignals:
      "Traditionally read as a zone where buying pressure has previously overwhelmed selling — traders watch it as a potential place for a bounce, and often place stop-losses just below it.",
    reliability: SUPPORT_RELIABILITY,
  },
  resistance: {
    title: "Resistance",
    whatItIs:
      "A price level where the instrument has repeatedly stopped rising and reversed lower. Found here by clustering swing highs that occurred within about 1.5% of each other.",
    whatItSignals:
      "Traditionally read as a zone where selling pressure has previously overwhelmed buying — traders watch it as a potential ceiling, and a decisive close above it is often read as a bullish breakout.",
    reliability: RESISTANCE_RELIABILITY,
  },
  golden_cross: {
    title: "Golden Cross",
    whatItIs: "The 50-period simple moving average crossing above the 200-period simple moving average.",
    whatItSignals:
      "One of the most widely-followed \"long-term bullish\" signals in retail technical analysis — read as confirmation that the shorter-term trend has turned up relative to the longer-term trend.",
    reliability: CROSSOVER_RELIABILITY_SHARED,
  },
  death_cross: {
    title: "Death Cross",
    whatItIs: "The 50-period simple moving average crossing below the 200-period simple moving average.",
    whatItSignals:
      "The bearish mirror of the golden cross — read as confirmation the shorter-term trend has turned down relative to the longer-term trend.",
    reliability:
      CROSSOVER_RELIABILITY_SHARED +
      " Worth knowing: because it's so lagging, it's a commonly-cited caution among traders that death crosses on major indices show up close to local bottoms about as often as they precede further declines — that's a widely-repeated observation, not something backed by rigorous data here, but it's a fair reason not to treat the signal as automatically bearish. The signal can mark exhaustion of a move rather than the start of one.",
  },
  trendline_break_support: {
    title: "Support Trendline Break",
    whatItIs:
      "A line connecting the two most recent swing lows, extended forward. This break fired because a later close moved more than ~0.4% below that projected line.",
    whatItSignals:
      "Traditionally read as an early sign the prior uptrend is losing control — sellers have overwhelmed the buyers who'd been defending that rising floor.",
    reliability:
      "This is the pattern type here I'd trust the least, and you should know why: trendlines are inherently subjective. This detector draws a line through exactly the two most recent swing pivots — a human analyst might instead fit a line through three or more touches and get a different line with a different break point, or judge that no valid trendline exists yet. A different pivot-detection window (how many bars count as a \"swing\") would also shift which points get picked. Read this as \"price moved decisively past one reasonable way of drawing a trendline through the two most recent swings,\" not \"the market broke its trendline.\" Trendline breaks are also prone to false breakouts (bull/bear traps) — price pokes through, triggers stops and breakout buyers, then reverses back inside within a few bars. A break that holds for several subsequent bars is far more meaningful than a single-bar poke through.",
  },
  trendline_break_resistance: {
    title: "Resistance Trendline Break",
    whatItIs:
      "A line connecting the two most recent swing highs, extended forward. This break fired because a later close moved more than ~0.4% above that projected line.",
    whatItSignals:
      "Traditionally read as an early sign the prior downtrend is losing control — buyers have overwhelmed the sellers who'd been capping price at that descending ceiling.",
    reliability:
      "Same caveat as the support version, mirrored: this line connects only the two most recent swing highs, not a best-fit through more touches, so a different analyst — or a different pivot window — would likely draw a different line and get a different break point. Treat this as one reasonable interpretation, not a definitive break. False breakouts are common here too: a decisive close that holds for several bars is much more convincing than a single bar poking above the line before reversing back down.",
  },
};
