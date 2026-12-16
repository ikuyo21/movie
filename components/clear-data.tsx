'use client';

import { useState } from 'react';
import { useReady } from '@/lib/browser-store';
import { clearEverything, useLibrary } from '@/lib/library';
import { forgetPreferences, isUsual, usePreferences } from '@/lib/preferences';
import buttons from './button.module.css';
import styles from './clear-data.module.css';

export function ClearData() {
  const ready = useReady();
  const { saved, history, searches } = useLibrary();
  const settled = isUsual(usePreferences());
  const [step, setStep] = useState<'idle' | 'asking' | 'kept' | 'done'>('idle');
  const nothing = ready && settled && !saved.length && !history.length && !searches.length;

  function clear() {
    clearEverything();
    forgetPreferences();
    setStep('done');
  }

  if (step === 'done') {
    return (
      <p className={styles.row} tabIndex={-1} ref={(message) => message?.focus()}>
        All of that has been removed from this browser.
      </p>
    );
  }

  return (
    <div className={styles.row}>
      {step === 'asking' ? (
        <>
          <span>Remove it all? This cannot be undone.</span>
          <button type="button" className={buttons.primary} onClick={clear}>
            Remove
          </button>
          <button type="button" className={buttons.secondary} autoFocus onClick={() => setStep('kept')}>
            Keep
          </button>
        </>
      ) : (
        <button
          type="button"
          className={buttons.secondary}
          disabled={nothing}
          autoFocus={step === 'kept'}
          onClick={() => setStep('asking')}
        >
          {nothing ? 'Nothing stored yet' : 'Remove it all'}
        </button>
      )}
    </div>
  );
}
