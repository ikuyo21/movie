import Link from 'next/link';
import { Picture } from '@/components/picture';
import { SectionHead } from '@/components/section-head';
import { count } from '@/lib/format';
import { genres } from '@/lib/genres';
import type { GenreSample } from '@/lib/types';
import styles from './genre-index.module.css';

/** Every tint side by side, like the sample books film stock was ordered from. */
export function GenreIndex({ samples }: { samples: GenreSample[] }) {
  return (
    <section aria-labelledby="genres">
      <SectionHead
        id="genres"
        title="Pick a colour"
        note="Silent films were often dyed to set the mood: blue for night, amber for lamplight. Here each genre has its own dye, and the page takes it on when you open a film."
      />
      <ul className={styles.book}>
        {samples.map(({ slug, count: films, frame }) => (
          <li key={slug} data-tint={genres[slug].tint}>
            <Link href={`/browse/movie?genre=${slug}`}>
              {frame ? (
                <Picture frame={frame} sizes="(min-width: 960px) 30vw, 50vw" tint="always" className={styles.still} />
              ) : null}
              <span className={styles.label}>
                <span>{genres[slug].name}</span>
                {films ? <span className={styles.count}>{count(films, 'film')}</span> : null}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
