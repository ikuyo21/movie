'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  useTransition,
  type CSSProperties,
  type PointerEvent,
} from 'react';
import { flushSync } from 'react-dom';
import buttons from '@/components/button.module.css';
import {
  BackIcon,
  CaptionsIcon,
  FloatIcon,
  ForwardIcon,
  FullscreenIcon,
  LeaveFullscreenIcon,
  ListIcon,
  MutedIcon,
  PauseIcon,
  PlayIcon,
  PreviousIcon,
  SettingsIcon,
  SkipIcon,
  SoundIcon,
} from '@/components/icons';
import { Waiting } from '@/components/page-wait';
import type { PlayerEvent } from '@/lib/embed';
import { clock, titleHref } from '@/lib/format';
import { frameUrl } from '@/lib/frames';
import { tintOf } from '@/lib/genres';
import { prefer, usePreferences } from '@/lib/preferences';
import { site } from '@/lib/site';
import type { Card, Frame, Playable } from '@/lib/types';
import { Ending } from './ending';
import { EpisodeList, type EpisodeLink } from './episode-list';
import { Choices, Menu } from './menu';
import styles from './player.module.css';
import { SeekBar } from './seek-bar';
import { useStreams } from './use-streams';
import { useSubtitles } from './use-subtitles';

const IDLE_MS = 2800;
const NOTICE_MS = 8000;
const GIVE_UP_MS = 20_000;
const SPEEDS = [0.5, 0.75, 1, 1.25, 1.5, 2];

type ApplePhoneVideo = HTMLVideoElement & { webkitEnterFullscreen?: () => void };

export interface PlayerProps {
  card: Card;
  playable: Playable;
  /** The still to show until the film moves. */
  poster: Frame;
  episode?: { season: number; number: number; title: string };
  /** Every episode, for the list in the controls. */
  episodes?: EpisodeLink[];
  next?: EpisodeLink;
  /** Start the next episode without being asked. */
  goOn?: boolean;
  /** Turned on at first for films in a language most visitors will not know. */
  usualCaptions?: string;
  more?: Card[];
  /** Load nothing until someone presses play. */
  wait?: boolean;
  /** On someone else's page: links leave in a new tab, and changing episode does not fill the page's history. */
  framed?: boolean;
  /** Takes the place of the film's own tint. */
  colour?: string;
  /** Seconds to begin from. A function, because the answer can be in the browser's storage. */
  startFrom: () => number;
  onEvent: (event: PlayerEvent, seconds: number, duration: number) => void;
}

export function Player({
  card,
  playable,
  poster,
  episode,
  episodes,
  next,
  goOn = false,
  usualCaptions,
  more,
  wait = false,
  framed = false,
  colour,
  startFrom,
  onEvent,
}: PlayerProps) {
  const router = useRouter();
  const shell = useRef<HTMLElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const playButton = useRef<HTMLButtonElement>(null);
  const startAt = useRef(0);
  const startPlaying = useRef(!wait);

  const preferences = usePreferences();
  const { usable, stream, choose } = useStreams(playable.streams);
  const [started, setStarted] = useState(!wait);
  const [paused, setPaused] = useState(wait);
  const [waiting, setWaiting] = useState(!wait);
  const [ended, setEnded] = useState(false);
  const [failed, setFailed] = useState(false);
  const [time, setTime] = useState(0);
  const [duration, setDuration] = useState(playable.seconds);
  const [buffered, setBuffered] = useState(0);
  const [idle, setIdle] = useState(false);
  const [menu, setMenu] = useState<'episodes' | 'captions' | 'settings' | null>(null);
  const [resumed, setResumed] = useState<number | null>(null);
  const [full, setFull] = useState(false);
  const [canFill, setCanFill] = useState(true);
  const [canFloat, setCanFloat] = useState(false);
  const [leaving, startLeaving] = useTransition();

  const offered = playable.subtitles.map((track) => track.lang);
  const wanted = preferences.captions ?? usualCaptions ?? 'off';
  const captions = offered.includes(wanted) ? wanted : 'off';
  const lines = useSubtitles(video, started ? captions : 'off');

  const tell = useCallback(
    (event: PlayerEvent) => {
      const element = video.current;
      if (!element) return;
      const seconds = element.readyState ? element.currentTime : startAt.current;
      onEvent(event, seconds, element.duration || playable.seconds);
    },
    [onEvent, playable.seconds],
  );

  const goTo = useCallback(
    (href: string) => startLeaving(() => (framed ? router.replace(href) : router.push(href))),
    [framed, router],
  );

  const seek = useCallback(
    (seconds: number) => {
      const element = video.current;
      if (!element) return;
      const target = Math.max(0, Math.min((element.duration || playable.seconds) - 0.2, seconds));
      // Before anything has loaded there is nowhere to jump to, so onLoaded does it.
      if (element.readyState) element.currentTime = target;
      else startAt.current = target;
      setTime(target);
      setEnded(false);
    },
    [playable.seconds],
  );

  const play = useCallback(() => {
    startPlaying.current = true;
    setStarted(true);
    video.current?.play().catch((error: DOMException) => {
      // The browser wants a press first, so put the big button up.
      if (error.name !== 'NotAllowedError') return;
      setPaused(true);
      setWaiting(false);
    });
  }, []);

  const toggle = useCallback(() => {
    if (paused) {
      play();
      return;
    }
    startPlaying.current = false;
    video.current?.pause();
    setPaused(true);
  }, [paused, play]);

  const toggleFull = useCallback(() => {
    if (document.fullscreenElement) void document.exitFullscreen();
    else if (document.fullscreenEnabled) shell.current?.requestFullscreen().catch(() => setCanFill(false));
    else (video.current as ApplePhoneVideo | null)?.webkitEnterFullscreen?.();
  }, []);

  useEffect(() => {
    const seconds = startFrom();
    if (seconds > 0) {
      startAt.current = seconds;
      setTime(seconds);
      setResumed(seconds);
    }
  }, [startFrom]);

  // A frame on another page only gets what that page allows.
  useEffect(() => {
    setCanFill(document.fullscreenEnabled || 'webkitEnterFullscreen' in HTMLVideoElement.prototype);
    setCanFloat(document.pictureInPictureEnabled === true);
  }, []);

  useEffect(() => {
    if (resumed === null || !started) return;
    const timer = window.setTimeout(() => setResumed(null), NOTICE_MS);
    return () => window.clearTimeout(timer);
  }, [resumed, started]);

  // Offer a way out when nothing has arrived for a while. If it starts after all, the offer goes away.
  useEffect(() => {
    if (!waiting || paused || !stream) return;
    const timer = window.setTimeout(() => setFailed(true), GIVE_UP_MS);
    return () => window.clearTimeout(timer);
  }, [waiting, paused, stream, time]);

  useEffect(() => {
    const onFull = () => setFull(document.fullscreenElement !== null);
    document.addEventListener('fullscreenchange', onFull);
    return () => document.removeEventListener('fullscreenchange', onFull);
  }, []);

  useEffect(() => {
    const element = video.current;
    if (!element) return;
    element.volume = preferences.volume;
    element.muted = preferences.muted;
    element.playbackRate = preferences.rate;
  }, [preferences.volume, preferences.muted, preferences.rate, stream]);

  // Hide the controls once the pointer has rested for a while.
  useEffect(() => {
    if (idle || paused || waiting || menu) return;
    const timer = window.setTimeout(() => setIdle(true), IDLE_MS);
    return () => window.clearTimeout(timer);
  }, [idle, paused, waiting, menu, time]);

  useEffect(() => {
    if (!('mediaSession' in navigator)) return;
    const artwork = frameUrl(card.frame, 500);
    navigator.mediaSession.metadata = new MediaMetadata({
      title: episode ? `${episode.number}. ${episode.title}` : card.title,
      artist: episode ? card.title : (card.director ?? ''),
      artwork: artwork ? [{ src: artwork }] : [],
    });
    const handlers: [MediaSessionAction, MediaSessionActionHandler | null][] = [
      ['seekbackward', () => seek((video.current?.currentTime ?? 0) - 10)],
      ['seekforward', () => seek((video.current?.currentTime ?? 0) + 10)],
      ['nexttrack', next ? () => goTo(next.href) : null],
    ];
    for (const [action, handler] of handlers) navigator.mediaSession.setActionHandler(action, handler);
    return () => {
      navigator.mediaSession.metadata = null;
      for (const [action] of handlers) navigator.mediaSession.setActionHandler(action, null);
    };
  }, [card, episode, next, goTo, seek]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      // Hidden controls cannot take the focus, so they have to be back before it moves.
      if (event.key === 'Tab') setIdle(false);
      if (event.ctrlKey || event.metaKey || event.altKey || event.defaultPrevented) return;
      const target = event.target as HTMLElement;
      if (target.closest('input, select, textarea')) return;
      const element = video.current;
      if (!element) return;
      const now = element.readyState ? element.currentTime : startAt.current;
      const onButton = target.closest('button, a') !== null;
      const key = event.key.toLowerCase();
      const louder = (by: number) => Math.min(1, Math.max(0, Math.round((element.volume + by) * 10) / 10));
      const actions: Record<string, () => void> = {
        k: toggle,
        arrowleft: () => seek(now - 5),
        arrowright: () => seek(now + 5),
        j: () => seek(now - 10),
        l: () => seek(now + 10),
        arrowup: () => prefer({ volume: louder(0.1), muted: false }),
        arrowdown: () => prefer({ volume: louder(-0.1) }),
        m: () => prefer({ muted: !element.muted }),
        f: toggleFull,
        c: () => offered.length && prefer({ captions: captions === 'off' ? (usualCaptions ?? offered[0]) : 'off' }),
      };
      if (!onButton) actions[' '] = toggle;
      if (event.shiftKey && key === 'n' && next) actions.n = () => goTo(next.href);
      if (/^[0-9]$/.test(key)) actions[key] = () => seek((Number(key) / 10) * (element.duration || playable.seconds));
      const action = actions[key];
      if (!action) return;
      event.preventDefault();
      setIdle(false);
      action();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [toggle, seek, toggleFull, next, goTo, captions, usualCaptions, offered, playable.seconds]);

  function changeQuality(label: string) {
    const picked = usable.find((item) => item.label === label);
    const element = video.current;
    if (!picked || !element || picked === stream) return;
    startAt.current = element.currentTime;
    startPlaying.current = !paused;
    setWaiting(true);
    choose(picked);
  }

  function onLoaded() {
    const element = video.current;
    if (!element) return;
    setDuration(element.duration);
    setFailed(false);
    if (startAt.current > 0) element.currentTime = startAt.current;
    element.playbackRate = preferences.rate;
    if (startPlaying.current) play();
  }

  function onArrived() {
    setWaiting(false);
    setFailed(false);
  }

  function onTime() {
    const element = video.current;
    // Changing quality puts the clock back to 0 for a moment.
    if (!element?.readyState) return;
    setTime(element.currentTime);
    // Jumping leaves loaded stretches all over the film. Only the one being watched counts.
    const ranges = element.buffered;
    let loaded = 0;
    for (let at = 0; at < ranges.length; at += 1) {
      if (ranges.start(at) <= element.currentTime) loaded = ranges.end(at);
    }
    setBuffered(loaded);
    tell('timeupdate');
  }

  function onPress(event: PointerEvent) {
    if (event.pointerType !== 'mouse' && started) setIdle(!idle);
    else if (event.button === 0) toggle();
  }

  /** For buttons that disappear once pressed. The focus goes to the one in the controls instead of nowhere. */
  function andLeave(action: () => void) {
    flushSync(action);
    playButton.current?.focus({ preventScroll: true });
  }

  function startOver() {
    startAt.current = 0;
    setResumed(null);
    seek(0);
  }

  function again() {
    startAt.current = time;
    startPlaying.current = true;
    setFailed(false);
    setPaused(false);
    setWaiting(true);
    video.current?.load();
  }

  const language = playable.subtitles.map((track) => ({ value: track.lang, label: track.label }));
  const names = (
    <span>
      <strong>{card.title}</strong>
      {episode ? `${episode.number}. ${episode.title}` : null}
    </span>
  );

  return (
    <main
      ref={shell}
      className={styles.player}
      data-tint={tintOf(card)}
      data-idle={(idle && !paused && !menu) || undefined}
      data-started={started || undefined}
      data-ended={ended || undefined}
      style={colour ? ({ '--tint': colour } as CSSProperties) : undefined}
      onPointerMove={(event) => event.pointerType === 'mouse' && setIdle(false)}
      onFocus={() => setIdle(false)}
    >
      {/* Firefox would stop here with the Tab key, and there is nothing to press. */}
      <video
        ref={video}
        tabIndex={-1}
        className={styles.video}
        src={stream?.url}
        poster={frameUrl(poster, 960)}
        crossOrigin="anonymous"
        playsInline
        preload={started ? 'auto' : 'none'}
        onLoadedMetadata={onLoaded}
        onTimeUpdate={onTime}
        onPlay={() => {
          setPaused(false);
          setEnded(false);
          tell('play');
        }}
        onPause={() => {
          setPaused(true);
          setIdle(false);
          tell('pause');
        }}
        onWaiting={() => setWaiting(true)}
        onSeeking={() => setWaiting(true)}
        onSeeked={() => {
          onArrived();
          tell('seeked');
        }}
        onPlaying={onArrived}
        onCanPlay={onArrived}
        onEnded={() => {
          setEnded(true);
          tell('ended');
        }}
        onError={() => stream && setFailed(true)}
      >
        {playable.subtitles.map((track) => (
          <track key={track.lang} kind="subtitles" src={track.url} srcLang={track.lang} label={track.label} />
        ))}
      </video>

      <div className={styles.surface} onPointerUp={onPress} onDoubleClick={toggleFull} />

      <Waiting on={leaving} />
      {waiting && !paused && !failed && stream !== null ? (
        <div className={styles.waiting} role="status">
          <span className="hidden-label">Loading</span>
        </div>
      ) : null}

      {lines.length ? (
        <div className={styles.subtitles} lang={captions} aria-live="off">
          {lines.map((line, index) => (
            <p key={index} dir="auto">
              <span>{line}</span>
            </p>
          ))}
        </div>
      ) : null}

      <header className={styles.top}>
        <h1 className={styles.name}>
          {framed ? (
            names
          ) : (
            <Link href={titleHref(card)}>
              <PreviousIcon />
              {names}
            </Link>
          )}
        </h1>
        {framed ? (
          <a
            href={titleHref(card)}
            target="_blank"
            rel="noopener"
            className={styles.house}
            aria-label={`${card.title} on ${site.name}, opens in a new tab`}
          >
            {site.name}
          </a>
        ) : null}
      </header>

      {paused && !ended && !failed && stream !== null ? (
        <button type="button" className={styles.big} aria-label="Play" onClick={() => andLeave(toggle)}>
          <PlayIcon />
        </button>
      ) : null}

      {resumed !== null && started && !ended && !failed ? (
        <div className={styles.notice} role="status">
          <span>
            {framed ? 'Starting' : 'Carrying on'} from {clock(resumed)}
          </span>
          <button type="button" onClick={() => andLeave(startOver)}>
            {framed ? 'Play from the beginning' : 'Start over'}
          </button>
        </div>
      ) : null}

      {stream === null || failed ? (
        <div className={styles.trouble} role="alert">
          <h2>{stream === null ? 'This browser cannot play the file' : 'The film stopped loading'}</h2>
          <p>
            {stream === null
              ? 'It is a WebM video. Recent versions of Chrome, Edge, Firefox and Safari can all play those.'
              : 'Check your connection and load it again. It will carry on from the same place.'}
          </p>
          <div>
            {failed ? (
              <button type="button" className={buttons.primary} onClick={() => andLeave(again)}>
                Load it again
              </button>
            ) : null}
            <a
              href={playable.source.url}
              target={framed ? '_blank' : undefined}
              rel="noopener"
              className={buttons.secondary}
            >
              Open it on {playable.source.name}
            </a>
          </div>
        </div>
      ) : null}

      {ended ? (
        <Ending
          card={card}
          next={next}
          goOn={goOn}
          framed={framed}
          more={more}
          onReplay={() =>
            andLeave(() => {
              seek(0);
              play();
            })
          }
        />
      ) : null}

      <div className={styles.controls} hidden={stream === null || !started}>
        <SeekBar time={time} duration={duration} buffered={buffered} frameAt={playable.frameAt} onSeek={seek} />
        <div className={styles.row}>
          <button
            ref={playButton}
            type="button"
            aria-label={paused ? 'Play' : 'Pause'}
            title={paused ? 'Play' : 'Pause'}
            onClick={toggle}
          >
            {paused ? <PlayIcon /> : <PauseIcon />}
          </button>
          <button
            type="button"
            className={styles.jump}
            aria-label="Back 10 seconds"
            title="Back 10 seconds"
            onClick={() => seek(time - 10)}
          >
            <BackIcon />
          </button>
          <button
            type="button"
            className={styles.jump}
            aria-label="Forward 10 seconds"
            title="Forward 10 seconds"
            onClick={() => seek(time + 10)}
          >
            <ForwardIcon />
          </button>
          <div className={styles.sound}>
            <button
              type="button"
              aria-label={preferences.muted ? 'Turn the sound on' : 'Turn the sound off'}
              title={preferences.muted ? 'Turn the sound on' : 'Turn the sound off'}
              onClick={() => prefer({ muted: !preferences.muted })}
            >
              {preferences.muted || preferences.volume === 0 ? <MutedIcon /> : <SoundIcon />}
            </button>
            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={preferences.muted ? 0 : preferences.volume}
              aria-label="Volume"
              onChange={(event) => prefer({ volume: Number(event.target.value), muted: false })}
            />
          </div>
          <p className={styles.time}>
            <span>{clock(time)}</span> / {clock(duration)}
          </p>

          <div className={styles.end}>
            {next ? (
              <Link
                href={next.href}
                replace={framed}
                className={episodes?.length ? styles.skip : undefined}
                aria-label={`Next: ${next.title}`}
                title={`Next: ${next.title}`}
              >
                <SkipIcon />
              </Link>
            ) : null}
            {episodes?.length ? (
              <Menu
                label="Episodes"
                icon={<ListIcon />}
                open={menu === 'episodes'}
                onOpen={(open) => setMenu(open ? 'episodes' : null)}
              >
                <EpisodeList
                  episodes={episodes}
                  current={episode?.number}
                  replace={framed}
                  onPick={() => setMenu(null)}
                />
              </Menu>
            ) : null}
            {language.length ? (
              <Menu
                label="Subtitles"
                icon={<CaptionsIcon />}
                open={menu === 'captions'}
                onOpen={(open) => setMenu(open ? 'captions' : null)}
              >
                <Choices
                  legend="Subtitles"
                  value={captions}
                  options={[{ value: 'off', label: 'Off' }, ...language]}
                  onChoose={(value) => prefer({ captions: value })}
                />
              </Menu>
            ) : null}
            <Menu
              label={usable.length > 1 ? 'Quality and speed' : 'Speed'}
              icon={<SettingsIcon />}
              open={menu === 'settings'}
              onOpen={(open) => setMenu(open ? 'settings' : null)}
            >
              {usable.length > 1 ? (
                <Choices
                  legend="Quality"
                  value={stream?.label ?? ''}
                  options={usable.map((item) => ({ value: item.label, label: item.label }))}
                  onChoose={changeQuality}
                />
              ) : null}
              <Choices
                legend="Speed"
                value={String(preferences.rate)}
                options={SPEEDS.map((speed) => ({
                  value: String(speed),
                  label: speed === 1 ? 'Normal' : `${speed} times`,
                }))}
                onChoose={(value) => prefer({ rate: Number(value) })}
              />
            </Menu>
            {canFloat ? (
              <button
                type="button"
                className={styles.float}
                aria-label="Small floating window"
                title="Small floating window"
                onClick={() => {
                  if (document.pictureInPictureElement) void document.exitPictureInPicture();
                  else video.current?.requestPictureInPicture().catch(() => setCanFloat(false));
                }}
              >
                <FloatIcon />
              </button>
            ) : null}
            {canFill ? (
              <button
                type="button"
                aria-label={full ? 'Leave full screen' : 'Full screen'}
                title={full ? 'Leave full screen' : 'Full screen'}
                onClick={toggleFull}
              >
                {full ? <LeaveFullscreenIcon /> : <FullscreenIcon />}
              </button>
            ) : null}
          </div>
        </div>
      </div>
    </main>
  );
}
