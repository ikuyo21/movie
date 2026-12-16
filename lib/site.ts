import type { Catalogue } from './types';

/** The one place to rename the site. */
export const site = { name: 'Lamphouse' } as const;

export interface Words {
  tagline: string;
  description: string;
  searchFor: string;
  searchHint: string;
  noResults: string;
}

/** With TMDB only trailers play, and the search looks at titles alone. */
export const wordsFor: Record<Catalogue['id'], Words> = {
  open: {
    tagline: 'films you can play right here',
    description:
      'Films from 1895 to now that are in the public domain or under a Creative Commons licence, with serials and early Japanese animation. They all play in the browser.',
    searchFor: 'Title, director or actor',
    searchHint: 'Type a title, or the name of someone who made it.',
    noResults: 'Check the spelling, or try just a surname.',
  },
  tmdb: {
    tagline: 'films and series, and where to watch them',
    description: 'Look up films, series and anime: who made them, the trailer, and where to watch. The facts come from TMDB.',
    searchFor: 'Title',
    searchHint: 'Type a title.',
    noResults: 'Check the spelling, or try one word of the title.',
  },
};
