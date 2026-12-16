import Link from 'next/link';
import type { ReactNode } from 'react';
import { cardFacts, tagNames, titleHref } from '@/lib/format';
import { tintOf } from '@/lib/genres';
import type { Card } from '@/lib/types';
import styles from './frame-card.module.css';
import { Picture } from './picture';
import { SaveButton } from './save-button';

interface Props {
  card: Card;
  sizes: string;
  href?: string;
  facts?: ReactNode;
  /** 0 to 1. Shows how far into the film you are. */
  progress?: number;
  heading?: 'h2' | 'h3';
  load?: 'soon' | 'later';
  /** Replaces the save button, and stays visible on touch. */
  action?: ReactNode;
}

export function FrameCard({ card, sizes, href, facts, progress, heading: Heading = 'h3', load, action }: Props) {
  return (
    <article className={styles.card} data-tint={tintOf(card)}>
      <Link href={href ?? titleHref(card)} className={styles.link}>
        <Picture frame={card.frame} sizes={sizes} load={load} preview={card.preview}>
          {card.tag ? <span className={styles.tag}>{tagNames[card.tag]}</span> : null}
          {progress !== undefined ? (
            <span className={styles.progress}>
              <span style={{ width: `${Math.round(Math.min(1, Math.max(0, progress)) * 100)}%` }} />
            </span>
          ) : null}
        </Picture>
        <Heading className={styles.title}>{card.title}</Heading>
        <p className={styles.facts}>{facts ?? cardFacts(card)}</p>
      </Link>
      <div className={styles.action} data-stay={action ? '' : undefined}>
        {action ?? <SaveButton card={card} compact />}
      </div>
    </article>
  );
}
