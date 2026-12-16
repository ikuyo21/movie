'use client';

import Link from 'next/link';
import { useEffect, useRef } from 'react';
import styles from './menu.module.css';

export interface EpisodeLink {
  href: string;
  number: number;
  title: string;
}

interface Props {
  episodes: EpisodeLink[];
  current?: number;
  replace: boolean;
  onPick: () => void;
}

/** Opens with the episode that is playing in view. */
export function EpisodeList({ episodes, current, replace, onPick }: Props) {
  const here = useRef<HTMLAnchorElement>(null);

  useEffect(() => {
    const link = here.current;
    const panel = link?.offsetParent;
    if (link && panel) panel.scrollTop = link.offsetTop - panel.clientHeight / 2;
  }, []);

  return (
    <nav aria-label="Episodes">
      <ol className={styles.links}>
        {episodes.map(({ href, number, title }) => (
          <li key={number}>
            <Link
              ref={number === current ? here : undefined}
              href={href}
              replace={replace}
              prefetch={false}
              aria-current={number === current ? 'page' : undefined}
              onClick={onPick}
            >
              <span>{number}</span>
              {title}
            </Link>
          </li>
        ))}
      </ol>
    </nav>
  );
}
