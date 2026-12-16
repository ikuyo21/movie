'use client';

import { useEffect } from 'react';
import { filmWorker } from '@/lib/film-worker';

const HOLD_MS = 550;
const LENGTH_MS = 24_000;

type Network = Navigator & { connection?: { saveData?: boolean } };

/** Rest the mouse on a still and it starts moving. One listener and one video serve the whole page. */
export function PreviewLayer() {
  useEffect(() => {
    const allowed = window.matchMedia('(hover: hover) and (prefers-reduced-motion: no-preference)');
    let host: HTMLElement | null = null;
    let video: HTMLVideoElement | null = null;
    let hold = 0;
    let limit = 0;
    if (document.querySelector('[data-preview-src]')) void filmWorker();

    const stop = () => {
      window.clearTimeout(hold);
      window.clearTimeout(limit);
      if (video) {
        video.pause();
        video.removeAttribute('src');
        video.load();
        video.remove();
      }
      video = null;
      host = null;
    };

    const start = (frame: HTMLElement) => {
      const src = frame.dataset.previewSrc;
      if (!src) return;
      const clip = document.createElement('video');
      clip.muted = true;
      clip.playsInline = true;
      clip.preload = 'auto';
      clip.tabIndex = -1;
      clip.src = `${src}#t=${frame.dataset.previewAt ?? 0}`;
      clip.setAttribute('aria-hidden', 'true');
      clip.addEventListener('playing', () => clip.setAttribute('data-playing', ''), { once: true });
      frame.querySelector('img')?.after(clip);
      video = clip;
      // Moving on before it starts also lands here, and by then the next still may be counting down.
      clip.play().catch(() => video === clip && stop());
      limit = window.setTimeout(stop, LENGTH_MS);
    };

    const over = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse' || !allowed.matches) return;
      if ((navigator as Network).connection?.saveData) return;
      const target = event.target instanceof Element ? event.target : null;
      const frame = target?.closest<HTMLElement>('[data-preview-src]') ?? null;
      if (frame === host) return;
      stop();
      if (!frame) return;
      host = frame;
      hold = window.setTimeout(async () => {
        await filmWorker();
        if (host === frame && !video) start(frame);
      }, HOLD_MS);
    };

    document.addEventListener('pointerover', over);
    document.addEventListener('pointerdown', stop);
    document.documentElement.addEventListener('pointerleave', stop);
    return () => {
      stop();
      document.removeEventListener('pointerover', over);
      document.removeEventListener('pointerdown', stop);
      document.documentElement.removeEventListener('pointerleave', stop);
    };
  }, []);

  return null;
}
