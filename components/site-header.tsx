'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { site, wordsFor } from '@/lib/site';
import type { Catalogue } from '@/lib/types';
import { AnimeIcon, FilmIcon, HomeIcon, SavedIcon, SearchIcon, SeriesIcon } from './icons';
import { SearchDialog } from './search-dialog';
import styles from './site-header.module.css';

const sections = [
  { href: '/browse/movie', under: '/movie', label: 'Films', Icon: FilmIcon },
  { href: '/browse/tv', under: '/tv', label: 'Series', Icon: SeriesIcon },
  { href: '/browse/anime', under: '/anime', label: 'Anime', Icon: AnimeIcon },
];

export function SiteHeader({ source }: { source: Catalogue['id'] }) {
  const path = usePathname();
  const [stuck, setStuck] = useState(false);
  const [searching, setSearching] = useState(false);
  const top = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const mark = top.current;
    if (!mark) return;
    const observer = new IntersectionObserver(([entry]) => setStuck(!entry?.isIntersecting));
    observer.observe(mark);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== '/' || event.ctrlKey || event.metaKey || event.altKey) return;
      const target = event.target as HTMLElement;
      if (target.closest('input, textarea, select, [contenteditable]')) return;
      event.preventDefault();
      setSearching(true);
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, []);

  // Firefox leaves a focused link half hidden under the tabs, or past the edge of its row.
  useEffect(() => {
    const onFocus = (event: FocusEvent) => {
      const target = event.target as HTMLElement;
      if (!target.matches(':focus-visible')) return;
      target.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'instant' });
    };
    document.addEventListener('focusin', onFocus);
    return () => document.removeEventListener('focusin', onFocus);
  }, []);

  const here = (href: string, under?: string) =>
    path === href || path.startsWith(`${href}/`) || (under && path.startsWith(`${under}/`)) ? 'page' : undefined;

  return (
    <>
      <div ref={top} className={styles.mark} aria-hidden="true" />
      <header className={styles.header} data-stuck={stuck || undefined}>
        <div className={styles.inner}>
          <Link href="/" className={styles.name} aria-current={path === '/' ? 'page' : undefined}>
            {site.name}
          </Link>
          <nav className={styles.links} aria-label="Catalogue">
            {sections.map(({ href, under, label }) => (
              <Link key={href} href={href} aria-current={here(href, under)}>
                {label}
              </Link>
            ))}
          </nav>
          <div className={styles.side}>
            <button type="button" className={styles.search} aria-label="Search" onClick={() => setSearching(true)}>
              <SearchIcon />
              <span>Search</span>
              <kbd aria-hidden="true">/</kbd>
            </button>
            <Link href="/saved" aria-current={here('/saved')}>
              Saved
            </Link>
            {source === 'open' ? (
              <Link href="/history" aria-current={here('/history')}>
                History
              </Link>
            ) : null}
          </div>
        </div>
      </header>
      <nav className={styles.tabs} aria-label="Main">
        <Link href="/" aria-current={path === '/' ? 'page' : undefined}>
          <HomeIcon />
          Home
        </Link>
        {sections.map(({ href, under, label, Icon }) => (
          <Link key={href} href={href} aria-current={here(href, under)}>
            <Icon />
            {label}
          </Link>
        ))}
        <Link href="/saved" aria-current={here('/saved') ?? here('/history')}>
          <SavedIcon />
          Saved
        </Link>
      </nav>
      <SearchDialog words={wordsFor[source]} open={searching} onClose={() => setSearching(false)} />
    </>
  );
}
