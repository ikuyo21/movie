import Link from 'next/link';
import { PreviousIcon } from '@/components/icons';
import { titleHref } from '@/lib/format';
import { tintOf } from '@/lib/genres';
import type { Card } from '@/lib/types';
import styles from './player.module.css';
import trailer from './trailer.module.css';

interface Props {
  card: Card;
  youtubeId: string;
  name: string;
}

export function Trailer({ card, youtubeId, name }: Props) {
  return (
    <main className={styles.player} data-tint={tintOf(card)}>
      <header className={trailer.top}>
        <h1 className={styles.name}>
          <Link href={titleHref(card)}>
            <PreviousIcon />
            <span>
              <strong>{card.title}</strong>
              {name}
            </span>
          </Link>
        </h1>
      </header>
      <iframe
        className={trailer.frame}
        src={`https://www.youtube-nocookie.com/embed/${encodeURIComponent(youtubeId)}?autoplay=1&rel=0&playsinline=1`}
        title={`${card.title}: ${name}`}
        allow="autoplay; encrypted-media; fullscreen; picture-in-picture"
        allowFullScreen
      />
    </main>
  );
}
