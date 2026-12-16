import type { Metadata } from 'next';
import Link from 'next/link';
import plain from '@/components/plain-page.module.css';
import { SavedList } from '@/components/saved-list';
import section from '@/components/section-head.module.css';
import { catalogue } from '@/lib/catalogue';

export const metadata: Metadata = { title: 'Saved' };

export default function SavedPage() {
  return (
    <div className={plain.page}>
      <header className={plain.head}>
        <div>
          <h1>Saved</h1>
          <p>The list is kept in this browser, so it will not follow you to another device.</p>
        </div>
        {catalogue.id === 'open' ? (
          <Link href="/history" className={section.link}>
            Your history
          </Link>
        ) : null}
      </header>
      <SavedList />
    </div>
  );
}
