'use client';

import { isSaved, toggleSaved, useLibrary } from '@/lib/library';
import type { Card } from '@/lib/types';
import buttons from './button.module.css';
import { SavedIcon, SaveIcon } from './icons';
import styles from './save-button.module.css';

export function SaveButton({ card, compact = false }: { card: Card; compact?: boolean }) {
  const saved = isSaved(useLibrary(), card);
  const label = saved ? 'Saved' : 'Save';
  return (
    <button
      type="button"
      className={compact ? styles.compact : buttons.secondary}
      aria-pressed={saved}
      aria-label={compact ? `Save ${card.title}` : undefined}
      title={compact ? (saved ? 'Remove from saved' : 'Save for later') : undefined}
      onClick={() => toggleSaved(card)}
    >
      {saved ? <SavedIcon width={18} height={18} /> : <SaveIcon width={18} height={18} />}
      {compact ? null : label}
    </button>
  );
}
