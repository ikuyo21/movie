import type { Metadata } from 'next';
import Link from 'next/link';
import buttons from '@/components/button.module.css';
import { SearchIcon } from '@/components/icons';
import { Sheet } from '@/components/sheet';
import { ShowMore } from '@/components/show-more';
import { readPage } from '@/lib/browse';
import { catalogue } from '@/lib/catalogue';
import { count, typeNames } from '@/lib/format';
import { wordsFor } from '@/lib/site';
import { isMediaType, mediaTypes, type MediaType } from '@/lib/types';
import styles from './page.module.css';

interface Props {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

type Scope = MediaType | 'all';

const { searchFor, noResults } = wordsFor[catalogue.id];

async function read(searchParams: Props['searchParams']) {
  const { q, type, page } = await searchParams;
  const text = (Array.isArray(q) ? q[0] : q)?.trim().slice(0, 100) ?? '';
  const scope: Scope = typeof type === 'string' && isMediaType(type) ? type : 'all';
  return { text, scope, page: readPage(page) };
}

function searchHref(text: string, scope: Scope, page = 1) {
  const query = new URLSearchParams({ q: text });
  if (scope !== 'all') query.set('type', scope);
  if (page > 1) query.set('page', String(page));
  return `/search?${query}`;
}

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const { text } = await read(searchParams);
  return { title: text ? `Results for ${text}` : 'Search' };
}

async function pagesUpTo(text: string, scope: Scope, page: number) {
  const pages = Array.from({ length: page }, (_, index) => catalogue.search(text, scope, index + 1));
  const results = await Promise.all(pages);
  const cards = new Map(results.flatMap((result) => result.cards).map((card) => [`${card.type}-${card.id}`, card]));
  const end = results.at(-1);
  return { cards: [...cards.values()], total: end?.total, last: end?.pages ?? 1 };
}

export default async function SearchPage({ searchParams }: Props) {
  const { text, scope, page } = await read(searchParams);
  const { cards, total, last } = text
    ? await pagesUpTo(text, scope, page)
    : { cards: [], total: undefined, last: 1 };

  return (
    <div className={styles.page}>
      <h1>{text ? `Results for ${text}` : 'Search'}</h1>
      <form action="/search" className={styles.form} role="search">
        <label htmlFor="q" className="hidden-label">
          {searchFor}
        </label>
        <input id="q" name="q" type="search" defaultValue={text} key={text} placeholder={searchFor} required />
        {scope === 'all' ? null : <input type="hidden" name="type" value={scope} />}
        <button type="submit" className={buttons.primary}>
          <SearchIcon width={18} height={18} />
          Search
        </button>
      </form>

      {text ? (
        <>
          <nav className={styles.scopes} aria-label="Kinds of result">
            {(['all', ...mediaTypes] as const).map((value) => (
              <Link key={value} href={searchHref(text, value)} aria-current={value === scope ? 'page' : undefined}>
                {value === 'all' ? 'All' : typeNames[value].many}
              </Link>
            ))}
            <span role="status">{total === undefined ? null : count(total, 'result')}</span>
          </nav>
          {cards.length ? (
            <Sheet cards={cards} />
          ) : (
            <p className={styles.none}>
              Nothing matches {text}
              {scope === 'all'
                ? `. ${noResults}`
                : ` among the ${typeNames[scope].many.toLowerCase()}. Try All.`}
            </p>
          )}
          <ShowMore
            href={page < last ? searchHref(text, scope, page + 1) : undefined}
            shown={cards.length}
            total={total}
          />
        </>
      ) : null}
    </div>
  );
}
