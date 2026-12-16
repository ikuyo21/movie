import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { HistoryList } from '@/components/history-list';
import plain from '@/components/plain-page.module.css';
import { catalogue } from '@/lib/catalogue';

/** Trailers play on YouTube, so with TMDB there is nothing to remember. */
const exists = catalogue.id === 'open';

export const metadata: Metadata = { title: exists ? 'History' : 'Page not found' };

export default function HistoryPage() {
  if (!exists) notFound();
  return (
    <div className={plain.page}>
      <header className={plain.head}>
        <div>
          <h1>History</h1>
          <p>What you have watched in this browser, and where you stopped. It is not sent anywhere.</p>
        </div>
      </header>
      <HistoryList />
    </div>
  );
}
