'use client';

import Link from 'next/link';
import { useReady } from '@/lib/browser-store';
import { toggleSaved, useLibrary } from '@/lib/library';
import buttons from './button.module.css';
import plain from './plain-page.module.css';
import { RemoveButton } from './remove-button';
import { Sheet } from './sheet';

export function SavedList() {
  const ready = useReady();
  const { saved } = useLibrary();
  if (!ready) return <div className={plain.waiting} />;

  if (!saved.length) {
    return (
      <div className={plain.empty}>
        <p>Nothing saved yet. Press Save on a film’s page and it will be here when you come back.</p>
        <Link href="/browse/movie" className={buttons.primary}>
          Look through the films
        </Link>
      </div>
    );
  }

  return (
    <Sheet
      cards={saved.map((item) => item.card)}
      action={(card) => <RemoveButton label={`Remove ${card.title} from saved`} onClick={() => toggleSaved(card)} />}
    />
  );
}
