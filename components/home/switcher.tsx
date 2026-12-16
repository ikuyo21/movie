'use client';

import { useState } from 'react';
import { FrameCard } from '@/components/frame-card';
import { StripItem, stripSizes } from '@/components/strip';
import { StripTrack } from '@/components/strip-track';
import strip from '@/components/strip.module.css';
import type { Switcher as Rows } from '@/lib/types';
import styles from './switcher.module.css';

/** Several rows in the space of one. */
export function Switcher({ title, note, tabs }: Rows) {
  const [current, setCurrent] = useState(tabs[0]?.id);
  const shown = tabs.find((tab) => tab.id === current);
  if (!shown) return null;

  const names = (
    <div className={styles.names} role="group" aria-label={title}>
      {tabs.map((tab) => (
        <button key={tab.id} type="button" aria-pressed={tab.id === current} onClick={() => setCurrent(tab.id)}>
          {tab.label}
        </button>
      ))}
    </div>
  );

  return (
    <section className={strip.strip} aria-label={title}>
      <StripTrack title={title} note={note} below={names} showing={current}>
        {shown.cards.map((card) => (
          <StripItem key={`${card.type}-${card.id}`} ratio={card.frame.ratio}>
            <FrameCard card={card} sizes={stripSizes(card.frame.ratio)} />
          </StripItem>
        ))}
      </StripTrack>
    </section>
  );
}
