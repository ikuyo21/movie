'use client';

import { useEffect, useState } from 'react';
import { filmWorker } from '@/lib/film-worker';
import { prefer, readPreferences } from '@/lib/preferences';
import type { Stream } from '@/lib/types';

type Network = Navigator & { connection?: { saveData?: boolean } };

const USUAL_LIMIT = 1080;
/** A small frame on another page can still be put on the full screen. */
const USUAL_FLOOR = 480;
const SAVING_LIMIT = 240;

function wantedHeight() {
  const chosen = readPreferences().quality;
  if (chosen) return chosen;
  if ((navigator as Network).connection?.saveData) return SAVING_LIMIT;
  const here = Math.round(window.innerHeight * window.devicePixelRatio);
  return Math.min(USUAL_LIMIT, Math.max(USUAL_FLOOR, here));
}

/** The streams this browser can play, and the one in use. `null` means it can play none of them. */
export function useStreams(streams: Stream[]) {
  const [usable, setUsable] = useState<Stream[]>([]);
  const [stream, setStream] = useState<Stream | null | undefined>(undefined);

  useEffect(() => {
    let current = true;
    const probe = document.createElement('video');
    const playable = streams.filter((item) => probe.canPlayType(item.type));
    const wanted = wantedHeight();
    setUsable(playable);
    void filmWorker().then(() => {
      if (current) setStream(playable.findLast((item) => item.height >= wanted) ?? playable[0] ?? null);
    });
    return () => {
      current = false;
    };
  }, [streams]);

  function choose(next: Stream) {
    prefer({ quality: next.height });
    setStream(next);
  }

  return { usable, stream, choose };
}
