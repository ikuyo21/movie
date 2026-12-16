'use client';

import { useEffect, useState, type RefObject } from 'react';

/** Reads the cues ourselves, so the text can sit above the controls and look like the rest of the site. */
export function useSubtitles(video: RefObject<HTMLVideoElement | null>, language: string) {
  const [lines, setLines] = useState<string[]>([]);

  useEffect(() => {
    const tracks = [...(video.current?.textTracks ?? [])];
    const chosen = tracks.find((track) => track.language === language);
    for (const track of tracks) track.mode = track === chosen ? 'hidden' : 'disabled';
    if (!chosen) {
      setLines([]);
      return;
    }
    const read = () => {
      const cues = [...(chosen.activeCues ?? [])] as VTTCue[];
      setLines(cues.flatMap((cue) => (cue.getCueAsHTML().textContent ?? '').split('\n')).filter(Boolean));
    };
    read();
    chosen.addEventListener('cuechange', read);
    return () => chosen.removeEventListener('cuechange', read);
  }, [video, language]);

  return lines;
}
