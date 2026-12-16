import type { TintName } from '../genres';
import type { Frame, Playable, Preview, Stream } from '../types';

const FILES = 'https://upload.wikimedia.org/wikipedia/commons';
const THUMBS = 'https://thumb.wikimedia.org/wikipedia/commons/thumb';
const COMMONS = 'https://commons.wikimedia.org';

/** The thumbnail widths the server accepts. It answers any other with an error. */
const WIDTHS = [250, 330, 500, 960, 1280];

interface Rendition {
  /** Such as "480p.vp9.webm", or "original" for the file as it was uploaded. */
  key: string;
  height: number;
  type: string;
}

/** One video file, as scripts/build-catalogue.mjs writes it. */
export interface StoredFilm {
  path: string;
  width: number;
  height: number;
  seconds: number;
  still: number;
  crop?: [x: number, y: number, w: number, h: number];
  tint?: TintName;
  renditions: Rendition[];
  subtitles: { lang: string; label: string }[];
  licence: string;
  licenceUrl?: string;
  credit?: string;
}

const nameOf = (path: string) => path.slice(path.lastIndexOf('/') + 1);

function stillUrl(path: string, width: number, second: number | string) {
  return `${THUMBS}/${path}/${width}px-seek%3D${second}-${nameOf(path)}.jpg`;
}

function streamUrl(path: string, key: string) {
  return key === 'original' ? `${FILES}/${path}` : `${FILES}/transcoded/${path}/${nameOf(path)}.${key}`;
}

/** `mono` is true for black and white prints that nobody tinted. */
export function frameOf(film: StoredFilm, mono: boolean): Frame {
  const [x, y, w, h] = film.crop ?? [0, 0, 1, 1];
  const fits = WIDTHS.filter((width) => width <= film.width);
  return {
    sources: fits.map((width) => ({ width, url: stillUrl(film.path, width, film.still) })),
    ratio: Number(((film.width * w) / (film.height * h)).toFixed(4)),
    mono,
    crop: film.crop && { x, y, w, h },
  };
}

export function previewOf(film: StoredFilm, height = 240): Preview | undefined {
  const clips = film.renditions.filter((item) => item.type.startsWith('video/webm'));
  const clip = clips.find((item) => item.height <= height) ?? clips.at(-1);
  return clip && { url: streamUrl(film.path, clip.key), type: clip.type, at: film.still };
}

/** Named after its class: "480p.vp9.webm" is 480p even where a wide picture leaves 358 lines. */
function streamOf(film: StoredFilm, item: Rendition): Stream {
  const height = item.key === 'original' ? item.height : parseInt(item.key, 10);
  return { label: `${height}p`, height, type: item.type, url: streamUrl(film.path, item.key) };
}

export function playableOf(film: StoredFilm): Playable {
  const page = `File:${nameOf(film.path)}`;
  return {
    streams: film.renditions.map((item) => streamOf(film, item)),
    subtitles: film.subtitles.map((track) => ({
      ...track,
      url: `${COMMONS}/w/api.php?action=timedtext&title=${page}&lang=${track.lang}&trackformat=vtt&origin=*`,
    })),
    seconds: film.seconds,
    ratio: film.width / film.height,
    stillAt: film.still,
    frameAt: stillUrl(film.path, 250, '{second}'),
    source: { name: 'Wikimedia Commons', url: `${COMMONS}/wiki/${page}` },
    licence: { name: film.licence, url: film.licenceUrl },
    credit: film.credit,
  };
}

export function portraitUrl(path: string) {
  return `${FILES}/thumb/${path}/250px-${nameOf(path)}`;
}
