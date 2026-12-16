import { Fragment } from 'react';
import { listOf } from '@/lib/format';
import type { Person, Title } from '@/lib/types';
import styles from './billing.module.css';

const names = (people: Person[]) => listOf(people.map((person) => person.name));

/** The block of squeezed credits from the foot of a film poster. */
export function Billing({ title }: { title: Title }) {
  const lines = [
    ['created by', names(title.creators?.slice(0, 4) ?? [])],
    ['directed by', names(title.directors.slice(0, 4))],
    ['written by', names(title.writers.slice(0, 5))],
    ['with', names(title.cast.slice(0, 8))],
  ].filter(([, people]) => people);
  if (!lines.length) return null;

  return (
    <p className={styles.billing}>
      {lines.map(([role, people]) => (
        <Fragment key={role}>
          <span>{role}</span> {people}{' '}
        </Fragment>
      ))}
    </p>
  );
}
