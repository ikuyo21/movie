import 'server-only';
import { toCard } from './card';
import { catalogue } from './catalogue';
import type { Card, Episode, Frame, Playable, Title } from './types';

export interface Showing {
  card: Card;
  playable: Playable;
  /** The still to show until the film moves. */
  poster: Frame;
  episode?: Episode;
  /** Every part of the series that can be played. Empty for a film. */
  episodes: Episode[];
  next?: Episode;
  usualCaptions?: string;
}

/** English subtitles come on by themselves when the film was not made in English. */
function usualCaptions(title: Title, playable: Playable) {
  const english = title.languages.length
    ? title.languages.includes('English') || title.languages.includes('No dialogue')
    : title.countries.includes('United States');
  return !english && playable.subtitles.some((track) => track.lang === 'en') ? 'en' : undefined;
}

/** What plays at an address like /watch/tv/judex-1916/1/4. Without the numbers, the first episode. */
export async function showing(title: Title, numbers: string[] = []): Promise<Showing | null> {
  const card = toCard(title);
  const { playable } = title;
  if (playable) {
    return { card, playable, poster: title.frame, episodes: [], usualCaptions: usualCaptions(title, playable) };
  }

  const [season = title.seasonList[0]?.number, number] = numbers.map(Number);
  if (title.plays !== 'film' || !season) return null;
  const all = await catalogue.season(title.type, title.id, season);
  const episodes = all.filter((episode) => episode.playable);
  const index = number === undefined ? 0 : episodes.findIndex((episode) => episode.number === number);
  const episode = episodes[index];
  if (!episode?.playable) return null;
  return {
    card: { ...card, tint: episode.tint ?? card.tint },
    playable: episode.playable,
    poster: episode.frame ?? title.frame,
    episode,
    episodes,
    next: episodes[index + 1],
    usualCaptions: usualCaptions(title, episode.playable),
  };
}
