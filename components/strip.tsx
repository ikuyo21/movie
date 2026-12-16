import type { CSSProperties, ReactNode } from 'react';
import Link from 'next/link';
import type { Card } from '@/lib/types';
import { FrameCard } from './frame-card';
import head from './section-head.module.css';
import styles from './strip.module.css';
import { StripTrack } from './strip-track';

interface Props {
  title: string;
  note?: string;
  href?: string;
  /** What the link to the full list says, such as "All series". */
  hrefLabel?: string;
  cards: Card[];
  load?: 'soon' | 'later';
}

/** A row of frames at one height, each as wide as it was shot. */
export function Strip({ title, note, href, hrefLabel, cards, load }: Props) {
  if (!cards.length) return null;
  return (
    <section className={styles.strip} aria-label={title}>
      <StripTrack
        title={title}
        note={note}
        link={
          href ? (
            <Link href={href} className={head.link}>
              {hrefLabel ?? `All of ${title}`}
            </Link>
          ) : null
        }
      >
        {cards.map((card) => (
          <StripItem key={`${card.type}-${card.id}`} ratio={card.frame.ratio}>
            <FrameCard card={card} sizes={stripSizes(card.frame.ratio)} load={load} />
          </StripItem>
        ))}
      </StripTrack>
    </section>
  );
}

export function StripItem({ ratio, children }: { ratio: number; children: ReactNode }) {
  return <li style={{ '--ratio': ratio } as CSSProperties}>{children}</li>;
}

/** Matches --strip-height, so the browser fetches a picture of the right width. */
export function stripSizes(ratio: number) {
  return `(min-width: 1440px) ${Math.round(208 * ratio)}px, (min-width: 940px) ${Math.round(14.5 * ratio)}vw, ${Math.round(136 * ratio)}px`;
}
