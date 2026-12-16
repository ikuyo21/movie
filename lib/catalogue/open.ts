import 'server-only';
import data from '@/data/catalogue.json';
import { count, listOf, longDate } from '../format';
import { genres, genreSlugs, type GenreSlug, type TintName } from '../genres';
import type { BrowseQuery, Card, Catalogue, Episode, Facets, MediaType, Person, Ranked, Title } from '../types';
import { frameOf, playableOf, portraitUrl, previewOf, type StoredFilm } from './wikimedia';

/** Public domain and Creative Commons films, read from data/catalogue.json. */

interface StoredTitle {
  id: string;
  type: MediaType;
  title: string;
  originalTitle?: string;
  year: number;
  date?: string;
  genres: GenreSlug[];
  tint?: TintName;
  sound: 'silent' | 'part-sound' | 'sound';
  colour: 'black and white' | 'tinted' | 'colour';
  synopsis: string;
  countries: string[];
  languages: string[];
  directors: string[];
  writers: string[];
  cast: { id: string; role?: string }[];
  registry?: boolean;
  reads?: number;
  wikidata: string;
  wikipedia?: string;
  imdb?: string;
  cover?: number;
  film?: StoredFilm;
  episodes?: { title: string; originalTitle?: string; year?: number; film: StoredFilm }[];
}

interface Store {
  builtOn: string;
  readership: { from: string; to: string };
  features: string[];
  collections: { blender: string[] };
  countries: Record<string, string>;
  people: Record<string, { name: string; portrait?: string }>;
  titles: StoredTitle[];
}

const store = data as unknown as Store;
const { titles, people } = store;

const PAGE_SIZE = 24;
const SHORT_MINUTES = 30;
const FEATURE_HEIGHT = 480;

const byReads = (a: StoredTitle, b: StoredTitle) => (b.reads ?? 0) - (a.reads ?? 0);
const byYear = (a: StoredTitle, b: StoredTitle) => a.year - b.year;
const popular = [...titles].sort(byReads);

function coverOf(title: StoredTitle): StoredFilm {
  const film = title.film ?? title.episodes?.[(title.cover ?? 1) - 1]?.film;
  if (!film) throw new Error(`${title.id} has no film file.`);
  return film;
}

const isMono = (title: StoredTitle, film: StoredFilm) => title.colour !== 'colour' && !film.tint;

function cardOf(title: StoredTitle): Card {
  const cover = coverOf(title);
  return {
    id: title.id,
    type: title.type,
    title: title.title,
    year: title.year,
    genres: title.genres,
    tint: title.tint,
    minutes: title.film ? title.film.seconds / 60 : undefined,
    episodes: title.episodes?.length,
    blurb: title.synopsis,
    director: listOf(title.directors.slice(0, 2).flatMap((id) => people[id]?.name ?? [])) || undefined,
    frame: frameOf(cover, isMono(title, cover)),
    preview: previewOf(cover),
    plays: 'film',
  };
}

function personOf(id: string, role?: string): Person[] {
  const person = people[id];
  if (!person) return [];
  return [{ id, name: person.name, role, portrait: person.portrait && portraitUrl(person.portrait) }];
}

function episodesOf(title: StoredTitle): Episode[] {
  return (title.episodes ?? []).map((episode, index) => ({
    season: 1,
    number: index + 1,
    title: episode.title,
    originalTitle: episode.originalTitle === episode.title ? undefined : episode.originalTitle,
    minutes: episode.film.seconds / 60,
    airDate: episode.year?.toString(),
    tint: episode.film.tint,
    frame: frameOf(episode.film, isMono(title, episode.film)),
    preview: previewOf(episode.film),
    playable: playableOf(episode.film),
  }));
}

/** Films by the same people come first, then films with the same genres from around the same time. */
function moreLike(title: StoredTitle): Card[] {
  const score = (other: StoredTitle) => {
    const directors = other.directors.filter((id) => title.directors.includes(id)).length;
    const shared = other.genres.filter((slug) => title.genres.includes(slug)).length;
    const lead = other.genres[0] === title.genres[0] ? 1 : 0;
    const apart = Math.abs(other.year - title.year) / 25;
    return directors * 4 + shared * 2 + lead - Math.min(3, apart);
  };
  return titles
    .filter((other) => other.id !== title.id)
    .map((other) => ({ other, points: score(other) }))
    .sort((a, b) => b.points - a.points || byReads(a.other, b.other))
    .slice(0, 12)
    .map(({ other }) => cardOf(other));
}

function titleOf(title: StoredTitle): Title {
  const episodes = episodesOf(title);
  const wikipedia = title.wikipedia?.replaceAll(' ', '_');
  return {
    ...cardOf(title),
    originalTitle: title.originalTitle,
    releaseDate: title.date,
    countries: title.countries.map((code) => store.countries[code] ?? code),
    languages: title.languages,
    sound: title.sound,
    colour: title.colour,
    directors: title.directors.flatMap((id) => personOf(id)),
    writers: title.writers.flatMap((id) => personOf(id)),
    cast: title.cast.flatMap(({ id, role }) => personOf(id, role)),
    seasonList: episodes.length
      ? [{ number: 1, name: 'All episodes', episodeCount: episodes.length, episodes }]
      : [],
    playable: title.film && playableOf(title.film),
    distinction: title.registry ? 'In the US National Film Registry' : undefined,
    links: [
      wikipedia && { label: 'Wikipedia', url: `https://en.wikipedia.org/wiki/${encodeURIComponent(wikipedia)}` },
      title.imdb && { label: 'IMDb', url: `https://www.imdb.com/title/${title.imdb}/` },
      { label: 'Wikidata', url: `https://www.wikidata.org/wiki/${title.wikidata}` },
    ].filter((link) => typeof link === 'object'),
    more: moreLike(title),
  };
}

const plain = (text: string) =>
  text
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .replace(/[’']/g, '')
    .toLowerCase();

/** Everything a title can be found by, strongest first. */
const searchable = titles.map((title) => ({
  title,
  names: [title.title, title.originalTitle].filter((name) => name !== undefined).map(plain),
  episodes: (title.episodes ?? []).flatMap((item) => [item.title, item.originalTitle ?? '']).map(plain),
  people: [...title.directors, ...title.writers, ...title.cast.map(({ id }) => id)].map((id) =>
    plain(people[id]?.name ?? ''),
  ),
  rest: plain([...title.genres.map((slug) => genres[slug].name), title.year, title.synopsis].join(' ')),
}));

function matches(text: string) {
  const query = plain(text.trim());
  const words = query.split(/\s+/);
  const points = (entry: (typeof searchable)[number]) => {
    if (entry.names.some((name) => name === query)) return 100;
    if (entry.names.some((name) => name.startsWith(query))) return 80;
    if (entry.names.some((name) => name.split(/[\s:-]+/).some((word) => word.startsWith(query)))) return 70;
    if (entry.names.some((name) => name.includes(query))) return 60;
    if (entry.people.some((name) => name.split(/[\s-]+/).some((word) => word.startsWith(query)))) return 50;
    if (entry.people.some((name) => name.includes(query))) return 45;
    if (entry.episodes.some((name) => name.includes(query))) return 30;
    const all = [...entry.names, ...entry.episodes, ...entry.people, entry.rest].join(' ');
    return query.length > 2 && words.every((word) => all.includes(word)) ? 10 : 0;
  };
  return searchable
    .map((entry) => ({ title: entry.title, points: points(entry) }))
    .filter((entry) => entry.points > 0)
    .sort((a, b) => b.points - a.points || byReads(a.title, b.title))
    .map((entry) => entry.title);
}

function pageOf(list: StoredTitle[], page: number) {
  return {
    cards: list.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE).map(cardOf),
    page,
    pages: Math.max(1, Math.ceil(list.length / PAGE_SIZE)),
    total: list.length,
  };
}

const orders: Record<BrowseQuery['sort'], (a: StoredTitle, b: StoredTitle) => number> = {
  popular: byReads,
  rating: byReads,
  newest: (a, b) => byYear(b, a),
  oldest: byYear,
  shortest: (a, b) => lengthOf(a) - lengthOf(b),
  title: (a, b) => sortName(a).localeCompare(sortName(b), 'en'),
};

const sortName = (title: StoredTitle) => title.title.replace(/^(the|an?|l’)\s*/i, '');

function lengthOf(title: StoredTitle) {
  if (title.film) return title.film.seconds;
  return (title.episodes ?? []).reduce((total, episode) => total + episode.film.seconds, 0);
}

function tally<Key extends string | number>(keys: Key[]) {
  const counts = new Map<Key, number>();
  for (const key of keys) counts.set(key, (counts.get(key) ?? 0) + 1);
  return counts;
}

function directorTabs() {
  const counts = tally(titles.filter((title) => title.type === 'movie').flatMap((title) => title.directors));
  return [...counts]
    .filter(([, films]) => films >= 3)
    .map(([id]) => {
      const films = titles.filter((title) => title.type === 'movie' && title.directors.includes(id));
      return {
        id,
        label: people[id]?.name ?? '',
        reads: films.reduce((total, title) => total + (title.reads ?? 0), 0),
        cards: films.sort(byYear).map(cardOf),
      };
    })
    .sort((a, b) => b.reads - a.reads)
    .map(({ id, label, cards }) => ({ id, label, cards }));
}

const only = (test: (title: StoredTitle) => boolean) => popular.filter(test).map(cardOf);

export const open: Catalogue = {
  id: 'open',

  async home() {
    const find = (id: string) => titles.filter((title) => title.id === id);
    const ranked: Ranked[] = popular
      .slice(0, 10)
      .map((title, index) => ({ ...cardOf(title), rank: index + 1, measure: count(title.reads ?? 0, 'view') }));

    return {
      features: store.features
        .flatMap(find)
        .map((title) => ({ ...cardOf(title), preview: previewOf(coverOf(title), FEATURE_HEIGHT) })),
      ranking: {
        title: 'Most read about',
        note: `Views of each film’s English Wikipedia page, ${longDate(store.readership.from)} to ${longDate(store.readership.to)}.`,
        cards: ranked,
      },
      shelves: [
        {
          id: 'series',
          title: 'Serials and series',
          note: 'Cinemas used to play one part a week. Here you can run straight through.',
          href: '/browse/tv',
          hrefLabel: 'All series',
          cards: only((title) => title.type === 'tv'),
        },
        {
          id: 'blender',
          title: 'Made in Blender',
          note: 'Short films from the Blender Foundation, released with a Creative Commons licence.',
          cards: store.collections.blender.flatMap(find).map(cardOf),
        },
        {
          id: 'short',
          title: 'Under half an hour',
          cards: only(
            (title) => title.type === 'movie' && title.year < 2000 && lengthOf(title) < SHORT_MINUTES * 60,
          ),
        },
        {
          id: 'anime',
          title: 'Japanese animation before 1931',
          note: 'Drawn on paper, or cut out of it, and filmed one frame at a time.',
          href: '/browse/anime',
          hrefLabel: 'All anime',
          cards: titles
            .filter((title) => title.type === 'anime' && title.year < 1931)
            .sort(byYear)
            .map(cardOf),
        },
      ],
      switcher: { title: 'By director', tabs: directorTabs() },
      genres: genreSlugs.map((slug) => {
        const inGenre = popular.filter((title) => title.type === 'movie' && title.genres.includes(slug));
        const sample = inGenre.find((title) => title.genres[0] === slug && title.colour !== 'colour') ?? inGenre[0];
        return { slug, count: inGenre.length, frame: sample && frameOf(coverOf(sample), true) };
      }),
    };
  },

  async browse({ type, genres: wanted, decade, country, sort, page }) {
    const list = titles
      .filter((title) => title.type === type)
      .filter((title) => !wanted.length || title.genres.some((slug) => wanted.includes(slug)))
      .filter((title) => !decade || Math.floor(title.year / 10) * 10 === decade)
      .filter((title) => !country || title.countries.includes(country))
      .sort(orders[sort]);
    return pageOf(list, page);
  },

  async facets(type) {
    const list = titles.filter((title) => title.type === type);
    const genreCounts = tally(list.flatMap((title) => title.genres));
    const decades = tally(list.map((title) => Math.floor(title.year / 10) * 10));
    const countries = tally(list.flatMap((title) => title.countries));
    const facets: Facets = {
      genres: genreSlugs
        .filter((slug) => genreCounts.has(slug))
        .map((slug) => ({ slug, count: genreCounts.get(slug) })),
      decades: [...decades].sort(([a], [b]) => a - b).map(([decade, films]) => ({ decade, count: films })),
      countries: [...countries]
        .map(([code, films]) => ({ code, name: store.countries[code] ?? code, count: films }))
        .sort((a, b) => a.name.localeCompare(b.name, 'en')),
      sorts: [
        { value: 'popular', label: 'Most read about' },
        { value: 'newest', label: 'Newest first' },
        { value: 'oldest', label: 'Oldest first' },
        { value: 'shortest', label: 'Shortest first' },
        { value: 'title', label: 'A to Z' },
      ],
    };
    return facets;
  },

  async title(type, id) {
    const title = titles.find((item) => item.id === id && item.type === type);
    return title ? titleOf(title) : null;
  },

  async season(type, id, season) {
    const title = titles.find((item) => item.id === id && item.type === type);
    return title ? episodesOf(title).filter((episode) => episode.season === season) : [];
  },

  async search(text, type, page) {
    return pageOf(
      matches(text).filter((title) => type === 'all' || title.type === type),
      page,
    );
  },

  async known() {
    return titles.map(({ type, id }) => ({ type, id }));
  },
};

