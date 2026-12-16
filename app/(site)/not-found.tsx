import type { Metadata } from 'next';
import Link from 'next/link';
import buttons from '@/components/button.module.css';
import plain from '@/components/plain-page.module.css';

export const metadata: Metadata = { title: 'Page not found' };

export default function NotFound() {
  return (
    <div className={plain.page}>
      <header className={plain.head}>
        <h1>This page is missing</h1>
      </header>
      <div className={plain.empty}>
        <p>The address may have a typo in it, or the film may have left the catalogue.</p>
        <div className={plain.actions}>
          <Link href="/" className={buttons.primary}>
            Go to the home page
          </Link>
          <Link href="/search" className={buttons.secondary}>
            Search for a film
          </Link>
        </div>
      </div>
    </div>
  );
}
