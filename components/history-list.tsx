'use client';

import Link from 'next/link';
import { useState } from 'react';
import { useReady } from '@/lib/browser-store';
import { count } from '@/lib/format';
import { tintOf } from '@/lib/genres';
import { historyFacts, historyHref } from '@/lib/history';
import { clearHistory, forget, useLibrary, type HistoryItem } from '@/lib/library';
import buttons from './button.module.css';
import styles from './history-list.module.css';
import { Picture } from './picture';
import plain from './plain-page.module.css';
import { RemoveButton } from './remove-button';

const DAY_MS = 86_400_000;

function dayOf(time: number) {
  const midnight = new Date().setHours(0, 0, 0, 0);
  if (time >= midnight) return 'Today';
  if (time >= midnight - DAY_MS) return 'Yesterday';
  return new Date(time).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
}

export function HistoryList() {
  const ready = useReady();
  const { history } = useLibrary();
  const [step, setStep] = useState<'idle' | 'asking' | 'kept'>('idle');

  function clear() {
    clearHistory();
    document.getElementById('content')?.focus();
  }

  if (!ready) return <div className={plain.waiting} />;

  if (!history.length) {
    return (
      <div className={plain.empty}>
        <p>Nothing watched yet. Start a film and you can pick it up from here later.</p>
        <Link href="/browse/movie" className={buttons.primary}>
          Look through the films
        </Link>
      </div>
    );
  }

  const days = new Map<string, HistoryItem[]>();
  for (const item of history) {
    const day = dayOf(item.watchedAt);
    days.set(day, [...(days.get(day) ?? []), item]);
  }

  return (
    <div className={styles.history}>
      {[...days].map(([day, items]) => (
        <section key={day} aria-label={day}>
          <h2>{day}</h2>
          <ul>
            {items.map((item) => (
              <li key={`${item.type}-${item.id}`} data-tint={tintOf(item)}>
                <Link href={historyHref(item)} className={styles.row}>
                  <Picture frame={item.frame} sizes="160px" ratio={4 / 3} className={styles.still}>
                    <span className={styles.progress}>
                      <span style={{ width: `${Math.round((item.seconds / (item.duration || 1)) * 100)}%` }} />
                    </span>
                  </Picture>
                  <span className={styles.words}>
                    <span className={styles.title}>{item.title}</span>
                    {item.episodeTitle ? <span>{item.episodeTitle}</span> : null}
                    <span className={styles.facts}>{historyFacts(item)}</span>
                  </span>
                </Link>
                <RemoveButton label={`Remove ${item.title} from history`} onClick={() => forget(item)} />
              </li>
            ))}
          </ul>
        </section>
      ))}

      <div className={styles.clear}>
        {step === 'asking' ? (
          <>
            <p>Remove {count(history.length, 'entry', 'entries')}? This cannot be undone.</p>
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
            autoFocus={step === 'kept'}
            onClick={() => setStep('asking')}
          >
            Clear history
          </button>
        )}
      </div>
    </div>
  );
}
