import 'server-only';
import { catalogue } from './catalogue';
import { tintOf, type TintName } from './genres';
import type { MediaType, Playable, Title } from './types';

interface Showable {
  title: string;
  tint: TintName;
  seconds: number;
  ratio: number;
}

export interface Part extends Showable {
  season: number;
  number: number;
}

/** The little that the page at /embed needs to know about each film. */
export interface Embeddable extends Showable {
  type: MediaType;
  id: string;
  year?: number;
  /** The episodes of a series. Empty for a film. */
  parts: Part[];
}

const lengthAndShape = ({ seconds, ratio }: Playable) => ({ seconds, ratio });

function shorten(title: Title): Embeddable | null {
  const tint = tintOf(title);
  const parts = title.seasonList
    .flatMap((season) => season.episodes ?? [])
    .flatMap(({ season, number, title: name, tint: own, playable }) =>
      playable ? [{ season, number, title: name, tint: own ?? tint, ...lengthAndShape(playable) }] : [],
    );
  const copy = title.playable ? lengthAndShape(title.playable) : parts[0];
  if (!copy) return null;
  const { type, id, year } = title;
  return { type, id, title: title.title, year, tint, seconds: copy.seconds, ratio: copy.ratio, parts };
}

async function load() {
  const known = await catalogue.known();
  const titles = await Promise.all(known.map(({ type, id }) => catalogue.title(type, id)));
  return titles.flatMap((title) => (title && shorten(title)) ?? []);
}

let films: Promise<Embeddable[]> | undefined;

/** Everything that can go in an embedded player. Worked out once, because the list only changes with the code. */
export function embeddable() {
  films ??= load();
  return films;
}
