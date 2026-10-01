export type Direction = "up" | "down" | "sideways";

export type SignalKey = "trend" | "rsi" | "maCross" | "supportResistance" | "volume";

export const SIGNAL_LABELS: Record<SignalKey, string> = {
  trend: "Trend (recent SMA direction)",
  rsi: "RSI (overbought/oversold)",
  maCross: "Moving-average cross",
  supportResistance: "Support/resistance level",
  volume: "Volume",
};

export interface QuizAttempt {
  id: string;
  timestamp: number;
  symbol: string;
  predictedDirection: Direction;
  actualDirection: Direction;
  correct: boolean;
  selectedSignals: SignalKey[];
  /** Which of the selected signals the engine judged as having actually played out. */
  signalsThatPlayedOut: SignalKey[];
}
