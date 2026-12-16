import { SectionHead } from '@/components/section-head';
import { listOf } from '@/lib/format';
import type { Person } from '@/lib/types';
import styles from './cast.module.css';

export function Cast({ people }: { people: Person[] }) {
  if (!people.length) return null;
  const pictured = people.filter((person) => person.portrait);
  const others = people.filter((person) => !person.portrait);
  const other = others.map((person) => (person.role ? `${person.name} as ${person.role}` : person.name));

  return (
    <section aria-labelledby="cast">
      <SectionHead id="cast" title="Cast" />
      {pictured.length ? (
        <ul className={styles.people}>
          {pictured.map((person) => (
            <li key={person.id}>
              <div className={styles.portrait}>
                <img src={person.portrait} alt="" loading="lazy" decoding="async" />
              </div>
              <p className={styles.name}>{person.name}</p>
              {person.role ? <p className={styles.role}>{person.role}</p> : null}
            </li>
          ))}
        </ul>
      ) : null}
      {other.length ? (
        <p className={styles.others}>
          {pictured.length ? 'Also ' : ''}
          {listOf(other)}
        </p>
      ) : null}
    </section>
  );
}
