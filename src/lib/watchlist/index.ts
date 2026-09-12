"use client";

import { readLocal, writeLocal } from "@/lib/storage/local";
import type { WatchlistItem, WatchlistList } from "./types";

export type { WatchlistItem, WatchlistList } from "./types";

const LISTS_KEY = "marketlab.watchlists.v2";
const ACTIVE_LIST_KEY = "marketlab.watchlists.activeId.v1";
const LEGACY_SINGLE_LIST_KEY = "marketlab.watchlist.v1"; // pre-multi-list format

function makeDefaultList(items: WatchlistItem[] = []): WatchlistList {
  return { id: crypto.randomUUID(), name: "My Watchlist", items, createdAt: Date.now() };
}

/**
 * Reads all lists, migrating the old single-list format on first read if
 * it exists and the new format doesn't yet — so upgrading doesn't silently
 * drop whatever a user already saved before multi-list support existed.
 * Always returns at least one list (creates an empty one if there's
 * nothing at all yet).
 */
export function readLists(): WatchlistList[] {
  const existing = readLocal<WatchlistList[] | null>(LISTS_KEY, null);
  if (existing && existing.length > 0) return existing;

  const legacyItems = readLocal<WatchlistItem[]>(LEGACY_SINGLE_LIST_KEY, []);
  const migrated = [makeDefaultList(legacyItems)];
  writeLocal(LISTS_KEY, migrated);
  return migrated;
}

function writeLists(lists: WatchlistList[]): WatchlistList[] {
  writeLocal(LISTS_KEY, lists);
  return lists;
}

export function getActiveListId(): string | null {
  return readLocal<string | null>(ACTIVE_LIST_KEY, null);
}

export function setActiveListId(id: string): void {
  writeLocal(ACTIVE_LIST_KEY, id);
}

export function createList(name: string): WatchlistList[] {
  const lists = readLists();
  const next = [...lists, { id: crypto.randomUUID(), name, items: [], createdAt: Date.now() }];
  return writeLists(next);
}

export function renameList(id: string, name: string): WatchlistList[] {
  const lists = readLists();
  return writeLists(lists.map((l) => (l.id === id ? { ...l, name } : l)));
}

/** Refuses to delete the last remaining list — there's always at least one to view. */
export function deleteList(id: string): WatchlistList[] {
  const lists = readLists();
  if (lists.length <= 1) return lists;
  return writeLists(lists.filter((l) => l.id !== id));
}

export function addToList(listId: string, item: Omit<WatchlistItem, "addedAt">): WatchlistList[] {
  const lists = readLists();
  return writeLists(
    lists.map((l) => {
      if (l.id !== listId) return l;
      if (l.items.some((existing) => existing.symbol === item.symbol)) return l;
      return { ...l, items: [...l.items, { ...item, addedAt: Date.now() }] };
    })
  );
}

export function removeFromList(listId: string, symbol: string): WatchlistList[] {
  const lists = readLists();
  return writeLists(
    lists.map((l) => (l.id === listId ? { ...l, items: l.items.filter((i) => i.symbol !== symbol) } : l))
  );
}
