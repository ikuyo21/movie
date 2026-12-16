'use client';

import { browserStore } from './browser-store';
import type { Card, Frame, MediaType } from './types';

/** Saved titles, viewing history and recent searches. None of it leaves this browser. */

const LIMIT = 200;
const SEARCHES = 5;

export interface SavedItem {
  card: Card;
  savedAt: number;
}

export interface Progress {
  seconds: number;
  duration: number;
}

export interface HistoryItem extends Progress {
  type: MediaType;
  id: string;
  title: string;
  frame: Frame;
  genres: Card['genres'];
  tint?: Card['tint'];
  season?: number;
  episode?: number;
  episodeTitle?: string;
  /** Every episode opened so far, by season and number. */
  episodes?: Record<string, Progress>;
  watchedAt: number;
}

export interface Library {
  saved: SavedItem[];
  history: HistoryItem[];
  searches: string[];
}

type Ref = Pick<Card, 'type' | 'id'>;

const empty: Library = { saved: [], history: [], searches: [] };

/** A film from one catalogue has no page in the other, so each keeps a list of its own. */
const nameOf = () =>
  document.documentElement.dataset.catalogue === 'tmdb' ? 'film-library:tmdb:v1' : 'film-library:v1';

const store = browserStore<Library>(nameOf, empty, (raw) => ({
  saved: Array.isArray(raw.saved) ? raw.saved : [],
  history: Array.isArray(raw.history) ? raw.history : [],
  searches: Array.isArray(raw.searches) ? raw.searches : [],
}));

export const useLibrary = store.use;
export const readLibrary = store.get;
export const clearEverything = store.clear;

const same = (a: Ref, b: Ref) => a.type === b.type && a.id === b.id;

export function isSaved(library: Library, card: Ref) {
  return library.saved.some((item) => same(item.card, card));
}

export function toggleSaved(card: Card) {
  const library = store.get();
  const saved = isSaved(library, card)
    ? library.saved.filter((item) => !same(item.card, card))
    : [{ card, savedAt: Date.now() }, ...library.saved].slice(0, LIMIT);
  store.set({ ...library, saved });
}

const episodeKey = (season: number, episode: number) => `${season}-${episode}`;

/** One entry per title. A series is listed under the episode you were last on. */
export function recordProgress(item: Omit<HistoryItem, 'watchedAt' | 'episodes'>) {
  const library = store.get();
  const before = findProgress(library, item);
  const { season, episode, seconds, duration } = item;
  const episodes =
    season === undefined || episode === undefined
      ? undefined
      : { ...before?.episodes, [episodeKey(season, episode)]: { seconds, duration } };
  const rest = library.history.filter((entry) => entry !== before);
  store.set({ ...library, history: [{ ...item, episodes, watchedAt: Date.now() }, ...rest].slice(0, LIMIT) });
}

export function findProgress(library: Library, card: Ref) {
  return library.history.find((entry) => same(entry, card));
}

export function episodeProgress(item: HistoryItem | undefined, season: number, episode: number) {
  return item?.episodes?.[episodeKey(season, episode)];
}

export function forget(item: Ref) {
  const library = store.get();
  store.set({ ...library, history: library.history.filter((entry) => !same(entry, item)) });
}

export function clearHistory() {
  store.set({ ...store.get(), history: [] });
}

export function rememberSearch(text: string) {
  const library = store.get();
  const rest = library.searches.filter((entry) => entry.toLowerCase() !== text.toLowerCase());
  store.set({ ...library, searches: [text, ...rest].slice(0, SEARCHES) });
}

export function clearSearches() {
  store.set({ ...store.get(), searches: [] });
}

export function isFinished(item: Progress) {
  return item.duration > 0 && item.seconds / item.duration >= 0.95;
}

/** Started, and not so near the end that it counts as finished. */
export function isUnfinished(item: Progress) {
  return item.seconds > Math.min(10, item.duration * 0.05) && !isFinished(item);
}
