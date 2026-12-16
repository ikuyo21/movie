'use client';

import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import { clock, spokenClock } from '@/lib/format';
import styles from './seek-bar.module.css';

const FRAMES = 100;
const FRAME_PAUSE_MS = 120;
const STEP = 5;
const BIG_STEP = 60;

interface Props {
  time: number;
  duration: number;
  buffered: number;
  /** Address of a small frame, with {second} to fill in. */
  frameAt?: string;
  onSeek: (seconds: number) => void;
}

export function SeekBar({ time, duration, buffered, frameAt, onSeek }: Props) {
  const bar = useRef<HTMLDivElement>(null);
  const [pointer, setPointer] = useState<number | null>(null);
  const [dragging, setDragging] = useState(false);
  const length = duration || 1;
  const shown = dragging && pointer !== null ? pointer : time / length;
  const percent = (share: number) => `${Math.min(100, Math.max(0, share * 100))}%`;

  function shareAt(event: PointerEvent) {
    const box = bar.current?.getBoundingClientRect();
    if (!box) return 0;
    return Math.min(1, Math.max(0, (event.clientX - box.left) / box.width));
  }

  function onPointerDown(event: PointerEvent<HTMLDivElement>) {
    if (event.button !== 0) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    setDragging(true);
    setPointer(shareAt(event));
  }

  function onPointerUp(event: PointerEvent<HTMLDivElement>) {
    if (!dragging) return;
    setDragging(false);
    onSeek(shareAt(event) * duration);
    if (event.pointerType !== 'mouse') setPointer(null);
  }

  function onKeyDown(event: KeyboardEvent) {
    const moves: Record<string, number> = {
      ArrowLeft: time - STEP,
      ArrowRight: time + STEP,
      ArrowDown: time - STEP,
      ArrowUp: time + STEP,
      PageDown: time - BIG_STEP,
      PageUp: time + BIG_STEP,
      Home: 0,
      End: duration,
    };
    const target = moves[event.key];
    if (target === undefined) return;
    event.preventDefault();
    event.stopPropagation();
    onSeek(target);
  }

  return (
    <div
      ref={bar}
      className={styles.bar}
      role="slider"
      tabIndex={0}
      aria-label="Position in the film"
      aria-valuemin={0}
      aria-valuemax={Math.round(duration)}
      aria-valuenow={Math.round(time)}
      aria-valuetext={`${spokenClock(time)} of ${spokenClock(duration)}`}
      data-dragging={dragging || undefined}
      onPointerDown={onPointerDown}
      onPointerMove={(event) => setPointer(shareAt(event))}
      onPointerUp={onPointerUp}
      onPointerCancel={() => setDragging(false)}
      onPointerLeave={() => !dragging && setPointer(null)}
      onKeyDown={onKeyDown}
    >
      <div className={styles.rail}>
        <div className={styles.buffered} style={{ width: percent(buffered / length) }} />
        <div className={styles.played} style={{ width: percent(shown) }} />
      </div>
      <div className={styles.knob} style={{ left: percent(shown) }} />
      {pointer !== null && duration > 0 ? (
        <div className={styles.peek} style={{ left: `clamp(5rem, ${percent(pointer)}, 100% - 5rem)` }} data-peek>
          {frameAt ? <Peek frameAt={frameAt} second={pointer * duration} duration={duration} /> : null}
          <span>{clock(pointer * duration)}</span>
        </div>
      ) : null}
    </div>
  );
}

/** Rounded to a hundred places along the film, so moving the pointer asks for few pictures. */
function Peek({ frameAt, second, duration }: { frameAt: string; second: number; duration: number }) {
  const step = Math.max(1, Math.ceil(duration / FRAMES));
  const snapped = Math.min(Math.floor(second / step) * step, Math.floor(duration - 1));
  const [settled, setSettled] = useState<number | null>(null);
  const [loaded, setLoaded] = useState<number | null>(null);

  useEffect(() => {
    const timer = window.setTimeout(() => setSettled(snapped), FRAME_PAUSE_MS);
    return () => window.clearTimeout(timer);
  }, [snapped]);

  if (settled === null) return null;
  return (
    <img
      src={frameAt.replace('{second}', String(settled))}
      alt=""
      data-loaded={loaded === settled || undefined}
      onLoad={() => setLoaded(settled)}
    />
  );
}
