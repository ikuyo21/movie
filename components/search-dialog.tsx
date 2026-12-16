'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState, useTransition, type FormEvent, type KeyboardEvent } from 'react';
import { cardFacts, count, titleHref, typeNames } from '@/lib/format';
import { genres, tintOf } from '@/lib/genres';
import { clearSearches, rememberSearch, useLibrary } from '@/lib/library';
import type { Words } from '@/lib/site';
import { mediaTypes, type BrowseResult, type Card, type MediaType } from '@/lib/types';
import { CloseIcon, SearchIcon } from './icons';
import { Waiting } from './page-wait';
import { Picture } from './picture';
import styles from './search-dialog.module.css';

const PAUSE_MS = 250;
const SHOWN = 8;

type Scope = MediaType | 'all';
type Answer = BrowseResult | 'failed';

interface Props {
  words: Pick<Words, 'searchFor' | 'searchHint' | 'noResults'>;
  open: boolean;
  onClose: () => void;
}

export function SearchDialog({ words, open, onClose }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const router = useRouter();
  const { searches } = useLibrary();
  const [text, setText] = useState('');
  const [scope, setScope] = useState<Scope>('all');
  const [answers, setAnswers] = useState<Record<string, Answer | undefined>>({});
  const [latest, setLatest] = useState<BrowseResult>();
  const [waiting, startWaiting] = useTransition();

  const query = text.trim();
  const key = `${scope}:${query.toLowerCase()}`;
  const answer = query ? answers[key] : undefined;
  // The previous results stay up until the next ones arrive.
  const result = answer === 'failed' || !query ? undefined : (answer ?? latest);
  const cards = result?.cards.slice(0, SHOWN) ?? [];
  const allHref = `/search?${new URLSearchParams({ q: query, ...(scope === 'all' ? {} : { type: scope }) })}`;

  useEffect(() => {
    const element = dialog.current;
    if (!element) return;
    if (open && !element.open) {
      element.showModal();
      input.current?.select();
    } else if (!open && element.open) {
      element.close();
    }
  }, [open]);

  useEffect(() => {
    if (!query || answer) return;
    const controller = new AbortController();
    const keep = (next: Answer) => setAnswers((before) => ({ ...before, [key]: next }));
    const timer = window.setTimeout(async () => {
      try {
        const address = `/api/search?${new URLSearchParams({ q: query, type: scope })}`;
        const response = await fetch(address, { signal: controller.signal });
        if (!response.ok) throw new Error(String(response.status));
        const found = (await response.json()) as BrowseResult;
        setLatest(found);
        keep(found);
      } catch {
        if (!controller.signal.aborted) keep('failed');
      }
    }, PAUSE_MS);
    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [query, scope, key, answer]);

  function leave() {
    if (query) rememberSearch(query);
    onClose();
  }

  // These three remove the button that was pressed, so the focus has to go somewhere.
  function repeat(past: string) {
    setText(past);
    input.current?.focus();
  }

  function forgetSearches() {
    clearSearches();
    input.current?.focus();
  }

  function searchAgain() {
    setAnswers((before) => ({ ...before, [key]: undefined }));
    input.current?.focus();
  }

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    if (!query) return;
    leave();
    startWaiting(() => router.push(allHref));
  }

  function onArrow(event: KeyboardEvent<HTMLDialogElement>) {
    if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
    const results = [...event.currentTarget.querySelectorAll<HTMLElement>('[data-result]')];
    const stops = [input.current, ...results].filter((stop) => stop !== null);
    const now = stops.indexOf(document.activeElement as HTMLElement);
    if (now < 0 || !results.length) return;
    event.preventDefault();
    const step = event.key === 'ArrowDown' ? 1 : -1;
    stops[(now + step + stops.length) % stops.length]?.focus();
  }

  return (
    <>
      <Waiting on={waiting} />
      <dialog
        ref={dialog}
        className={styles.dialog}
        aria-label="Search"
        onClose={onClose}
        onClick={(event) => event.target === dialog.current && onClose()}
        onKeyDown={onArrow}
      >
        <form className={styles.field} role="search" onSubmit={onSubmit}>
          <SearchIcon />
          <label htmlFor="site-search" className="hidden-label">
            {words.searchFor}
          </label>
          <input
            id="site-search"
            ref={input}
            type="search"
            value={text}
            placeholder={words.searchFor}
            autoComplete="off"
            enterKeyHint="search"
            onChange={(event) => setText(event.target.value)}
          />
          <button type="button" className={styles.close} aria-label="Close search" onClick={onClose}>
            <CloseIcon />
          </button>
        </form>

        <div className={styles.types} role="group" aria-label="Search in">
          {(['all', ...mediaTypes] as const).map((value) => (
            <button key={value} type="button" aria-pressed={scope === value} onClick={() => setScope(value)}>
              {value === 'all' ? 'All' : typeNames[value].many}
            </button>
          ))}
        </div>

        <div className={styles.body} data-stale={(query && !answer) || undefined}>
          {query || searches.length ? null : <p className={styles.note}>{words.searchHint}</p>}
          {query || !searches.length ? null : (
            <Recent searches={searches} onPick={repeat} onClear={forgetSearches} />
          )}

          <p className="hidden-label" role="status">
            {typeof answer === 'object' ? `${count(cards.length, 'result')} shown` : ''}
          </p>

          {query && !answer && !latest ? <p className={styles.note}>Searching for {query}</p> : null}

          {answer === 'failed' ? (
            <p className={styles.note} role="alert">
              The search did not go through.{' '}
              <button type="button" onClick={searchAgain}>
                Search again
              </button>
            </p>
          ) : null}

          {typeof answer === 'object' && !cards.length ? (
            <p className={styles.note}>
              Nothing matches {query}
              {scope === 'all' ? `. ${words.noResults}` : ' here. Try All.'}
            </p>
          ) : null}

          {cards.length ? (
            <ul>
              {cards.map((card) => (
                <li key={`${card.type}-${card.id}`}>
                  <Result card={card} onClick={leave} />
                </li>
              ))}
            </ul>
          ) : null}

          {result && (result.pages > 1 || (result.total ?? 0) > cards.length) ? (
            <Link href={allHref} className={styles.all} onClick={leave} data-result>
              See all {result.total ?? ''} results
            </Link>
          ) : null}
        </div>
      </dialog>
    </>
  );
}

function Result({ card, onClick }: { card: Card; onClick: () => void }) {
  const genre = card.genres[0] && genres[card.genres[0]].name;
  return (
    <Link href={titleHref(card)} className={styles.result} data-tint={tintOf(card)} data-result onClick={onClick}>
      <Picture frame={card.frame} sizes="88px" ratio={4 / 3} className={styles.thumb} load="soon" />
      <span className={styles.words}>
        <span className={styles.title}>{card.title}</span>
        <span className={styles.facts}>
          {[typeNames[card.type].one, cardFacts(card), genre].filter(Boolean).join(', ')}
        </span>
      </span>
    </Link>
  );
}

interface RecentProps {
  searches: string[];
  onPick: (text: string) => void;
  onClear: () => void;
}

function Recent({ searches, onPick, onClear }: RecentProps) {
  return (
    <>
      <div className={styles.recent}>
        <span>Recent searches</span>
        <button type="button" onClick={onClear}>
          Clear
        </button>
      </div>
      <ul>
        {searches.map((past) => (
          <li key={past}>
            <button type="button" className={styles.past} data-result onClick={() => onPick(past)}>
              {past}
            </button>
          </li>
        ))}
      </ul>
    </>
  );
}
