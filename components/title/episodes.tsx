'use client';

import Link from 'next/link';
import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import buttons from '@/components/button.module.css';
import { CheckIcon, GridIcon, ListIcon, OrderIcon, SearchIcon } from '@/components/icons';
import { Picture } from '@/components/picture';
import { SectionHead } from '@/components/section-head';
import { Select } from '@/components/select';
import { count, longDate, runtime, watchHref } from '@/lib/format';
import { episodeProgress, findProgress, isFinished, useLibrary, type Progress } from '@/lib/library';
import { prefer, usePreferences } from '@/lib/preferences';
import type { Card, Episode, Season } from '@/lib/types';
import styles from './episodes.module.css';

const FIRST_SHOWN = 16;
const SEARCH_FROM = 9;

interface Props {
  card: Card;
  seasons: Season[];
}

type Loaded = Record<number, Episode[] | 'failed'>;

export function Episodes({ card, seasons }: Props) {
  const searchId = useId();
  const section = useRef<HTMLElement>(null);
  const { episodeView: view } = usePreferences();
  const progress = findProgress(useLibrary(), card);
  const [number, setNumber] = useState(seasons[0]?.number ?? 1);
  const [loaded, setLoaded] = useState<Loaded>({});
  const [attempt, setAttempt] = useState(0);
  const [text, setText] = useState('');
  const [backwards, setBackwards] = useState(false);
  const [all, setAll] = useState(false);

  const season = seasons.find((item) => item.number === number);
  const given = season?.episodes ?? loaded[number];
  // One shape for all of them, so the rows line up.
  const shape = card.frame.ratio > 1 && card.frame.ratio < 1.6 ? 4 / 3 : 16 / 9;

  useEffect(() => {
    if (given) return;
    const controller = new AbortController();
    const address = `/api/season?${new URLSearchParams({ type: card.type, id: card.id, season: String(number) })}`;
    fetch(address, { signal: controller.signal })
      .then((response) => (response.ok ? (response.json() as Promise<Episode[]>) : Promise.reject(response.status)))
      .then((episodes) => setLoaded((before) => ({ ...before, [number]: episodes })))
      .catch(() => {
        if (!controller.signal.aborted) setLoaded((before) => ({ ...before, [number]: 'failed' }));
      });
    return () => controller.abort();
    // `given` is left out: it changes when the answer arrives, and that must not ask again.
  }, [card.type, card.id, number, attempt]);

  const matching = useMemo(() => {
    const episodes = Array.isArray(given) ? given : [];
    const query = text.trim().toLowerCase();
    const found = query
      ? episodes.filter((episode) =>
          `${episode.number} ${episode.title} ${episode.originalTitle ?? ''}`.toLowerCase().includes(query),
        )
      : episodes;
    return backwards ? [...found].reverse() : found;
  }, [given, text, backwards]);

  const shown = all || text ? matching : matching.slice(0, FIRST_SHOWN);
  const hidden = matching.length - shown.length;

  function open(next: number) {
    setNumber(next);
    setText('');
    setAll(false);
  }

  // Both of these remove the button that was pressed, so the focus has to go somewhere.
  function again() {
    setLoaded(({ [number]: _, ...rest }) => rest);
    setAttempt((before) => before + 1);
    section.current?.querySelector<HTMLElement>('h2')?.focus();
  }

  function showAll() {
    flushSync(() => setAll(true));
    section.current?.querySelectorAll<HTMLElement>('ul > li')[FIRST_SHOWN]?.focus();
  }

  return (
    <section ref={section} aria-labelledby="episodes">
      <SectionHead id="episodes" title="Episodes" wraps>
        <div className={styles.tools}>
          {seasons.length > 1 ? (
            <Select
              label="Season"
              value={String(number)}
              onChange={(value) => open(Number(value))}
              options={seasons.map((item) => ({ value: String(item.number), label: item.name }))}
            />
          ) : null}
          {(season?.episodeCount ?? 0) >= SEARCH_FROM ? (
            <div className={styles.search}>
              <SearchIcon width={18} height={18} />
              <label htmlFor={searchId} className="hidden-label">
                Find an episode
              </label>
              <input
                id={searchId}
                type="search"
                value={text}
                placeholder="Find an episode"
                autoComplete="off"
                onChange={(event) => setText(event.target.value)}
              />
            </div>
          ) : null}
          <button
            type="button"
            className={styles.tool}
            aria-pressed={backwards}
            aria-label="Last episode first"
            title="Last episode first"
            onClick={() => setBackwards((before) => !before)}
          >
            <OrderIcon />
          </button>
          <button
            type="button"
            className={styles.tool}
            aria-pressed={view === 'grid'}
            aria-label="Show as pictures"
            title={view === 'grid' ? 'Show as a list' : 'Show as pictures'}
            onClick={() => prefer({ episodeView: view === 'grid' ? 'list' : 'grid' })}
          >
            {view === 'grid' ? <ListIcon /> : <GridIcon />}
          </button>
        </div>
      </SectionHead>

      {given === undefined ? <Waiting shape={shape} /> : null}

      {given === 'failed' ? (
        <div className={styles.message} role="alert">
          <p>These episodes did not load.</p>
          <button type="button" className={buttons.secondary} onClick={again}>
            Load them again
          </button>
        </div>
      ) : null}

      {Array.isArray(given) && !matching.length ? (
        <p className={styles.message}>
          {text ? `No episode matches ${text}.` : 'Nothing is listed for this season yet.'}
        </p>
      ) : null}

      <ul className={view === 'grid' ? styles.grid : styles.list}>
        {shown.map((episode) => (
          <li key={episode.number} data-tint={episode.tint} tabIndex={-1}>
            <Row
              card={card}
              episode={episode}
              shape={shape}
              seen={episodeProgress(progress, episode.season, episode.number)}
            />
          </li>
        ))}
      </ul>

      {hidden > 0 ? (
        <div className={styles.more}>
          <button type="button" className={buttons.secondary} onClick={showAll}>
            Show {count(hidden, 'more episode')}
          </button>
        </div>
      ) : null}
    </section>
  );
}

interface RowProps {
  card: Card;
  episode: Episode;
  shape: number;
  seen?: Progress;
}

function Row({ card, episode, shape, seen }: RowProps) {
  const facts = [episode.originalTitle, longDate(episode.airDate), runtime(episode.minutes)].filter(Boolean);
  const inner = (
    <>
      {episode.frame ? (
        <Picture
          frame={episode.frame}
          sizes="(min-width: 960px) 240px, 40vw"
          ratio={shape}
          preview={episode.preview}
          className={styles.still}
        >
          {seen ? (
            <span className={styles.progress}>
              <span style={{ width: `${Math.round((seen.seconds / seen.duration) * 100)}%` }} />
            </span>
          ) : null}
        </Picture>
      ) : (
        <span className={styles.blank} style={{ aspectRatio: shape }} />
      )}
      <div className={styles.words}>
        <h3>
          <span className={styles.number}>{episode.number}</span>
          {episode.title}
        </h3>
        <p className={styles.facts}>
          {facts.join(', ')}
          {seen && isFinished(seen) ? (
            <span className={styles.watched}>
              <CheckIcon width={14} height={14} />
              Watched
            </span>
          ) : null}
        </p>
        {episode.overview ? <p className={styles.overview}>{episode.overview}</p> : null}
      </div>
    </>
  );

  return episode.playable ? (
    <Link href={watchHref(card, episode.season, episode.number)} className={styles.row}>
      {inner}
    </Link>
  ) : (
    <div className={styles.row}>{inner}</div>
  );
}

function Waiting({ shape }: { shape: number }) {
  return (
    <div className={styles.list} role="status">
      <span className="hidden-label">Loading episodes</span>
      {[1, 2, 3, 4].map((place) => (
        <div key={place} className={styles.row}>
          <span className={styles.blank} style={{ aspectRatio: shape }} />
        </div>
      ))}
    </div>
  );
}
