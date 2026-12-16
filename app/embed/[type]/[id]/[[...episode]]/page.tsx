import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { EmbedPlayer } from '@/components/player/embed-player';
import { getTitle } from '@/lib/catalogue';
import { readableTint } from '@/lib/colour';
import { embedHref, readOptions } from '@/lib/embed';
import { showing } from '@/lib/showing';
import { isMediaType, type Episode } from '@/lib/types';

interface Props {
  params: Promise<{ type: string; id: string; episode?: string[] }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

async function load(params: Props['params']) {
  const { type, id, episode } = await params;
  const title = isMediaType(type) ? await getTitle(type, id) : null;
  return title && showing(title, episode);
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const now = await load(params);
  if (!now) return { title: 'Film not found' };
  const { card, episode } = now;
  return {
    title: episode ? `${card.title}, episode ${episode.number}` : card.title,
    robots: { index: false },
  };
}

/** The player by itself, for a frame on someone else's page. */
export default async function EmbedPage({ params, searchParams }: Props) {
  const now = await load(params);
  if (!now) notFound();

  const { card, episode, episodes, next } = now;
  const options = readOptions(await searchParams);
  const linkTo = ({ season, number, title }: Episode) => ({
    href: embedHref(card, { ...options, start: 0, autoplay: true }, season, number),
    number,
    title,
  });

  return (
    <EmbedPlayer
      key={episode?.number}
      card={card}
      playable={now.playable}
      poster={now.poster}
      episode={episode && { season: episode.season, number: episode.number, title: episode.title }}
      episodes={options.episodes ? episodes.map(linkTo) : undefined}
      next={next && (options.episodes || options.next) ? linkTo(next) : undefined}
      usualCaptions={now.usualCaptions}
      colour={options.color && readableTint(`#${options.color}`)}
      options={options}
    />
  );
}
