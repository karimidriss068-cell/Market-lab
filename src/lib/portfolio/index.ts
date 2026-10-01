"use client";

import { readLocal, writeLocal } from "@/lib/storage/local";
import type { Position } from "./types";

export type { Position } from "./types";

const KEY = "marketlab.portfolio.v1";

// A position counts as "long-held" (worth revisiting the original reasoning
// even while still open) past this many days.
export const LONG_HELD_DAYS = 90;

export function readPositions(): Position[] {
  return readLocal<Position[]>(KEY, []);
}

export function addPosition(input: Omit<Position, "id" | "exitPrice" | "exitDate">): Position[] {
  const position: Position = { ...input, id: crypto.randomUUID(), exitPrice: null, exitDate: null };
  const next = [...readPositions(), position];
  writeLocal(KEY, next);
  return next;
}

export function closePosition(id: string, exitPrice: number, exitDate: string): Position[] {
  const next = readPositions().map((p) => (p.id === id ? { ...p, exitPrice, exitDate } : p));
  writeLocal(KEY, next);
  return next;
}

export function deletePosition(id: string): Position[] {
  const next = readPositions().filter((p) => p.id !== id);
  writeLocal(KEY, next);
  return next;
}

export function isLongHeld(position: Position): boolean {
  const openedAt = new Date(position.entryDate).getTime();
  const ageDays = (Date.now() - openedAt) / (1000 * 60 * 60 * 24);
  return ageDays >= LONG_HELD_DAYS;
}
