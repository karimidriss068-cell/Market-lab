export interface Bar {
  /** Unix seconds, UTC. Whole days (1day/1week/1month bars) land on UTC midnight. */
  time: number;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}
