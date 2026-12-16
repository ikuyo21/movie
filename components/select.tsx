'use client';

import { DownIcon } from './icons';
import styles from './select.module.css';

interface Option {
  value: string;
  label: string;
}

interface Props {
  label: string;
  value: string;
  options?: Option[];
  groups?: { label: string; options: Option[] }[];
  /** With the label above it and as wide as its column. */
  inForm?: boolean;
  onChange: (value: string) => void;
}

/** The browser's own menu, which is the best one to have on a phone, with the site's frame around it. */
export function Select({ label, value, options, groups, inForm = false, onChange }: Props) {
  return (
    <label className={inForm ? `${styles.select} ${styles.inForm}` : styles.select}>
      <span className={inForm ? undefined : 'hidden-label'}>{label}</span>
      <select value={value} onChange={(event) => onChange(event.target.value)}>
        {options?.map(toOption)}
        {groups?.map((group) => (
          <optgroup key={group.label} label={group.label}>
            {group.options.map(toOption)}
          </optgroup>
        ))}
      </select>
      <DownIcon width={16} height={16} />
    </label>
  );
}

const toOption = ({ value, label }: Option) => (
  <option key={value} value={value}>
    {label}
  </option>
);
