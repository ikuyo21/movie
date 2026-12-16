import type { Card, Title } from './types';

/** Everything handed to a browser component travels with the page, so it gets a card and not the whole title. */
export function toCard(title: Title): Card {
  const { id, type, year, genres, tint, minutes, seasons, episodes, blurb, director } = title;
  const { frame, preview, plays, rating, tag } = title;
  return {
    id,
    type,
    title: title.title,
    year,
    genres,
    tint,
    minutes,
    seasons,
    episodes,
    blurb,
    director,
    frame,
    preview,
    plays,
    rating,
    tag,
  };
}
