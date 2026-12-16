'use client';

import type { MouseEvent } from 'react';
import { CloseIcon } from './icons';
import styles from './save-button.module.css';

/** Takes its own item off the list, then hands the focus on so a keyboard keeps its place. */
export function RemoveButton({ label, onClick }: { label: string; onClick: () => void }) {
  function remove(event: MouseEvent<HTMLButtonElement>) {
    const item = event.currentTarget.closest('li');
    const neighbour = item?.nextElementSibling ?? item?.previousElementSibling;
    const next = neighbour?.querySelector('button') ?? document.getElementById('content');
    onClick();
    next?.focus({ preventScroll: true });
  }

  return (
    <button type="button" className={styles.compact} aria-label={label} title="Remove" onClick={remove}>
      <CloseIcon width={16} height={16} />
    </button>
  );
}
