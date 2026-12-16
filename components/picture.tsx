import type { CSSProperties, ReactNode } from 'react';
import { frameImage } from '@/lib/frames';
import type { Frame, Preview } from '@/lib/types';
import styles from './picture.module.css';

interface Props {
  frame: Frame;
  sizes: string;
  alt?: string;
  className?: string;
  /** Overrides the picture's own shape where things have to line up. */
  ratio?: number;
  /** `always` for the film that colours the room. Otherwise the tint waits for a pointer or focus. */
  tint?: 'always' | 'on-demand' | 'never';
  /** `first` is for the main picture on a page, `soon` for those on screen when it opens. */
  load?: 'first' | 'soon' | 'later';
  preview?: Preview;
  children?: ReactNode;
}

export function Picture({
  frame,
  sizes,
  alt = '',
  className,
  ratio,
  tint = 'on-demand',
  load = 'later',
  preview,
  children,
}: Props) {
  const { crop } = frame;
  const style = {
    '--ratio': ratio ?? frame.ratio,
    ...(crop && { '--x': crop.x, '--y': crop.y, '--w': crop.w, '--h': crop.h }),
  } as CSSProperties;

  return (
    <div
      className={className ? `${styles.picture} ${className}` : styles.picture}
      style={style}
      data-preview-src={preview?.url}
      data-preview-at={preview?.at}
    >
      <img
        {...frameImage(frame, sizes)}
        alt={alt}
        loading={load === 'later' ? 'lazy' : 'eager'}
        fetchPriority={load === 'first' ? 'high' : undefined}
        decoding="async"
      />
      {frame.mono && tint !== 'never' ? (
        <span className={tint === 'always' ? styles.wash : `${styles.wash} ${styles.onDemand}`} />
      ) : null}
      {children}
    </div>
  );
}
