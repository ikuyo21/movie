'use client';

import { FrameCard } from '@/components/frame-card';
import { RemoveButton } from '@/components/remove-button';
import { StripItem, stripSizes } from '@/components/strip';
import { StripTrack } from '@/components/strip-track';
import strip from '@/components/strip.module.css';
import { historyCard, historyFacts, historyHref } from '@/lib/history';
import { forget, isUnfinished, useLibrary } from '@/lib/library';

/** Only there once you have started something. */
export function Continue() {
  const items = useLibrary().history.filter(isUnfinished).slice(0, 12);
  if (!items.length) return null;

  return (
    <section className={strip.strip} aria-label="Continue watching">
      <StripTrack title="Continue watching">
        {items.map((item) => (
          <StripItem key={`${item.type}-${item.id}`} ratio={item.frame.ratio}>
            <FrameCard
              card={historyCard(item)}
              sizes={stripSizes(item.frame.ratio)}
              href={historyHref(item)}
              facts={historyFacts(item)}
              progress={item.seconds / item.duration}
              action={
                <RemoveButton label={`Remove ${item.title} from this list`} onClick={() => forget(item)} />
              }
            />
          </StripItem>
        ))}
      </StripTrack>
    </section>
  );
}
