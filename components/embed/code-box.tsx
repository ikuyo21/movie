'use client';

import { useEffect, useRef, useState } from 'react';
import buttons from '@/components/button.module.css';
import styles from './code-box.module.css';

const SAID_MS = 3000;
const COPIED = 'Copied.';

interface Props {
  code: string;
  /** A part of the code to point out, and to select when only that part was to be copied. */
  mark?: string;
  copies: { label: string; text: string; main?: boolean }[];
}

/** Code to read, with buttons that copy all of it or the part that matters. */
export function CodeBox({ code, mark = '', copies }: Props) {
  const box = useRef<HTMLPreElement>(null);
  const [said, setSaid] = useState('');
  const at = mark ? code.indexOf(mark) : code.length;

  useEffect(() => {
    if (said !== COPIED) return;
    const timer = window.setTimeout(() => setSaid(''), SAID_MS);
    return () => window.clearTimeout(timer);
  }, [said]);

  async function copy(text: string) {
    try {
      await navigator.clipboard.writeText(text);
      setSaid(COPIED);
    } catch {
      const part = text === mark ? box.current?.querySelector('mark') : box.current;
      if (part) window.getSelection()?.selectAllChildren(part);
      setSaid('This browser did not allow that. The text is selected now, so you can copy it yourself.');
    }
  }

  return (
    <div className={styles.box}>
      <pre ref={box}>
        <code>
          {code.slice(0, at)}
          {mark ? <mark>{mark}</mark> : null}
          {code.slice(at + mark.length)}
        </code>
      </pre>
      <div className={styles.actions}>
        {copies.map(({ label, text, main }) => (
          <button
            key={label}
            type="button"
            className={main ? buttons.primary : buttons.secondary}
            onClick={() => copy(text)}
          >
            {label}
          </button>
        ))}
        <p role="status">{said}</p>
      </div>
    </div>
  );
}
