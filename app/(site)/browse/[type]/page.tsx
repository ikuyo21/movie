import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import buttons from '@/components/button.module.css';
import { ClearLink } from '@/components/clear-link';
import { Filters } from '@/components/filters';
import { Sheet } from '@/components/sheet';
import { ShowMore } from '@/components/show-more';
import { browseHref, readBrowse } from '@/lib/browse';
import { catalogue } from '@/lib/catalogue';
import { count, typeNames } from '@/lib/format';
import { genres } from '@/lib/genres';
import { isMediaType, type BrowseQuery, type MediaType } from '@/lib/types';
import styles from './page.module.css';

interface Props {
  params: Promise<{ type: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

const units: Record<MediaType, [string, string]> = {
  movie: ['film', 'films'],
  tv: ['series', 'series'],
  anime: ['anime', 'anime'],
};

function headingOf({ type, genres: chosen }: BrowseQuery) {
  const [slug, ...others] = chosen;
  if (!slug || others.length) return typeNames[type].many;
  return `${genres[slug].name} ${units[type][1]}`;
}

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const { type } = await params;
  if (!isMediaType(type)) return { title: 'Page not found' };
  return { title: headingOf(readBrowse(type, await searchParams)) };
}

/** Every page up to the one asked for, so that going back returns to the same place. */
async function pagesUpTo(query: BrowseQuery) {
  const pages = Array.from({ length: query.page }, (_, index) => catalogue.browse({ ...query, page: index + 1 }));
  const results = await Promise.all(pages);
  const cards = new Map(results.flatMap((result) => result.cards).map((card) => [card.id, card]));
  const end = results.at(-1);
  return { cards: [...cards.values()], total: end?.total, last: end?.pages ?? 1 };
}

export default async function BrowsePage({ params, searchParams }: Props) {
  const { type } = await params;
  if (!isMediaType(type)) notFound();

  const query = readBrowse(type, await searchParams);
  const [facets, { cards, total, last }] = await Promise.all([catalogue.facets(type), pagesUpTo(query)]);
  const [lead, ...others] = query.genres;
  const tint = lead && !others.length ? genres[lead].tint : undefined;
  const filtered = query.genres.length > 0 || query.decade !== undefined || query.country !== undefined;
  const cleared = browseHref({ ...query, genres: [], decade: undefined, country: undefined, page: 1 });

  return (
    <div className={styles.page} data-tint={tint} data-room={tint ? '' : undefined}>
      <header className={styles.head}>
        <h1 tabIndex={-1}>{headingOf(query)}</h1>
        <p role="status">{total === undefined ? null : count(total, ...units[type])}</p>
        {filtered && cards.length ? (
          <ClearLink href={cleared} className={styles.clear}>
            Clear filters
          </ClearLink>
        ) : null}
      </header>
      <Filters query={query} facets={facets} />

      {cards.length ? (
        <Sheet cards={cards} />
      ) : (
        <div className={styles.none}>
          <p>Nothing here matches all of those filters.</p>
          <ClearLink href={cleared} className={buttons.secondary}>
            Clear the filters
          </ClearLink>
        </div>
      )}
      <ShowMore
        href={query.page < last ? browseHref({ ...query, page: query.page + 1 }) : undefined}
        shown={cards.length}
        total={total}
      />
    </div>
  );
}
