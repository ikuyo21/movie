import 'server-only';
import { listOf } from '../format';
import type { GenreSlug } from '../genres';
import type {
  BrowseQuery,
  Card,
  Catalogue,
  Episode,
  Facets,
  Frame,
  MediaType,
  Person,
  Provider,
  Sort,
  Tag,
  Title,
} from '../types';

/** Films and series from The Movie Database. Trailers play, the films themselves do not. */

const API = process.env.TMDB_BASE_URL || 'https://api.themoviedb.org/3';
const PICTURES = 'https://image.tmdb.org/t/p';
const asked = process.env.TMDB_REGION?.toUpperCase() ?? '';
const REGION = /^[A-Z]{2}$/.test(asked) ? asked : 'US';
const REGION_NAME = new Intl.DisplayNames('en', { type: 'region' }).of(REGION) ?? REGION;
const KEEP_SECONDS = 3600;
const PATIENCE_MS = 10_000;
const LAST_PAGE = 500;
const DAY_MS = 86_400_000;
const ANIMATION = 16;
const ANIME_KEYWORD = 210024;
const FEWEST_IN_TAB = 6;

type Kind = 'movie' | 'tv';
type Query = Record<string, string | number | undefined>;

interface Item {
  id: number;
  media_type?: Kind | 'person';
  title?: string;
  name?: string;
  original_title?: string;
  original_name?: string;
  overview?: string;
  backdrop_path?: string | null;
  poster_path?: string | null;
  release_date?: string;
  first_air_date?: string;
  genre_ids?: number[];
  genres?: { id: number }[];
  origin_country?: string[];
  vote_average?: number;
  vote_count?: number;
}

interface List {
  page: number;
  total_pages: number;
  results: Item[];
}

interface Credit {
  id: number;
  name: string;
  profile_path?: string | null;
  character?: string;
  roles?: { character?: string }[];
  job?: string;
}

interface Aired {
  air_date?: string | null;
  season_number: number;
}

interface Offer {
  provider_name: string;
  logo_path: string;
}

interface Details extends Item {
  runtime?: number | null;
  number_of_seasons?: number;
  number_of_episodes?: number;
  production_countries?: { name: string }[];
  spoken_languages?: { english_name: string }[];
  created_by?: Credit[];
  seasons?: { season_number: number; name: string; episode_count: number; air_date?: string | null }[];
  last_episode_to_air?: Aired | null;
  next_episode_to_air?: Aired | null;
  credits?: { cast: Credit[]; crew: Credit[] };
  aggregate_credits?: { cast: Credit[] };
  external_ids?: { imdb_id?: string | null };
  videos?: { results: { key: string; name: string; site: string; type: string; official?: boolean }[] };
  recommendations?: List;
  release_dates?: { results: { iso_3166_1: string; release_dates: { certification?: string }[] }[] };
  content_ratings?: { results: { iso_3166_1: string; rating?: string }[] };
  'watch/providers'?: {
    results: Record<string, { link?: string; flatrate?: Offer[]; rent?: Offer[]; buy?: Offer[] }>;
  };
}

interface SeasonDetails {
  episodes: {
    episode_number: number;
    name?: string;
    overview?: string;
    runtime?: number | null;
    air_date?: string | null;
    still_path?: string | null;
  }[];
}

async function ask<Answer>(path: string, query: Query = {}): Promise<Answer | null> {
  const address = new URL(API + path);
  const { TMDB_TOKEN: token, TMDB_API_KEY: key } = process.env;
  const all: Query = { language: 'en-US', ...query, api_key: token ? undefined : key };
  for (const [name, value] of Object.entries(all)) {
    if (value !== undefined) address.searchParams.set(name, String(value));
  }
  const response = await fetch(address, {
    headers: { accept: 'application/json', ...(token && { authorization: `Bearer ${token}` }) },
    next: { revalidate: KEEP_SECONDS },
    signal: AbortSignal.timeout(PATIENCE_MS),
  });
  if (response.status === 404) return null;
  if (!response.ok) throw new Error(`TMDB answered ${response.status} to ${path}.`);
  return response.json() as Promise<Answer>;
}

/** One row failing should not take the whole page with it. */
const orNothing = (cards: Promise<Card[]>) => cards.catch(() => []);

const genreOf: Record<number, GenreSlug> = {
  28: 'adventure',
  12: 'adventure',
  37: 'adventure',
  10759: 'adventure',
  16: 'animation',
  35: 'comedy',
  80: 'crime',
  53: 'crime',
  9648: 'crime',
  99: 'documentary',
  10763: 'documentary',
  10764: 'documentary',
  18: 'drama',
  10766: 'drama',
  14: 'fantasy',
  27: 'horror',
  10749: 'romance',
  878: 'science-fiction',
  10765: 'science-fiction',
  10752: 'war',
  10768: 'war',
};

/** What to ask for when someone picks a genre. Television has no horror, romance or fantasy of its own. */
const genreFilters: Record<Kind, Partial<Record<GenreSlug, number[]>>> = {
  movie: {
    drama: [18],
    comedy: [35],
    romance: [10749],
    horror: [27],
    crime: [80],
    adventure: [12, 28],
    fantasy: [14],
    'science-fiction': [878],
    war: [10752],
    documentary: [99],
    animation: [ANIMATION],
  },
  tv: {
    drama: [18],
    comedy: [35],
    crime: [80],
    adventure: [10759],
    'science-fiction': [10765],
    war: [10768],
    documentary: [99],
    animation: [ANIMATION],
  },
};

const countries: Record<string, string> = {
  AR: 'Argentina',
  AU: 'Australia',
  BR: 'Brazil',
  CA: 'Canada',
  CN: 'China',
  DK: 'Denmark',
  FR: 'France',
  DE: 'Germany',
  HK: 'Hong Kong',
  IN: 'India',
  IR: 'Iran',
  IT: 'Italy',
  JP: 'Japan',
  MX: 'Mexico',
  NG: 'Nigeria',
  PL: 'Poland',
  KR: 'South Korea',
  ES: 'Spain',
  SE: 'Sweden',
  TR: 'Turkey',
  GB: 'United Kingdom',
  US: 'United States',
};

/** Prime Video has a second number outside the United States. */
const services = [
  { id: '8', label: 'Netflix' },
  { id: '9|119', label: 'Prime Video' },
  { id: '337', label: 'Disney Plus' },
  { id: '1899', label: 'HBO Max' },
  { id: '350', label: 'Apple TV' },
  { id: '531', label: 'Paramount Plus' },
  { id: '15', label: 'Hulu' },
];

const kindOf = (type: MediaType): Kind => (type === 'movie' ? 'movie' : 'tv');

const picture = (path: string, width: number) => ({ width, url: `${PICTURES}/w${width}${path}` });

/** The wide picture if there is one. Otherwise the poster, which the rows can also hold. */
function frameOf(item: Item): Frame | undefined {
  if (item.backdrop_path) {
    const path = item.backdrop_path;
    return { sources: [300, 780, 1280].map((width) => picture(path, width)), ratio: 16 / 9, mono: false };
  }
  if (item.poster_path) {
    const path = item.poster_path;
    return { sources: [342, 780].map((width) => picture(path, width)), ratio: 2 / 3, mono: false };
  }
  return undefined;
}

/** Animation goes last, because the other genres say more about how a film feels. */
function genresOf(ids: number[]): GenreSlug[] {
  const slugs = new Set(ids.flatMap((id) => genreOf[id] ?? []));
  const animated = slugs.delete('animation');
  return [...slugs].slice(0, animated ? 2 : 3).concat(animated ? 'animation' : []);
}

function cardOf(item: Item, kind: Kind): Card | null {
  const title = item.title ?? item.name;
  const frame = frameOf(item);
  if (!title || !frame) return null;
  const ids = item.genre_ids ?? item.genres?.map((genre) => genre.id) ?? [];
  const anime = kind === 'tv' && ids.includes(ANIMATION) && item.origin_country?.includes('JP');
  const date = item.release_date || item.first_air_date;
  return {
    id: String(item.id),
    type: anime ? 'anime' : kind,
    title,
    year: date ? Number(date.slice(0, 4)) : undefined,
    genres: genresOf(ids),
    blurb: item.overview ?? '',
    frame,
    rating: item.vote_count
      ? { value: item.vote_average ?? 0, votes: item.vote_count, source: 'TMDB' }
      : undefined,
  };
}

function cardsOf(list: List | null | undefined, kind?: Kind): Card[] {
  return (list?.results ?? []).flatMap((item) => {
    const own = kind ?? item.media_type;
    return own === 'movie' || own === 'tv' ? (cardOf(item, own) ?? []) : [];
  });
}

const cardsFrom = async (path: string, kind?: Kind, query?: Query) =>
  cardsOf(await ask<List>(path, query), kind);

const extras: Record<Kind, string> = {
  movie: 'credits,external_ids,videos,recommendations,release_dates,watch/providers',
  tv: 'aggregate_credits,external_ids,videos,recommendations,content_ratings,watch/providers',
};

const detailsFor = (kind: Kind, id: string) =>
  ask<Details>(`/${kind}/${id}`, { append_to_response: extras[kind] });

function trailerOf(item: Details) {
  const videos = item.videos?.results.filter((video) => video.site === 'YouTube') ?? [];
  const trailers = videos.filter((video) => video.type === 'Trailer');
  const video =
    trailers.find((trailer) => trailer.official) ?? trailers[0] ?? videos.find(({ type }) => type === 'Teaser');
  return video && { youtubeId: video.key, name: video.name };
}

const daysSince = (date?: string | null) =>
  date ? Math.floor((Date.now() - Date.parse(`${date}T00:00:00Z`)) / DAY_MS) : undefined;

const within = (days: number | undefined, most: number) => days !== undefined && days >= 0 && days <= most;

function tagOf(item: Details): Tag | undefined {
  if (item.release_date) return within(daysSince(item.release_date), 21) ? 'recently-added' : undefined;
  const last = item.last_episode_to_air;
  const aired = daysSince(last?.air_date);
  if (aired === 0 || daysSince(item.next_episode_to_air?.air_date) === 0) return 'new-episode-today';
  const season = item.seasons?.find(({ season_number: number }) => number > 1 && number === last?.season_number);
  if (within(daysSince(season?.air_date), 45)) return 'new-season';
  return within(aired, 7) ? 'new-episode' : undefined;
}

function peopleOf(credits: Credit[] = []): Person[] {
  const people = new Map(credits.map((credit) => [credit.id, credit]));
  return [...people.values()].map((credit) => ({
    id: String(credit.id),
    name: credit.name,
    role: credit.character || credit.roles?.[0]?.character || undefined,
    portrait: credit.profile_path ? `${PICTURES}/w185${credit.profile_path}` : undefined,
  }));
}

const crewOf = (item: Details, jobs: string[]) =>
  peopleOf(item.credits?.crew.filter((credit) => jobs.includes(credit.job ?? '')));

/** A card with the facts that only come with a title's own page. */
function fullCard(item: Details, kind: Kind): Card | null {
  const card = cardOf(item, kind);
  if (!card) return null;
  const makers = kind === 'movie' ? crewOf(item, ['Director']) : peopleOf(item.created_by);
  return {
    ...card,
    minutes: item.runtime || undefined,
    seasons: item.number_of_seasons,
    episodes: item.number_of_episodes,
    director: listOf(makers.slice(0, 2).map((person) => person.name)) || undefined,
    plays: trailerOf(item) && 'trailer',
    tag: tagOf(item),
  };
}

function certificateOf(item: Details) {
  for (const region of [REGION, 'US']) {
    const release = item.release_dates?.results.find((entry) => entry.iso_3166_1 === region);
    const given =
      release?.release_dates.find((entry) => entry.certification)?.certification ??
      item.content_ratings?.results.find((entry) => entry.iso_3166_1 === region)?.rating;
    if (given) return region === 'US' ? given : `${given} (${REGION_NAME})`;
  }
  return undefined;
}

function providersOf(item: Details): Title['providers'] {
  const offers = item['watch/providers']?.results[REGION];
  if (!offers) return undefined;
  const list = (kind: Provider['kind'], items: Offer[] = []) =>
    items.map((offer) => ({ kind, name: offer.provider_name, logo: `${PICTURES}/w92${offer.logo_path}` }));
  return {
    country: REGION_NAME,
    link: offers.link,
    list: [...list('stream', offers.flatrate), ...list('rent', offers.rent), ...list('buy', offers.buy)],
  };
}

function titleOf(item: Details, type: MediaType): Title | null {
  const kind = kindOf(type);
  const card = fullCard(item, kind);
  if (!card) return null;
  const original = item.original_title ?? item.original_name;
  const imdb = item.external_ids?.imdb_id;
  const seasons = (item.seasons ?? []).filter((season) => season.episode_count > 0);
  const specials = (number: number) => (number === 0 ? 1 : 0);
  return {
    ...card,
    type,
    originalTitle: original === card.title ? undefined : original,
    releaseDate: item.release_date || item.first_air_date || undefined,
    countries: (item.production_countries ?? []).map((country) => country.name),
    languages: (item.spoken_languages ?? []).map((language) => language.english_name),
    certificate: certificateOf(item),
    creators: peopleOf(item.created_by),
    directors: crewOf(item, ['Director']),
    writers: crewOf(item, ['Screenplay', 'Writer']),
    cast: peopleOf((item.credits ?? item.aggregate_credits)?.cast.slice(0, 18)),
    seasonList: seasons
      .map((season) => ({ number: season.season_number, name: season.name, episodeCount: season.episode_count }))
      .sort((a, b) => specials(a.number) - specials(b.number) || a.number - b.number),
    trailer: trailerOf(item),
    providers: providersOf(item),
    links: [
      { label: 'TMDB', url: `https://www.themoviedb.org/${kind}/${item.id}` },
      ...(imdb ? [{ label: 'IMDb', url: `https://www.imdb.com/title/${imdb}/` }] : []),
    ],
    more: cardsOf(item.recommendations, kind).slice(0, 12),
  };
}

const orders: Partial<Record<Sort, { movie: string; tv: string; votes?: number }>> = {
  popular: { movie: 'popularity.desc', tv: 'popularity.desc' },
  newest: { movie: 'primary_release_date.desc', tv: 'first_air_date.desc', votes: 30 },
  oldest: { movie: 'primary_release_date.asc', tv: 'first_air_date.asc', votes: 30 },
  rating: { movie: 'vote_average.desc', tv: 'vote_average.desc', votes: 300 },
};

function discoverQuery({ type, genres, decade, country, sort, page }: BrowseQuery): Query {
  const kind = kindOf(type);
  const order = orders[sort] ?? orders.popular;
  const date = kind === 'movie' ? 'primary_release_date' : 'first_air_date';
  const ids = genres.flatMap((slug) => genreFilters[kind][slug] ?? []);
  return {
    page,
    include_adult: 'false',
    sort_by: order?.[kind],
    'vote_count.gte': order?.votes,
    with_genres: ids.join('|') || (type === 'anime' ? ANIMATION : undefined),
    with_keywords: type === 'anime' ? ANIME_KEYWORD : undefined,
    without_keywords: type === 'tv' ? ANIME_KEYWORD : undefined,
    with_origin_country: type === 'anime' ? 'JP' : country,
    [`${date}.gte`]: decade && `${decade}-01-01`,
    [`${date}.lte`]: decade && `${decade + 9}-12-31`,
  };
}

const pagesOf = (list: List | null) => Math.min(LAST_PAGE, list?.total_pages ?? 1);

export const tmdb: Catalogue = {
  id: 'tmdb',

  async home() {
    const trending = await cardsFrom('/trending/all/week');
    const films = { include_adult: 'false', sort_by: 'popularity.desc', watch_region: REGION };
    const [leads, popular, airing, anime, ...tabs] = await Promise.all([
      Promise.all(
        trending
          .filter((card) => card.frame.ratio > 1)
          .slice(0, 6)
          .map(async (card) => {
            const item = await detailsFor(kindOf(card.type), card.id).catch(() => null);
            return (item && fullCard(item, kindOf(card.type))) ?? card;
          }),
      ),
      orNothing(cardsFrom('/movie/popular', 'movie', { region: REGION })),
      orNothing(cardsFrom('/tv/on_the_air', 'tv')),
      orNothing(
        cardsFrom('/discover/tv', 'tv', {
          ...discoverQuery({ type: 'anime', genres: [], sort: 'popular', page: 1 }),
        }),
      ),
      ...services.map(async ({ id, label }) => ({
        id,
        label,
        cards: await orNothing(
          cardsFrom('/discover/movie', 'movie', {
            ...films,
            with_watch_providers: id,
            with_watch_monetization_types: 'flatrate',
          }),
        ),
      })),
    ]);

    const seen = [...trending, ...popular, ...airing, ...tabs.flatMap((tab) => tab.cards)];
    const filters = Object.keys(genreFilters.movie) as GenreSlug[];
    const wide = seen.filter((card) => card.frame.ratio > 1);
    const sample = (slug: GenreSlug) =>
      wide.find((card) => card.genres[0] === slug) ?? wide.find((card) => card.genres.includes(slug));
    return {
      features: leads,
      ranking: {
        title: 'Trending this week',
        note: 'From the weekly list on TMDB.',
        cards: trending.slice(0, 10).map((card, index) => ({ ...card, rank: index + 1 })),
      },
      shelves: [
        { id: 'popular', title: 'Popular films', href: '/browse/movie', hrefLabel: 'All films', cards: popular },
        { id: 'airing', title: 'Series on now', href: '/browse/tv', hrefLabel: 'All series', cards: airing },
        { id: 'anime', title: 'Popular anime', href: '/browse/anime', hrefLabel: 'All anime', cards: anime },
      ].filter((shelf) => shelf.cards.length),
      switcher: {
        title: 'Films by streaming service',
        note: `Included with a subscription. ${REGION_NAME}, from JustWatch.`,
        tabs: tabs.filter((tab) => tab.cards.length >= FEWEST_IN_TAB),
      },
      genres: filters.map((slug) => ({ slug, frame: sample(slug)?.frame })),
    };
  },

  async browse(query) {
    const kind = kindOf(query.type);
    const list = await ask<List>(`/discover/${kind}`, discoverQuery(query));
    return { cards: cardsOf(list, kind), page: query.page, pages: pagesOf(list) };
  },

  async facets(type) {
    const thisDecade = Math.floor(new Date().getFullYear() / 10) * 10;
    const facets: Facets = {
      genres: (Object.keys(genreFilters[kindOf(type)]) as GenreSlug[])
        .filter((slug) => type !== 'anime' || (slug !== 'animation' && slug !== 'documentary'))
        .map((slug) => ({ slug })),
      decades: Array.from({ length: type === 'movie' ? 12 : 7 }, (_, index) => ({
        decade: thisDecade - index * 10,
      })),
      countries: type === 'anime' ? [] : Object.entries(countries).map(([code, name]) => ({ code, name })),
      sorts: [
        { value: 'popular', label: 'Most popular' },
        { value: 'rating', label: 'Highest rated' },
        { value: 'newest', label: 'Newest first' },
        { value: 'oldest', label: 'Oldest first' },
      ],
    };
    return facets;
  },

  async title(type, id) {
    if (!/^\d+$/.test(id)) return null;
    const item = await detailsFor(kindOf(type), id);
    return item && titleOf(item, type);
  },

  async season(type, id, season) {
    if (type === 'movie' || !/^\d+$/.test(id)) return [];
    const details = await ask<SeasonDetails>(`/tv/${id}/season/${season}`);
    return (details?.episodes ?? []).map((episode): Episode => ({
      season,
      number: episode.episode_number,
      title: episode.name || `Episode ${episode.episode_number}`,
      overview: episode.overview || undefined,
      minutes: episode.runtime || undefined,
      airDate: episode.air_date || undefined,
      frame: episode.still_path
        ? { sources: [picture(episode.still_path, 300)], ratio: 16 / 9, mono: false }
        : undefined,
    }));
  },

  async search(text, type, page) {
    const path = { all: '/search/multi', movie: '/search/movie', tv: '/search/tv', anime: '/search/tv' }[type];
    const list = await ask<List>(path, { query: text, page, include_adult: 'false' });
    const cards = cardsOf(list, type === 'all' ? undefined : kindOf(type));
    return {
      cards: type === 'all' ? cards : cards.filter((card) => card.type === type),
      page,
      pages: pagesOf(list),
    };
  },

  async known() {
    return [];
  },
};
