'use client';

import { useId, useRef, useState, type MouseEvent } from 'react';
import { canStartAt } from '@/lib/embed';
import { clock, readClock } from '@/lib/format';
import styles from './embed-maker.module.css';

interface Props {
  /** In seconds. */
  start: number;
  length: number;
  /** Where the player is now. */
  time: number;
  onChange: (start: number) => void;
}

/** The time to start at: typed like 12:30, or taken from the player. */
export function StartField({ start, length, time, onChange }: Props) {
  const id = useId();
  const field = useRef<HTMLInputElement>(null);
  const [typing, setTyping] = useState(false);
  // What was typed, for as long as it is not simply the start written out.
  const [draft, setDraft] = useState<string | null>(null);

  function secondsIn(text: string) {
    const seconds = text.trim() ? readClock(text) : 0;
    return seconds !== null && canStartAt(seconds, length) ? seconds : null;
  }

  const wrong = draft !== null && secondsIn(draft) === null;
  let problem = '';
  if (wrong && !typing) {
    problem = readClock(draft) === null ? 'Write a time like 12:30.' : `Too late, it ends at ${clock(length)}.`;
  }

  function type(text: string) {
    setDraft(text);
    const seconds = secondsIn(text);
    if (seconds !== null) onChange(seconds);
  }

  function leave() {
    setTyping(false);
    if (wrong) onChange(0);
    else setDraft(null);
  }

  function takeTime(event: MouseEvent) {
    setDraft(null);
    onChange(Math.floor(time));
    // The button is about to go. After a tap this would open a phone's keyboard, so only for keys.
    if (event.detail === 0) field.current?.focus();
  }

  return (
    <div className={styles.field}>
      <label htmlFor={id}>Start at</label>
      <input
        ref={field}
        id={id}
        className={styles.text}
        placeholder="0:00"
        autoComplete="off"
        value={draft ?? (start ? clock(start) : '')}
        aria-invalid={problem ? true : undefined}
        aria-describedby={`${id}note`}
        onChange={(event) => type(event.target.value)}
        onFocus={() => setTyping(true)}
        onBlur={leave}
      />
      <div id={`${id}note`} className={styles.note}>
        {problem ? (
          <p className={styles.problem} role="alert">
            {problem}
          </p>
        ) : time >= 1 ? (
          <button type="button" onClick={takeTime}>
            Use the player’s time, {clock(time)}
          </button>
        ) : (
          <p>Or play to a scene and take its time.</p>
        )}
      </div>
    </div>
  );
}
