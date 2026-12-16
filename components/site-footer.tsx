import Link from 'next/link';
import { catalogue } from '@/lib/catalogue';
import styles from './site-footer.module.css';

// Trailers play on YouTube, so with TMDB there is nothing to remember and nothing to embed.
const ownFilms = [
  { href: '/history', label: 'History' },
  { href: '/embed', label: 'Embed a film' },
];

const links = [
  { href: '/browse/movie', label: 'Films' },
  { href: '/browse/tv', label: 'Series' },
  { href: '/browse/anime', label: 'Anime' },
  { href: '/saved', label: 'Saved' },
  ...(catalogue.id === 'open' ? ownFilms : []),
  { href: '/about', label: 'About and settings' },
];

export function SiteFooter() {
  return (
    <footer className={styles.footer}>
      {catalogue.id === 'open' ? (
        <p>
          Every film here is in the public domain or has a Creative Commons licence, and plays straight from{' '}
          <a href="https://commons.wikimedia.org/">Wikimedia Commons</a>.
        </p>
      ) : (
        <p>
          This product uses the TMDB API but is not endorsed or certified by TMDB. Where to watch comes from{' '}
          <a href="https://www.justwatch.com/">JustWatch</a>.
        </p>
      )}
      <nav aria-label="Footer">
        <ul>
          {links.map(({ href, label }) => (
            <li key={href}>
              <Link href={href}>{label}</Link>
            </li>
          ))}
        </ul>
      </nav>
    </footer>
  );
}
