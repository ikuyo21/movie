'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useOptimistic, useTransition } from 'react';
import { browseHref } from '@/lib/browse';
import { genres, type GenreSlug } from '@/lib/genres';
import type { BrowseQuery, Facets, Sort } from '@/lib/types';
import styles from './filters.module.css';
import { Waiting } from './page-wait';
import { Select } from './select';

/** Everything here changes the address, so a filtered list can be shared or bookmarked. */
export function Filters({ query, facets }: { query: BrowseQuery; facets: Facets }) {
  const router = useRouter();
  const [waiting, startWaiting] = useTransition();
  // Without this a menu would jump back to its old value until the new list arrives.
  const [chosen, choose] = useOptimistic(query);

  const hrefWith = (change: Partial<BrowseQuery>) => browseHref({ ...chosen, page: 1, ...change });
  const go = (change: Partial<BrowseQuery>) =>
    startWaiting(() => {
      choose({ ...chosen, ...change });
      router.push(hrefWith(change), { scroll: false });
    });

  function toggled(slug: GenreSlug) {
    return chosen.genres.includes(slug)
      ? chosen.genres.filter((other) => other !== slug)
      : [...chosen.genres, slug];
  }

  return (
    <div className={styles.filters}>
      <Waiting on={waiting} />
      <ul className={styles.genres} aria-label="Genres">
        {facets.genres.map(({ slug, count }) => {
          const on = chosen.genres.includes(slug);
          return (
            <li key={slug} data-tint={genres[slug].tint}>
              <Link href={hrefWith({ genres: toggled(slug) })} scroll={false} aria-current={on ? 'true' : undefined}>
                <span className={styles.dye} />
                {genres[slug].name}
                {count === undefined ? null : <span className={styles.count}>{count}</span>}
              </Link>
            </li>
          );
        })}
      </ul>

      <div className={styles.menus}>
        <Select
          label="Decade"
          value={chosen.decade ? String(chosen.decade) : ''}
          onChange={(value) => go({ decade: value ? Number(value) : undefined })}
          options={[
            { value: '', label: 'Any decade' },
            ...facets.decades.map(({ decade }) => ({ value: String(decade), label: `${decade}s` })),
          ]}
        />
        {facets.countries.length > 1 ? (
          <Select
            label="Country"
            value={chosen.country ?? ''}
            onChange={(value) => go({ country: value || undefined })}
            options={[
              { value: '', label: 'Any country' },
              ...facets.countries.map(({ code, name }) => ({ value: code, label: name })),
            ]}
          />
        ) : null}
        <Select
          label="Order"
          value={chosen.sort}
          onChange={(value) => go({ sort: value as Sort })}
          options={facets.sorts}
        />
      </div>
    </div>
  );
}
