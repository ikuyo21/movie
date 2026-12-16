import { SectionHead } from '@/components/section-head';
import type { Provider, Title } from '@/lib/types';
import styles from './where-to-watch.module.css';

const kinds: { kind: Provider['kind']; label: string }[] = [
  { kind: 'stream', label: 'With a subscription' },
  { kind: 'rent', label: 'To rent' },
  { kind: 'buy', label: 'To buy' },
];

export function WhereToWatch({ country, link, list }: NonNullable<Title['providers']>) {
  return (
    <section aria-labelledby="where">
      <SectionHead id="where" title="Where to watch" note={`${country}, from JustWatch by way of TMDB.`} />
      <div className={styles.kinds}>
        {kinds.map(({ kind, label }) => {
          const shown = list.filter((provider) => provider.kind === kind);
          if (!shown.length) return null;
          return (
            <div key={kind}>
              <h3>{label}</h3>
              <ul>
                {shown.map((provider) => (
                  <li key={provider.name}>
                    <img src={provider.logo} alt="" width={40} height={40} loading="lazy" />
                    {provider.name}
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </div>
      {link ? (
        <p className={styles.link}>
          <a href={link}>See prices and links on TMDB</a>
        </p>
      ) : null}
    </section>
  );
}
