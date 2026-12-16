import type { Metadata } from 'next';
import { notFound, redirect } from 'next/navigation';
import { Trailer } from '@/components/player/trailer';
import { WatchPlayer } from '@/components/player/watch-player';
import { toCard } from '@/lib/card';
import { getTitle } from '@/lib/catalogue';
import { titleHref, watchHref } from '@/lib/format';
import { showing } from '@/lib/showing';
import { isMediaType, type Episode } from '@/lib/types';

interface Props {
  params: Promise<{ type: string; id: string; episode?: string[] }>;
}

async function load(params: Props['params']) {
  const { type, id, episode } = await params;
  const title = isMediaType(type) ? await getTitle(type, id) : null;
  return { title, numbers: episode };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { title, numbers } = await load(params);
  if (!title) return { title: 'Page not found' };
  return {
    title: numbers?.[1] ? `${title.title}, episode ${numbers[1]}` : title.title,
    robots: { index: false },
  };
}

export default async function WatchPage({ params }: Props) {
  const { title, numbers } = await load(params);
  if (!title) notFound();

  const now = await showing(title, numbers);
  if (!now) {
    if (title.plays === 'film') notFound();
    const card = toCard(title);
    if (title.trailer) return <Trailer card={card} {...title.trailer} />;
    redirect(titleHref(card));
  }

  const { card, episode, episodes, next } = now;
  if (episode && !numbers) redirect(watchHref(card, episode.season, episode.number));

  const linkTo = ({ season, number, title: name }: Episode) => ({
    href: watchHref(card, season, number),
    number,
    title: name,
  });

  return (
    <WatchPlayer
      key={episode?.number}
      card={card}
      playable={now.playable}
      poster={now.poster}
      episode={episode && { season: episode.season, number: episode.number, title: episode.title }}
      episodes={episodes.map(linkTo)}
      next={next && linkTo(next)}
      goOn
      usualCaptions={now.usualCaptions}
      more={title.more}
    />
  );
}
