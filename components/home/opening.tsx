'use client';

import Link from 'next/link';
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import buttons from '@/components/button.module.css';
import { PauseIcon, PlayIcon } from '@/components/icons';
import { Picture } from '@/components/picture';
import { PlayButton } from '@/components/play-button';
import { SaveButton } from '@/components/save-button';
import { filmWorker } from '@/lib/film-worker';
import { runtime, titleHref, typeNames } from '@/lib/format';
import { genres, tintOf } from '@/lib/genres';
import { titleWidths } from '@/lib/title-widths';
import type { Card, Preview } from '@/lib/types';
import styles from './opening.module.css';

const STILL_MS = 1200;
const CLIP_SECONDS = 30;

type Network = Navigator & { connection?: { saveData?: boolean } };

function factsOf(card: Card) {
  const genre = card.genres[0] ? genres[card.genres[0]].name : typeNames[card.type].one;
  return [card.director ? `${genre} by ${card.director}` : genre, card.year, runtime(card.minutes)]
    .filter(Boolean)
    .join(', ');
}

/** TMDB numbers films and series separately, so the same number can turn up twice. */
const keyOf = (card: Card) => `${card.type}-${card.id}`;

/** One film fills the room. The strip underneath changes which. */
export function Opening({ features }: { features: Card[] }) {
  const room = useRef<HTMLElement>(null);
  const [index, setIndex] = useState(0);
  const [mounted, setMounted] = useState([0]);
  const [wanted, setWanted] = useState(false);
  const [moving, setMoving] = useState(false);
  const card = features[index];

  useEffect(() => {
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    setWanted(!calm && !(navigator as Network).connection?.saveData);
  }, []);

  useEffect(() => {
    if (!wanted) return;
    const timer = window.setTimeout(() => {
      // Someone may have scrolled past it already.
      if (room.current && room.current.getBoundingClientRect().bottom > 0) setMoving(true);
    }, STILL_MS);
    return () => window.clearTimeout(timer);
  }, [index, wanted]);

  useEffect(() => {
    const section = room.current;
    if (!section) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry?.isIntersecting) setMoving(false);
    });
    observer.observe(section);
    return () => observer.disconnect();
  }, []);

  if (!card) return null;

  const tallest = Math.min(...features.map((feature) => feature.frame.ratio));

  const prepare = (next: number) =>
    setMounted((before) => (before.includes(next) ? before : [...before, next]));

  function show(next: number) {
    prepare(next);
    setMoving(false);
    setIndex(next);
  }

  function toggleClip() {
    setWanted(!moving);
    setMoving(!moving);
  }

  return (
    <section ref={room} className={styles.room} data-tint={tintOf(card)} aria-label="Featured films">
      <div className={styles.stage}>
        <div className={styles.frames} style={{ '--tallest': tallest } as CSSProperties}>
          {mounted.map((place) => {
            const feature = features[place];
            if (!feature) return null;
            return (
              <Link
                key={keyOf(feature)}
                href={titleHref(feature)}
                className={styles.frame}
                style={{ '--ratio': feature.frame.ratio } as CSSProperties}
                data-tint={tintOf(feature)}
                data-on={place === index || undefined}
                tabIndex={-1}
                aria-hidden="true"
              >
                <Picture
                  frame={feature.frame}
                  sizes="(min-width: 960px) 58vw, 100vw"
                  tint="always"
                  load={place === 0 ? 'first' : 'soon'}
                  className={styles.picture}
                >
                  {place === index && moving && feature.preview ? (
                    <Clip preview={feature.preview} onDone={() => setMoving(false)} />
                  ) : null}
                </Picture>
              </Link>
            );
          })}
          {card.preview ? (
            <button type="button" className={styles.pause} onClick={toggleClip}>
              {moving ? <PauseIcon width={16} height={16} /> : <PlayIcon width={16} height={16} />}
              <span className="hidden-label">{moving ? 'Pause the clip' : 'Play the clip'}</span>
            </button>
          ) : null}
        </div>

        <div className={styles.words}>
          {features.map((feature, place) => (
            <Words key={keyOf(feature)} card={feature} shown={place === index} />
          ))}
        </div>
      </div>

      <ul className={styles.reel} aria-label="Choose a film">
        {features.map((feature, place) => (
          <li key={keyOf(feature)} data-tint={tintOf(feature)} data-lit={place === index || undefined}>
            <button
              type="button"
              aria-pressed={place === index}
              onClick={() => show(place)}
              onPointerEnter={() => prepare(place)}
              onFocus={() => prepare(place)}
            >
              <Picture frame={feature.frame} sizes="132px" load="soon" className={styles.small} />
              <span>{feature.title}</span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}

function Words({ card, shown }: { card: Card; shown: boolean }) {
  return (
    <div className={styles.text} data-on={shown || undefined}>
      <p className={styles.facts}>{factsOf(card)}</p>
      <h2 className={styles.title} style={titleWidths(card.title)}>
        {card.title}
      </h2>
      <p className={styles.blurb}>{card.blurb}</p>
      <div className={styles.actions}>
        <PlayButton card={card} />
        <Link href={titleHref(card)} className={buttons.secondary}>
          {card.type === 'movie' ? 'About the film' : 'About the series'}
        </Link>
        <SaveButton card={card} />
      </div>
    </div>
  );
}

function Clip({ preview, onDone }: { preview: Preview; onDone: () => void }) {
  const [ready, setReady] = useState(false);
  const [playing, setPlaying] = useState(false);

  // Without the worker, jumping to the scene can hang.
  useEffect(() => {
    let current = true;
    void filmWorker().then(() => current && setReady(true));
    return () => {
      current = false;
    };
  }, []);

  return (
    <video
      src={ready ? `${preview.url}#t=${preview.at}` : undefined}
      autoPlay
      muted
      playsInline
      tabIndex={-1}
      aria-hidden="true"
      data-playing={playing || undefined}
      onPlaying={() => setPlaying(true)}
      onTimeUpdate={(event) => event.currentTarget.currentTime > preview.at + CLIP_SECONDS && onDone()}
      onEnded={onDone}
      onError={onDone}
    />
  );
}
