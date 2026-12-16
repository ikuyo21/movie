'use client';

import Link from 'next/link';
import { clock, watchHref } from '@/lib/format';
import { findProgress, isFinished, isUnfinished, useLibrary, type HistoryItem } from '@/lib/library';
import type { Card } from '@/lib/types';
import buttons from './button.module.css';
import { PlayIcon } from './icons';

interface Props {
  card: Card;
  /** For a series: which episode to start with, and how many the current season has. */
  series?: { season: number; episodes: number };
}

export function PlayButton({ card, series }: Props) {
  const progress = findProgress(useLibrary(), card);
  if (!card.plays) return null;
  const { label, href } = series ? forSeries(card, series, progress) : forFilm(card, progress);
  return (
    <Link href={href} className={buttons.primary}>
      <PlayIcon width={18} height={18} />
      {label}
    </Link>
  );
}

function forFilm(card: Card, progress?: HistoryItem) {
  const href = watchHref(card);
  if (card.plays === 'trailer') return { label: 'Play trailer', href };
  return { label: progress && isUnfinished(progress) ? `Resume from ${clock(progress.seconds)}` : 'Play', href };
}

function forSeries(card: Card, series: NonNullable<Props['series']>, progress?: HistoryItem) {
  if (card.plays === 'trailer') return { label: 'Play trailer', href: watchHref(card) };
  const season = progress?.season ?? series.season;
  const last = progress?.episode ?? 0;
  if (progress && isUnfinished(progress)) {
    return { label: `Resume episode ${last}`, href: watchHref(card, season, last) };
  }
  const next = progress && isFinished(progress) && last < series.episodes ? last + 1 : 1;
  return { label: `Play episode ${next}`, href: watchHref(card, season, next) };
}
