import type { ReactNode } from 'react';
import styles from './section-head.module.css';

interface Props {
  title: string;
  id?: string;
  note?: string;
  /** Lets the controls use a second line on a phone. */
  wraps?: boolean;
  /** Links and buttons that belong to the section, on the same line where they fit. */
  children?: ReactNode;
}

export function SectionHead({ title, id, note, wraps, children }: Props) {
  return (
    <div className={styles.head} data-wraps={wraps}>
      <div className={styles.words}>
        <h2 id={id} tabIndex={-1}>
          {title}
        </h2>
        {note ? <p>{note}</p> : null}
      </div>
      {children}
    </div>
  );
}
