'use client';

import Link from 'next/link';
import { useEffect, useRef } from 'react';
import buttons from './button.module.css';
import styles from './show-more.module.css';

interface Props {
  /** Left out once everything is on the page. */
  href?: string;
  shown: number;
  total?: number;
}

/** Goes under a sheet of cards. */
export function ShowMore({ href, shown, total }: Props) {
  const before = useRef<number>(undefined);

  // The link moves down, or disappears, so the focus goes to the first card that came in.
  useEffect(() => {
    if (before.current === undefined || before.current === shown) return;
    document.querySelectorAll<HTMLElement>('main article > a')[before.current]?.focus({ preventScroll: true });
    before.current = undefined;
  }, [shown]);

  if (!href) return null;
  return (
    <div className={styles.more}>
      <Link
        href={href}
        scroll={false}
        className={buttons.secondary}
        onClick={() => {
          before.current = shown;
        }}
      >
        Show more
      </Link>
      {total === undefined ? null : (
        <p>
          {shown} of {total}
        </p>
      )}
    </div>
  );
}
