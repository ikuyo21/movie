import type { GenreSlug, TintName } from './genres';

export const mediaTypes = ['movie', 'tv', 'anime'] as const;
export type MediaType = (typeof mediaTypes)[number];

export function isMediaType(value: string): value is MediaType {
  return (mediaTypes as readonly string[]).includes(value);
}

/** A picture from the film, in several widths, with the shape it was shot in. */
export interface Frame {
  sources: { width: number; url: string }[];
  ratio: number;
  /** Black and white pictures can take a tint. Any other picture is left alone. */
  mono: boolean;
  /** The picture's share of the file, as fractions, when black bars were saved around it. */
  crop?: { x: number; y: number; w: number; h: number };
}

export interface Person {
  id: string;
  name: string;
  role?: string;
  portrait?: string;
}

export interface Stream {
  label: string;
  height: number;
  type: string;
  url: string;
}

export interface Subtitle {
  lang: string;
  label: string;
  url: string;
}

export interface Playable {
  /** Tallest first. */
  streams: Stream[];
  subtitles: Subtitle[];
  seconds: number;
  /** Width over height of the whole file, with any black bars saved into it. */
  ratio: number;
  /** The second the still was taken from, so the picture can start moving there. */
  stillAt: number;
  /** Address of a small frame at any second, with {second} to fill in. */
  frameAt?: string;
  source: { name: string; url: string };
  licence: { name: string; url?: string };
  credit?: string;
}

/** A silent clip that starts from the same second as the still. */
export interface Preview {
  url: string;
  type: string;
  at: number;
}

export interface Rating {
  value: number;
  votes: number;
  source: string;
}

export type Tag = 'new-episode-today' | 'new-episode' | 'new-season' | 'recently-added';

export interface Card {
  id: string;
  type: MediaType;
  title: string;
  year?: number;
  genres: GenreSlug[];
  /** Set when the print has a colour of its own. Otherwise the first genre decides. */
  tint?: TintName;
  minutes?: number;
  seasons?: number;
  episodes?: number;
  blurb: string;
  director?: string;
  frame: Frame;
  preview?: Preview;
  /** What the play button starts. Left out when there is nothing to play. */
  plays?: 'film' | 'trailer';
  rating?: Rating;
  tag?: Tag;
}

export interface Episode {
  season: number;
  number: number;
  title: string;
  originalTitle?: string;
  overview?: string;
  minutes?: number;
  /** A full date, or just the year when that is all anyone knows. */
  airDate?: string;
  tint?: TintName;
  frame?: Frame;
  preview?: Preview;
  playable?: Playable;
}

export interface Season {
  number: number;
  name: string;
  episodeCount: number;
  /** Present when the episodes came with the title. Otherwise they load on demand. */
  episodes?: Episode[];
}

export interface Provider {
  name: string;
  logo: string;
  kind: 'stream' | 'rent' | 'buy';
}

export interface Title extends Card {
  originalTitle?: string;
  releaseDate?: string;
  countries: string[];
  languages: string[];
  sound?: 'silent' | 'part-sound' | 'sound';
  colour?: string;
  certificate?: string;
  creators?: Person[];
  directors: Person[];
  writers: Person[];
  cast: Person[];
  seasonList: Season[];
  playable?: Playable;
  trailer?: { youtubeId: string; name: string };
  providers?: { country: string; link?: string; list: Provider[] };
  distinction?: string;
  links: { label: string; url: string }[];
  more: Card[];
}

export interface Ranked extends Card {
  rank: number;
  measure?: string;
}

export interface Shelf {
  id: string;
  title: string;
  note?: string;
  href?: string;
  hrefLabel?: string;
  cards: Card[];
}

export interface Switcher {
  title: string;
  note?: string;
  tabs: { id: string; label: string; cards: Card[] }[];
}

export interface GenreSample {
  slug: GenreSlug;
  count?: number;
  frame?: Frame;
}

export interface Home {
  features: Card[];
  ranking: { title: string; note: string; cards: Ranked[] };
  shelves: Shelf[];
  /** Rows that share one space and are switched between, like directors or services. */
  switcher?: Switcher;
  genres: GenreSample[];
}

export const sorts = ['popular', 'newest', 'oldest', 'rating', 'shortest', 'title'] as const;
export type Sort = (typeof sorts)[number];

export interface BrowseQuery {
  type: MediaType;
  genres: GenreSlug[];
  decade?: number;
  country?: string;
  sort: Sort;
  page: number;
}

export interface BrowseResult {
  cards: Card[];
  page: number;
  pages: number;
  /** Left out when some of the matches cannot be shown, because the number would be wrong. */
  total?: number;
}

export interface Facets {
  genres: { slug: GenreSlug; count?: number }[];
  decades: { decade: number; count?: number }[];
  countries: { code: string; name: string; count?: number }[];
  sorts: { value: Sort; label: string }[];
}

export interface Catalogue {
  id: 'open' | 'tmdb';
  home(): Promise<Home>;
  browse(query: BrowseQuery): Promise<BrowseResult>;
  facets(type: MediaType): Promise<Facets>;
  title(type: MediaType, id: string): Promise<Title | null>;
  season(type: MediaType, id: string, season: number): Promise<Episode[]>;
  search(text: string, type: MediaType | 'all', page: number): Promise<BrowseResult>;
  /** Every page worth building ahead of time. Empty when the catalogue is too large. */
  known(): Promise<{ type: MediaType; id: string }[]>;
}
