'use client';

import { usePathname, useSearchParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import styles from './page-wait.module.css';

const PATIENCE_MS = 300;

/** Links load the next page in the background. When that takes a moment, a line at the top says so. */
export function PageWait() {
  const address = `${usePathname()}?${useSearchParams()}`;
  const [pressed, setPressed] = useState(false);

  useEffect(() => setPressed(false), [address]);

  useEffect(() => {
    function onClick(event: MouseEvent) {
      const link = event.target instanceof Element ? event.target.closest('a') : null;
      // Next cancels the click when it loads the page itself.
      if (link && event.defaultPrevented && link.href !== window.location.href) setPressed(true);
    }
    window.addEventListener('click', onClick);
    return () => window.removeEventListener('click', onClick);
  }, []);

  return <Waiting on={pressed} />;
}

/** The line itself, for pages that are opened without a link. */
export function Waiting({ on }: { on: boolean }) {
  const [shown, setShown] = useState(false);

  useEffect(() => {
    if (!on) return;
    const timer = window.setTimeout(() => setShown(true), PATIENCE_MS);
    return () => {
      window.clearTimeout(timer);
      setShown(false);
    };
  }, [on]);

  return (
    <p className={styles.wait} data-on={shown || undefined} role="status">
      {shown ? <span className="hidden-label">Loading the page</span> : null}
    </p>
  );
}
