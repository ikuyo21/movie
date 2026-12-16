import type { CSSProperties, ReactNode } from 'react';
import type { Card } from '@/lib/types';
import { FrameCard } from './frame-card';
import styles from './sheet.module.css';

interface Props {
  cards: Card[];
  /** How many are likely to be on screen when the page opens. */
  first?: number;
  /** Takes the place of the save button. */
  action?: (card: Card) => ReactNode;
}

/** Frames laid out like a contact sheet: rows of one height, filled edge to edge, nothing cropped. */
export function Sheet({ cards, first = 12, action }: Props) {
  return (
    <ul className={styles.sheet}>
      {cards.map((card, index) => (
        <li key={`${card.type}-${card.id}`} style={{ '--ratio': card.frame.ratio } as CSSProperties}>
          <FrameCard
            card={card}
            heading="h2"
            sizes="(min-width: 960px) 24vw, 50vw"
            load={index < first ? 'soon' : 'later'}
            action={action?.(card)}
          />
        </li>
      ))}
    </ul>
  );
}
