'use client';

import Link from 'next/link';
import buttons from '@/components/button.module.css';
import plain from '@/components/plain-page.module.css';
import { site } from '@/lib/site';

export default function ErrorPage({ retry }: { error: unknown; retry: () => void }) {
  return (
    <div className={plain.page}>
      <title>{`This page did not load | ${site.name}`}</title>
      <header className={plain.head}>
        <h1>This page did not load</h1>
      </header>
      <div className={plain.empty}>
        <p>The catalogue did not answer. Give it a minute, then load the page again.</p>
        <div className={plain.actions}>
          <button type="button" className={buttons.primary} onClick={() => retry()}>
            Load it again
          </button>
          <Link href="/" className={buttons.secondary}>
            Go to the home page
          </Link>
        </div>
      </div>
    </div>
  );
}
