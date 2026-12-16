'use client';

import Link from 'next/link';
import { useState } from 'react';
import { Picture } from '@/components/picture';
import { SectionHead } from '@/components/section-head';
import { cardFacts, titleHref } from '@/lib/format';
import { tintOf } from '@/lib/genres';
import type { Home } from '@/lib/types';
import styles from './ranking.module.css';

/** The row under the pointer, or in focus, is the one shown large beside the list. */
export function Ranking({ title, note, cards }: Home['ranking']) {
  const [active, setActive] = useState(0);
  const [touched, setTouched] = useState(false);
  const lead = cards[active];
  if (!lead) return null;

  return (
    <section data-tint={tintOf(lead)} aria-labelledby="ranking">
      <SectionHead id="ranking" title={title} note={note} />
      <div className={styles.columns}>
        <ol
          className={styles.list}
          onPointerEnter={() => setTouched(true)}
          onFocus={() => setTouched(true)}
        >
          {cards.map((card, index) => (
            <li key={`${card.type}-${card.id}`} data-tint={tintOf(card)}>
              <Link
                href={titleHref(card)}
                className={styles.row}
                data-on={index === active || undefined}
                onPointerEnter={() => setActive(index)}
                onFocus={() => setActive(index)}
              >
                <span className={styles.rank}>{card.rank}</span>
                <Picture frame={card.frame} sizes="96px" ratio={4 / 3} className={styles.thumb} />
                <span className={styles.words}>
                  <span className={styles.name}>{card.title}</span>
                  <span className={styles.facts}>{cardFacts(card)}</span>
                </span>
                {card.measure ? <span className={styles.measure}>{card.measure}</span> : null}
              </Link>
            </li>
          ))}
        </ol>
        <div className={styles.show} aria-hidden="true">
          {cards.map((card, index) =>
            index === active || touched ? (
              <div
                key={`${card.type}-${card.id}`}
                data-tint={tintOf(card)}
                data-on={index === active || undefined}
              >
                <Picture frame={card.frame} sizes="50vw" tint="always" className={styles.large} />
              </div>
            ) : null,
          )}
        </div>
      </div>
    </section>
  );
}
