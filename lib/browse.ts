import { isGenre } from './genres';
import { sorts, type BrowseQuery, type MediaType, type Sort } from './types';

type Params = Record<string, string | string[] | undefined>;

const MOST_PAGES = 20;

const one = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] : value);

export function readPage(value: string | string[] | undefined) {
  const page = Number(one(value));
  return Number.isInteger(page) && page > 0 ? Math.min(page, MOST_PAGES) : 1;
}

/** Reads the address bar. Anything it does not recognise is ignored. */
export function readBrowse(type: MediaType, params: Params): BrowseQuery {
  const decade = Number(one(params.decade));
  const country = one(params.country);
  const sort = one(params.sort) as Sort | undefined;
  return {
    type,
    genres: (one(params.genre) ?? '').split(',').filter(isGenre),
    decade: decade >= 1870 && decade <= 2100 && decade % 10 === 0 ? decade : undefined,
    country: country && /^[A-Z]{2}$/.test(country) ? country : undefined,
    sort: sort && sorts.includes(sort) ? sort : 'popular',
    page: readPage(params.page),
  };
}

/** The address of a filtered list, leaving out whatever is at its usual setting. */
export function browseHref({ type, genres, decade, country, sort, page }: BrowseQuery) {
  const query = [
    genres.length ? `genre=${genres.join(',')}` : '',
    decade ? `decade=${decade}` : '',
    country ? `country=${country}` : '',
    sort === 'popular' ? '' : `sort=${sort}`,
    page > 1 ? `page=${page}` : '',
  ].filter(Boolean);
  return `/browse/${type}${query.length ? `?${query.join('&')}` : ''}`;
}
