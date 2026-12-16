'use client';

import { useEffect, useId, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { Select } from '@/components/select';
import { useOrigin, useReady } from '@/lib/browser-store';
import { readableTint } from '@/lib/colour';
import { embedHref, messageSource, type EmbedMessage } from '@/lib/embed';
import type { Embeddable } from '@/lib/embeddable';
import { typeNames } from '@/lib/format';
import { mediaTypes } from '@/lib/types';
import { CodeBox } from './code-box';
import styles from './embed-maker.module.css';
import { Hears } from './hears';
import { iframeCode, rememberCode, type Iframe } from './snippets';
import { StartField } from './start-field';

const SETTLE_MS = 450;
const USUAL_WIDTH = 640;

const widths = [
  { value: 'column', label: 'As wide as its column' },
  { value: '640', label: '640 pixels' },
  { value: '400', label: '400 pixels' },
];

interface Choice {
  film: string;
  /** Place in the list of episodes. */
  part: number;
  width: string;
  start: number;
  /** Left out for the film's own. */
  colour?: string;
  autoplay: boolean;
  episodes: boolean;
  next: boolean;
}

const keyOf = ({ type, id }: Embeddable) => `${type}/${id}`;

function groupsOf(films: Embeddable[]) {
  return mediaTypes
    .map((type) => ({
      label: typeNames[type].many,
      options: films
        .filter((film) => film.type === type)
        .sort((a, b) => a.title.localeCompare(b.title, 'en'))
        .map((film) => ({ value: keyOf(film), label: film.year ? `${film.title} (${film.year})` : film.title })),
    }))
    .filter((group) => group.options.length);
}

/** Follows a value once it has stopped changing, so dragging a colour does not reload the player at every step. */
function useSettled<Value>(value: Value) {
  const [settled, setSettled] = useState(value);
  useEffect(() => {
    const timer = window.setTimeout(() => setSettled(value), SETTLE_MS);
    return () => window.clearTimeout(timer);
  }, [value]);
  return settled;
}

interface Props {
  films: Embeddable[];
  first: Embeddable;
  children: ReactNode;
}

export function EmbedMaker({ films, first, children }: Props) {
  const id = useId();
  const frame = useRef<HTMLIFrameElement>(null);
  const colourField = useRef<HTMLInputElement>(null);
  const ready = useReady();
  const origin = useOrigin();
  const [heard, setHeard] = useState<EmbedMessage | null>(null);
  const [choice, setChoice] = useState<Choice>({
    film: keyOf(first),
    part: 0,
    width: 'column',
    start: 0,
    autoplay: false,
    episodes: false,
    next: false,
  });
  const change = (part: Partial<Choice>) => setChoice((now) => ({ ...now, ...part }));

  const groups = useMemo(() => groupsOf(films), [films]);
  const film = films.find((item) => keyOf(item) === choice.film) ?? first;
  const part = film.parts[choice.part];
  const copy = part ?? film;
  const name = part ? `${film.title}, episode ${part.number}` : film.title;

  const options = {
    color: choice.colour?.slice(1),
    autoplay: choice.autoplay,
    episodes: Boolean(part) && choice.episodes,
    next: Boolean(part) && choice.next,
  };
  const address = embedHref(film, { start: choice.start, ...options }, part?.season, part?.number);
  const shown = useSettled(address);

  const fills = choice.width === 'column';
  const iframe: Iframe = {
    title: name,
    width: fills ? USUAL_WIDTH : Number(choice.width),
    shape: Number(copy.ratio.toFixed(3)),
    fills,
    autoplay: choice.autoplay,
  };
  const code = iframeCode(iframe, { src: origin + address });
  const example = rememberCode({
    iframe: { ...iframe, title: film.title },
    id: film.id,
    address: origin + embedHref(film, {}),
    options: embedHref(film, options).split('?')[1] ?? '',
    first: part && { season: part.season, episode: part.number },
  });

  const ownColour = useMemo(
    () => (ready ? getComputedStyle(document.documentElement).getPropertyValue(`--${copy.tint}`).trim() : '#000000'),
    [ready, copy.tint],
  );
  const tint = choice.colour && readableTint(choice.colour);
  const local = /^https?:\/\/(localhost|127\.|\[::1\])/.test(origin);
  const time = heard?.id === film.id && heard.episode === part?.number ? heard.currentTime : 0;

  useEffect(() => {
    const onMessage = (event: MessageEvent<EmbedMessage | undefined>) => {
      if (event.source === frame.current?.contentWindow && event.data?.source === messageSource) setHeard(event.data);
    };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, []);

  useEffect(() => setHeard(null), [shown]);

  return (
    <div
      className={styles.room}
      data-tint={copy.tint}
      data-room
      style={tint ? ({ '--tint': tint } as CSSProperties) : undefined}
    >
      <header className={styles.head}>
        <h1>Embed a film</h1>
        <p>
          Choose a film, set how it starts and paste the code into your own page. Subtitles and picture quality come
          with the player.
        </p>
      </header>

      <div className={styles.bench}>
        <div className={styles.preview}>
          <iframe
            key={shown}
            ref={frame}
            src={shown}
            title={`Preview of ${name}`}
            width={iframe.width}
            height={Math.round(iframe.width / iframe.shape)}
            style={{ width: fills ? `min(100%, 74dvh * ${iframe.shape})` : iframe.width, aspectRatio: iframe.shape }}
            allow="autoplay"
            allowFullScreen
          />
        </div>

        <div>
          <form className={styles.settings} aria-label="Settings" onSubmit={(event) => event.preventDefault()}>
            <Select
              inForm
              label="Film"
              value={choice.film}
              groups={groups}
              onChange={(value) => change({ film: value, part: 0, start: 0 })}
            />
            {part ? (
              <Select
                inForm
                label="Episode"
                value={String(choice.part)}
                options={film.parts.map(({ number, title }, index) => ({
                  value: String(index),
                  label: `${number}. ${title}`,
                }))}
                onChange={(value) => change({ part: Number(value), start: 0 })}
              />
            ) : null}
            <Select
              inForm
              label="Width"
              value={choice.width}
              options={widths}
              onChange={(value) => change({ width: value })}
            />
            <StartField
              key={`${choice.film}/${choice.part}`}
              start={choice.start}
              length={copy.seconds}
              time={time}
              onChange={(start) => change({ start })}
            />

            <div className={styles.field}>
              <label htmlFor={`${id}colour`}>Colour</label>
              <div className={styles.colour}>
                <input
                  ref={colourField}
                  id={`${id}colour`}
                  type="color"
                  value={choice.colour ?? ownColour}
                  onChange={(event) => change({ colour: event.target.value })}
                />
                <span>
                  {choice.colour ?? 'The film’s own'}
                  {tint === choice.colour ? null : ', made lighter'}
                </span>
              </div>
              <div className={styles.note}>
                {choice.colour ? (
                  <button
                    type="button"
                    onClick={() => {
                      change({ colour: undefined });
                      colourField.current?.focus();
                    }}
                  >
                    Go back to the film’s own
                  </button>
                ) : (
                  <p>The same as on this site.</p>
                )}
              </div>
            </div>

            <fieldset className={styles.ticks}>
              <legend>Playing</legend>
              <Tick label="Start by itself" on={choice.autoplay} onChange={(autoplay) => change({ autoplay })} />
              {part ? (
                <>
                  <Tick
                    label="Show the list of episodes"
                    on={choice.episodes}
                    onChange={(episodes) => change({ episodes })}
                  />
                  <Tick
                    label="Go on to the next episode"
                    on={choice.next}
                    onChange={(next) => change({ next })}
                  />
                </>
              ) : null}
            </fieldset>
          </form>

          <section aria-labelledby={`${id}code`} className={styles.code}>
            <h2 id={`${id}code`}>The code</h2>
            <CodeBox
              code={code}
              mark={origin + address}
              copies={[
                { label: 'Copy the code', text: code, main: true },
                { label: 'Copy the address', text: origin + address },
              ]}
            />
            {local ? (
              <p className={styles.local}>
                This address starts with {new URL(origin).hostname}, so it works on this computer only. Once the site is
                online, copy the code from there.
              </p>
            ) : null}
          </section>
        </div>
      </div>

      <Hears example={example} series={Boolean(part)} heard={heard} />
      {children}
    </div>
  );
}

function Tick({ label, on, onChange }: { label: string; on: boolean; onChange: (on: boolean) => void }) {
  return (
    <label className={styles.tick}>
      <input type="checkbox" checked={on} onChange={(event) => onChange(event.target.checked)} />
      {label}
    </label>
  );
}
