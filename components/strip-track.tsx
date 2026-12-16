'use client';

import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { NextIcon, PreviousIcon } from './icons';
import { SectionHead } from './section-head';
import styles from './strip.module.css';

interface Props {
  title: string;
  note?: string;
  link?: ReactNode;
  /** Controls that choose what the row shows. */
  below?: ReactNode;
  /** The row goes back to its start whenever this changes. */
  showing?: string;
  children: ReactNode;
}

/** Scrolls by a windowful, and always lands on a whole frame. */
export function StripTrack({ title, note, link, below, showing, children }: Props) {
  const track = useRef<HTMLUListElement>(null);
  const [atStart, setAtStart] = useState(true);
  const [atEnd, setAtEnd] = useState(true);

  const measure = useCallback(() => {
    const list = track.current;
    if (!list) return;
    setAtStart(list.scrollLeft < 8);
    setAtEnd(list.scrollLeft + list.clientWidth > list.scrollWidth - 8);
  }, []);

  useEffect(() => {
    const list = track.current;
    if (!list) return;
    const observer = new ResizeObserver(measure);
    observer.observe(list);
    list.addEventListener('scroll', measure, { passive: true });
    return () => {
      observer.disconnect();
      list.removeEventListener('scroll', measure);
    };
  }, [measure]);

  useEffect(() => {
    track.current?.scrollTo({ left: 0, behavior: 'instant' });
    measure();
  }, [showing, measure]);

  function move(direction: 1 | -1) {
    const list = track.current;
    if (!list) return;
    const inset = parseFloat(getComputedStyle(list).paddingLeft);
    const left = list.getBoundingClientRect().left + inset;
    const right = list.getBoundingClientRect().right - inset;
    const items = [...list.children].map((item) => item.getBoundingClientRect());
    // Forwards, the first frame that is cut off comes first. Backwards, go as far as one window allows.
    const target =
      direction === 1
        ? items.find((box) => box.right > right + 4 && box.left > left + 4)
        : items.find((box) => box.left >= left - (right - left));
    const distance = target ? target.left - left : direction * (right - left);
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    list.scrollBy({ left: distance, behavior: calm ? 'auto' : 'smooth' });
  }

  return (
    <>
      <SectionHead title={title} note={note}>
        {link}
        {atStart && atEnd ? null : (
          <div className={styles.arrows}>
            <button
              type="button"
              aria-label={`Back through ${title}`}
              aria-disabled={atStart}
              onClick={() => !atStart && move(-1)}
            >
              <PreviousIcon />
            </button>
            <button
              type="button"
              aria-label={`Forward through ${title}`}
              aria-disabled={atEnd}
              onClick={() => !atEnd && move(1)}
            >
              <NextIcon />
            </button>
          </div>
        )}
      </SectionHead>
      {below}
      <ul ref={track} className={styles.track}>
        {children}
      </ul>
    </>
  );
}
