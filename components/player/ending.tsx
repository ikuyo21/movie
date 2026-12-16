'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import buttons from '@/components/button.module.css';
import { FrameCard } from '@/components/frame-card';
import { PlayIcon, ReplayIcon } from '@/components/icons';
import { titleHref } from '@/lib/format';
import { site } from '@/lib/site';
import type { Card } from '@/lib/types';
import styles from './ending.module.css';
import type { EpisodeLink } from './episode-list';

const WAIT_SECONDS = 8;

interface Props {
  card: Card;
  next?: EpisodeLink;
  goOn: boolean;
  framed: boolean;
  more?: Card[];
  onReplay: () => void;
}

export function Ending({ card, next, goOn, framed, more, onReplay }: Props) {
  return (
    <div className={styles.ending}>
      {next ? <NextUp next={next} goOn={goOn} replace={framed} /> : null}
      <div className={styles.actions}>
        <button type="button" className={buttons.secondary} onClick={onReplay}>
          <ReplayIcon width={18} height={18} />
          Watch again
        </button>
        {framed ? (
          <a href={titleHref(card)} target="_blank" rel="noopener" className={buttons.secondary}>
            More on {site.name}
          </a>
        ) : (
          <Link href={titleHref(card)} className={buttons.secondary}>
            Back to {card.title}
          </Link>
        )}
      </div>
      {!next && more?.length ? (
        <section aria-label="More like this" className={styles.more}>
          <h2>More like this</h2>
          <ul>
            {more.slice(0, 4).map((other) => (
              <li key={`${other.type}-${other.id}`} style={{ '--ratio': other.frame.ratio } as CSSProperties}>
                <FrameCard card={other} sizes="(min-width: 960px) 18vw, 42vw" load="soon" />
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </div>
  );
}

/** Counts down when the series goes on by itself, until someone says otherwise. */
function NextUp({ next, goOn, replace }: { next: EpisodeLink; goOn: boolean; replace: boolean }) {
  const router = useRouter();
  const link = useRef<HTMLAnchorElement>(null);
  const [left, setLeft] = useState(WAIT_SECONDS);
  const [staying, setStaying] = useState(!goOn);

  useEffect(() => {
    if (staying) return;
    if (left <= 0) {
      if (replace) router.replace(next.href);
      else router.push(next.href);
      return;
    }
    const timer = window.setTimeout(() => setLeft(left - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [left, staying, next.href, replace, router]);

  const counting = left > 0 ? `Episode ${next.number} starts in ${left}` : `Loading episode ${next.number}`;

  return (
    <div className={styles.next}>
      <p>{staying ? `Next is episode ${next.number}` : counting}</p>
      <h2>{next.title}</h2>
      <div className={styles.actions}>
        <Link ref={link} href={next.href} replace={replace} className={buttons.primary}>
          <PlayIcon width={18} height={18} />
          Play episode {next.number}
        </Link>
        {staying || left <= 0 ? null : (
          <button
            type="button"
            className={buttons.secondary}
            onClick={() => {
              setStaying(true);
              link.current?.focus();
            }}
          >
            Stay here
          </button>
        )}
      </div>
    </div>
  );
}
