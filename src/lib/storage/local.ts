"use client";

/**
 * Thin, defensive wrapper around localStorage. Every feature module that
 * persists client-side (watchlist, portfolio, quiz stats) reads/writes
 * through here — not because the wrapper does much, but so there's exactly
 * one place to swap the backing store to a real database later.
 *
 * Wrapped in try/catch: localStorage throws in some private-browsing modes
 * and can hold corrupted/foreign JSON, and neither should crash the page.
 */
export function readLocal<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (raw === null) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function writeLocal<T>(key: string, value: T): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage full or unavailable — the feature degrades to "didn't save"
    // rather than crashing the page.
  }
}
