"use client";

import { readLocal, writeLocal } from "@/lib/storage/local";
import type { WatchlistItem } from "./types";

export type { WatchlistItem } from "./types";

const KEY = "marketlab.watchlist.v1";

export function readWatchlist(): WatchlistItem[] {
  return readLocal<WatchlistItem[]>(KEY, []);
}

export function addToWatchlist(item: Omit<WatchlistItem, "addedAt">): WatchlistItem[] {
  const current = readWatchlist();
  if (current.some((w) => w.symbol === item.symbol)) return current; // already on the list
  const next = [...current, { ...item, addedAt: Date.now() }];
  writeLocal(KEY, next);
  return next;
}

export function removeFromWatchlist(symbol: string): WatchlistItem[] {
  const next = readWatchlist().filter((w) => w.symbol !== symbol);
  writeLocal(KEY, next);
  return next;
}
