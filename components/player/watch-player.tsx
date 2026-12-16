'use client';

import { useCallback, useEffect, useRef } from 'react';
import type { PlayerEvent } from '@/lib/embed';
import { episodeProgress, findProgress, isUnfinished, readLibrary, recordProgress, type Progress } from '@/lib/library';
import { Player, type PlayerProps } from './player';

const SAVE_EVERY = 5;

/** The player on this site: it keeps your place in the history, and starts from there next time. */
export function WatchPlayer(props: Omit<PlayerProps, 'startFrom' | 'onEvent'>) {
  const { card, episode } = props;
  const latest = useRef<Progress>({ seconds: 0, duration: 0 });
  const savedAt = useRef(0);

  const save = useCallback(() => {
    const { seconds, duration } = latest.current;
    if (seconds < 1) return;
    savedAt.current = seconds;
    recordProgress({
      type: card.type,
      id: card.id,
      title: card.title,
      frame: card.frame,
      genres: card.genres,
      tint: card.tint,
      season: episode?.season,
      episode: episode?.number,
      episodeTitle: episode?.title,
      seconds,
      duration,
    });
  }, [card, episode]);

  const startFrom = useCallback(() => {
    const title = findProgress(readLibrary(), card);
    const before = episode ? episodeProgress(title, episode.season, episode.number) : title;
    return before && isUnfinished(before) ? before.seconds : 0;
  }, [card, episode]);

  const onEvent = useCallback(
    (event: PlayerEvent, seconds: number, duration: number) => {
      latest.current = { seconds, duration };
      const stopped = event === 'pause' || event === 'ended';
      if (stopped || Math.abs(seconds - savedAt.current) >= SAVE_EVERY) save();
    },
    [save],
  );

  useEffect(() => {
    window.addEventListener('pagehide', save);
    return () => {
      window.removeEventListener('pagehide', save);
      save();
    };
  }, [save]);

  return <Player {...props} startFrom={startFrom} onEvent={onEvent} />;
}
