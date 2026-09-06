/**
 * Shared with the candlestick chart's own up/down colors — MACD's
 * histogram reuses these too, since "positive momentum vs. negative
 * momentum" is the same visual language as "gain vs. loss".
 */
export const GAIN = "#7CA37A";
export const LOSS = "#B5564A";

// Indicator overlay lines stay within the black/white/navy system —
// differentiated by opacity and dash pattern, not by introducing new hues.
export const OVERLAY_PRIMARY = "rgba(255, 255, 255, 0.75)";
export const OVERLAY_SECONDARY = "rgba(255, 255, 255, 0.4)";
export const REFERENCE_LINE = "rgba(255, 255, 255, 0.2)";
