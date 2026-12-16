/** Each genre owns one tint. The colour values are in app/globals.css. */
export const genres = {
  drama: { name: 'Drama', tint: 'lamplight' },
  comedy: { name: 'Comedy', tint: 'straw' },
  romance: { name: 'Romance', tint: 'rose' },
  horror: { name: 'Horror', tint: 'verdigris' },
  crime: { name: 'Crime', tint: 'night' },
  adventure: { name: 'Adventure', tint: 'ember' },
  fantasy: { name: 'Fantasy', tint: 'violet' },
  'science-fiction': { name: 'Science fiction', tint: 'ice' },
  war: { name: 'War', tint: 'rust' },
  documentary: { name: 'Documentary', tint: 'silver' },
  animation: { name: 'Animation', tint: 'spring' },
} as const;

export type GenreSlug = keyof typeof genres;
export type TintName = (typeof genres)[GenreSlug]['tint'];

export const genreSlugs = Object.keys(genres) as GenreSlug[];

export function isGenre(value: string): value is GenreSlug {
  return value in genres;
}

/** The print's own tint if it has one, then the tint of its first genre. */
export function tintOf(subject: { tint?: TintName; genres: readonly GenreSlug[] }): TintName {
  const first = subject.genres[0];
  return subject.tint ?? (first ? genres[first].tint : 'lamplight');
}
