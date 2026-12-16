import { clock, watchHref } from './format';
import { isFinished, type HistoryItem } from './library';
import type { Card } from './types';

/** Enough of a card to show a title from the viewing history. */
export function historyCard(item: HistoryItem): Card {
  const { id, type, title, genres, tint, frame } = item;
  return { id, type, title, genres, tint, frame, blurb: '' };
}

export function historyHref(item: HistoryItem) {
  return watchHref(item, item.season, item.episode);
}

export function historyFacts(item: HistoryItem) {
  const place = isFinished(item) ? 'Watched' : `${clock(item.seconds)} of ${clock(item.duration)}`;
  return item.episode ? `Episode ${item.episode}, ${place}` : place;
}
