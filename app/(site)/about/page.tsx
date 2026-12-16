import type { Metadata } from 'next';
import Link from 'next/link';
import { ClearData } from '@/components/clear-data';
import plain from '@/components/plain-page.module.css';
import { catalogue } from '@/lib/catalogue';
import { genres, genreSlugs } from '@/lib/genres';
import styles from './page.module.css';

export const metadata: Metadata = { title: 'About' };

const filmsPlay = catalogue.id === 'open';

const keys = [
  ['Space or K', 'Play or pause'],
  ['Left and right', 'Back or forward 5 seconds'],
  ['J and L', 'Back or forward 10 seconds'],
  ['Up and down', 'Volume'],
  ['M', 'Sound on or off'],
  ['C', 'Subtitles on or off'],
  ['F', 'Full screen'],
  ['0 to 9', 'Jump to that tenth of the film'],
  ['Shift and N', 'Next episode'],
  ['/', 'Search, from any page except the player'],
];

export default function AboutPage() {
  return (
    <div className={plain.page}>
      <header className={plain.head}>
        <h1>About</h1>
      </header>

      <div className={styles.columns}>
        {filmsPlay ? <OpenSources /> : <TmdbSources />}

        <section>
          <h2>Why the page changes colour</h2>
          <p>
            Before sound arrived, many films were dyed by hand or by machine once they were printed. Blue meant night,
            amber meant lamplight, and audiences knew how to read it.
          </p>
          <p>
            Here every genre has its own dye. Open a film and the page takes the colour of its genre.
            {filmsPlay
              ? ' Black and white stills take it too when you point at them. A print that was dyed at the time keeps the colour it came with.'
              : null}
          </p>
          <ul className={styles.dyes}>
            {genreSlugs.map((slug) => (
              <li key={slug} data-tint={genres[slug].tint}>
                <Link href={`/browse/movie?genre=${slug}`}>{genres[slug].name}</Link>
              </li>
            ))}
          </ul>
        </section>

        {filmsPlay ? <PlayerKeys /> : null}

        <section>
          <h2>What this site remembers</h2>
          <p>
            {filmsPlay
              ? 'Saved films, your history, recent searches and the player’s settings are stored in this browser. There are no accounts and no tracking. Pictures and films load from Wikimedia’s servers, which can see your IP address, as any website can.'
              : 'Saved films, recent searches and how you like your lists are stored in this browser. There are no accounts and no tracking. Pictures load from TMDB and trailers from YouTube. Both can see your IP address, as any website can.'}
          </p>
          <ClearData />
        </section>
      </div>
    </div>
  );
}

function PlayerKeys() {
  return (
    <section>
      <h2>Keys in the player</h2>
      <dl className={styles.keys}>
        {keys.map(([key, action]) => (
          <div key={key}>
            <dt>{key}</dt>
            <dd>{action}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

function OpenSources() {
  return (
    <>
      <section>
        <h2>Where the films come from</h2>
        <p>
          Each film is a file on <a href="https://commons.wikimedia.org/">Wikimedia Commons</a>, and plays from there.
          Commons lists every one as free to share, because its copyright has ended or was never valid, or because its
          makers chose a Creative Commons licence. The film’s page says which, and links to the file.
        </p>
        <p>
          Copyright rules differ between countries. A film that is free in the United States may still be protected
          where you live.
        </p>
      </section>
      <section>
        <h2>Where the facts come from</h2>
        <p>
          Dates, names and countries come from <a href="https://www.wikidata.org/">Wikidata</a>. The descriptions were
          written for this site. The ranking on the home page counts how often people opened each film’s English
          Wikipedia page over thirty days. There are no star ratings, because none of these sources has them.
        </p>
      </section>
    </>
  );
}

function TmdbSources() {
  return (
    <section>
      <h2>Where the facts come from</h2>
      <p>
        Films, series, pictures and ratings come from <a href="https://www.themoviedb.org/">TMDB</a>. This product uses
        the TMDB API but is not endorsed or certified by TMDB. Where to watch comes from{' '}
        <a href="https://www.justwatch.com/">JustWatch</a>. Only trailers play here, from YouTube.
      </p>
    </section>
  );
}
