import type { Card, MediaType, Tag } from './types';

/** Keeps "39 min" or "4 March 1922" together when a line runs out. */
const together = (text: string) => text.replaceAll(' ', ' ');

export function runtime(minutes?: number) {
  if (minutes === undefined) return undefined;
  if (minutes < 1) return together('under a minute');
  const whole = Math.round(minutes);
  const hours = Math.floor(whole / 60);
  const rest = whole % 60;
  if (!hours) return together(`${rest} min`);
  return together(rest ? `${hours} h ${rest} min` : `${hours} h`);
}

export function clock(seconds: number) {
  const whole = Math.max(0, Math.floor(Number.isFinite(seconds) ? seconds : 0));
  const h = Math.floor(whole / 3600);
  const m = Math.floor((whole % 3600) / 60);
  const s = String(whole % 60).padStart(2, '0');
  return h ? `${h}:${String(m).padStart(2, '0')}:${s}` : `${m}:${s}`;
}

/** The way back: "12:30", "1:02:30" or plain seconds. Null for anything else. */
export function readClock(text: string) {
  const parts = text.trim().split(':');
  const whole = parts.length <= 3 && parts.every((part) => /^\d+$/.test(part));
  if (!whole || parts.slice(1).some((part) => Number(part) > 59)) return null;
  return parts.reduce((seconds, part) => seconds * 60 + Number(part), 0);
}

/** The same as clock, in words, for screen readers. */
export function spokenClock(seconds: number) {
  const whole = Math.max(0, Math.floor(Number.isFinite(seconds) ? seconds : 0));
  const parts = [
    [Math.floor(whole / 3600), 'hour'],
    [Math.floor((whole % 3600) / 60), 'minute'],
    [whole % 60, 'second'],
  ] as const;
  const said = parts.filter(([value]) => value > 0).map(([value, unit]) => count(value, unit));
  return said.join(' ') || '0 seconds';
}

export function count(value: number, one: string, many = `${one}s`) {
  return together(`${value.toLocaleString('en')} ${value === 1 ? one : many}`);
}

export function listOf(items: string[]) {
  return new Intl.ListFormat('en-GB', { type: 'conjunction' }).format(items);
}

/** "Drama and Science fiction" becomes "Drama and science fiction". */
export function sentence(text: string) {
  return text.charAt(0).toUpperCase() + text.slice(1).toLowerCase();
}

export const typeNames: Record<MediaType, { one: string; many: string }> = {
  movie: { one: 'Film', many: 'Films' },
  tv: { one: 'Series', many: 'Series' },
  anime: { one: 'Anime', many: 'Anime' },
};

export const tagNames: Record<Tag, string> = {
  'new-episode-today': 'New episode today',
  'new-episode': 'New episode',
  'new-season': 'New season',
  'recently-added': 'Just released',
};

/** The short line under a frame. */
export function cardFacts(card: Card) {
  const parts = (card.seasons ?? 0) > 1 ? count(card.seasons ?? 0, 'season') : undefined;
  const length = parts ?? (card.episodes ? count(card.episodes, 'episode') : runtime(card.minutes));
  return [card.year, length].filter(Boolean).join(', ');
}

export function titleHref(card: Pick<Card, 'type' | 'id'>) {
  return `/${card.type}/${card.id}`;
}

export function watchHref(card: Pick<Card, 'type' | 'id'>, season?: number, episode?: number) {
  const base = `/watch/${card.type}/${card.id}`;
  return season && episode ? `${base}/${season}/${episode}` : base;
}

/** "4 March 1922", or just the year when the day is not known. */
export function longDate(iso?: string) {
  if (!iso || /^\d{4}$/.test(iso)) return iso;
  const date = new Date(`${iso}T00:00:00Z`);
  if (Number.isNaN(date.getTime())) return undefined;
  return together(
    date.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }),
  );
}
