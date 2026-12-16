import { site } from './site';
import type { Card, MediaType } from './types';

/** What the address of an embedded player can ask for. */
export interface EmbedOptions {
  /** Six hex digits, without the #. */
  color?: string;
  /** Seconds into the film. */
  start: number;
  autoplay: boolean;
  /** For series: put the list of episodes and a next button in the controls. */
  episodes: boolean;
  /** For series: go on to the next episode at the end. */
  next: boolean;
}

/** Named after the events of a <video> element, so they need no explaining. */
export type PlayerEvent = 'play' | 'pause' | 'seeked' | 'timeupdate' | 'ended';

/** What an embedded player posts to the page around it. */
export interface EmbedMessage {
  source: string;
  event: PlayerEvent;
  type: MediaType;
  id: string;
  season?: number;
  episode?: number;
  currentTime: number;
  duration: number;
}

export const messageSource = site.name.toLowerCase();

const LAST_SECONDS = 10;

/** A page that remembers where someone stopped will remember the end too, and that is no place to start. */
export const canStartAt = (start: number, length: number) => start === 0 || start < length - LAST_SECONDS;

type Query = Record<string, string | string[] | undefined>;

const isOn = (value: Query[string]) => value === 'true' || value === '1';

export function readOptions(query: Query): EmbedOptions {
  const color = String(query.color ?? '').replace('#', '').toLowerCase();
  const start = Math.floor(Number(query.start));
  return {
    color: /^[0-9a-f]{6}$/.test(color) ? color : undefined,
    start: start > 0 && Number.isFinite(start) ? start : 0,
    autoplay: isOn(query.autoplay),
    episodes: isOn(query.episodes),
    next: isOn(query.next),
  };
}

export function embedHref(
  card: Pick<Card, 'type' | 'id'>,
  options: Partial<EmbedOptions>,
  season?: number,
  episode?: number,
) {
  const asked = Object.entries(options).flatMap(([name, value]) => (value ? [[name, String(value)]] : []));
  const query = new URLSearchParams(asked).toString();
  const part = season && episode ? `/${season}/${episode}` : '';
  return `/embed/${card.type}/${card.id}${part}${query && `?${query}`}`;
}
