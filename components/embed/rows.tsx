import styles from './rows.module.css';

/** Pieces of an address or a message, each with what it means. */
export function Rows({ rows }: { rows: string[][] }) {
  return (
    <dl className={styles.rows}>
      {rows.map(([term, meaning]) => (
        <div key={term}>
          <dt>{term}</dt>
          <dd>{meaning}</dd>
        </div>
      ))}
    </dl>
  );
}
