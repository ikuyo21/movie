// Turns the hand-picked lists in catalogue/ into data/catalogue.json.
// Facts come from Wikidata, files and licences from Commons, readership from Wikipedia.

import { writeFile } from 'node:fs/promises';
import { collections, features, films, names } from '../catalogue/selection.mjs';
import { series } from '../catalogue/series.mjs';
import { entities, getJson, images, videos } from './wikimedia.mjs';

const REGISTRY = 'Q823422'; // National Film Registry
const WORDLESS = 'Q22282939'; // "no linguistic content"
const CAST_LIMIT = 12;
const READERSHIP_DAYS = 30;
const LARGEST_ORIGINAL = 5_000_000; // bits per second

/** Countries that no longer exist, or that Wikidata gives no code for. */
const countryNames = {
  Q41304: ['DE', 'Germany'],
  Q43287: ['DE', 'Germany'],
  Q188712: ['JP', 'Japan'],
  Q34266: ['RU', 'Russia'],
  Q15180: ['SU', 'Soviet Union'],
  Q13426199: ['CN', 'China'],
  Q148: ['CN', 'China'],
  Q30: ['US', 'United States'],
  Q55: ['NL', 'Netherlands'],
  Q29999: ['NL', 'Netherlands'],
};

const problems = [];

function note(id, text) {
  problems.push(`${id}: ${text}`);
}

function claims(entity, property) {
  const all = (entity?.claims?.[property] ?? []).filter(
    (claim) => claim.rank !== 'deprecated' && claim.mainsnak.snaktype === 'value',
  );
  const preferred = all.filter((claim) => claim.rank === 'preferred');
  return preferred.length ? preferred : all;
}

const value = (claim) => claim.mainsnak.datavalue.value;
const itemIds = (entity, property) => claims(entity, property).map((claim) => value(claim).id);
const label = (entity) => entity?.labels?.en?.value ?? entity?.labels?.mul?.value;
const qualifier = (claim, property) => claim.qualifiers?.[property]?.[0]?.datavalue?.value;

function plainText(html = '') {
  return html.replace(/<[^>]+>/g, ' ').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
}

/** The earliest date on record, as precise as Wikidata has it. */
function firstDate(entity) {
  const dates = claims(entity, 'P577')
    .map(value)
    .filter((date) => date.precision >= 9)
    .sort((a, b) => a.time.localeCompare(b.time));
  const earliest = dates[0];
  if (!earliest) return undefined;
  const year = earliest.time.slice(1, 5);
  const exact = dates.find((date) => date.precision === 11 && date.time.slice(1, 5) === year);
  return exact ? exact.time.slice(1, 11) : year;
}

function filmFile(info, entry) {
  const path = info.url.split('?')[0].split('/commons/')[1];
  const renditions = (info.derivatives ?? [])
    .filter((item) => item.transcodekey && /(webm|mov)$/.test(item.transcodekey))
    .map((item) => ({ key: item.transcodekey, height: item.height, type: item.type }));
  const tallest = Math.max(0, ...renditions.filter((item) => item.key.endsWith('webm')).map((item) => item.height));
  const bitrate = (info.size * 8) / info.duration;
  if (info.mime === 'video/webm' && info.height > tallest * 1.15 && bitrate < LARGEST_ORIGINAL) {
    renditions.push({ key: 'original', height: info.height, type: 'video/webm' });
  }
  const licence = info.extmetadata?.LicenseShortName?.value ?? 'Unknown';
  const author = plainText(info.extmetadata?.Artist?.value).split(';')[0].trim();
  return {
    path,
    width: info.width,
    height: info.height,
    seconds: Math.round(info.duration),
    still: entry.still,
    crop: entry.crop,
    tint: entry.tint,
    renditions: renditions.sort((a, b) => b.height - a.height),
    subtitles: (info.timedtext ?? []).map((track) => ({
      lang: track.srclang,
      label: track.label.replace(/\p{Cf}/gu, '').replace(/\s*\([\w-]+\)\s*$/, ''),
    })),
    licence,
    licenceUrl: info.extmetadata?.LicenseUrl?.value,
    credit: /public domain|cc0/i.test(licence) ? undefined : author,
  };
}

async function readership(article, from, to) {
  const name = encodeURIComponent(article.replaceAll(' ', '_'));
  const url = `https://wikimedia.org/api/rest_v1/metrics/pageviews/per-article/en.wikipedia/all-access/user/${name}/daily/${from}/${to}`;
  const body = await getJson(url, { allowMissing: true });
  return body?.items?.reduce((total, day) => total + day.views, 0);
}

const isoDay = (date) => date.toISOString().slice(0, 10);
const compact = (date) => isoDay(date).replaceAll('-', '');
const daysAgo = (days) => new Date(Date.now() - days * 86_400_000);

const listed = [
  ...films.map((film) => ({ type: 'movie', ...film })),
  ...series.map((show) => ({ type: 'tv', ...show })),
];
const ids = new Set(listed.map((entry) => entry.id));
if (ids.size !== listed.length) throw new Error('Two entries share an id.');
for (const id of [...features, ...Object.values(collections).flat()]) {
  if (!ids.has(id)) throw new Error(`${id} is picked for the home page but is not in the list.`);
}

console.log(`${listed.length} titles. Reading Commons.`);
const files = await videos(listed.flatMap((entry) => entry.episodes?.map((episode) => episode.file) ?? [entry.file]));

console.log('Reading Wikidata.');
const records = await entities(listed.map((entry) => entry.wikidata));
const linked = new Set();
for (const record of Object.values(records)) {
  for (const property of ['P57', 'P58', 'P495', 'P364']) {
    for (const id of itemIds(record, property)) linked.add(id);
  }
  for (const claim of claims(record, 'P161').slice(0, CAST_LIMIT)) {
    linked.add(value(claim).id);
    const role = qualifier(claim, 'P453');
    if (role) linked.add(role.id);
  }
}
const related = await entities([...linked]);

console.log('Reading portraits.');
const personIds = new Set(
  Object.values(records).flatMap((record) => [
    ...itemIds(record, 'P57'),
    ...itemIds(record, 'P58'),
    ...claims(record, 'P161')
      .slice(0, CAST_LIMIT)
      .map((claim) => value(claim).id),
  ]),
);
const portraitOf = new Map();
for (const id of personIds) {
  const picture = claims(related[id], 'P18')[0];
  if (picture) portraitOf.set(id, value(picture));
}
const pictures = await images([...portraitOf.values()]);

const people = {};
for (const id of personIds) {
  const name = names[id] ?? label(related[id]);
  if (!name) {
    note(id, 'person without an English name, left out');
    continue;
  }
  const picture = pictures.get(portraitOf.get(id));
  const free = picture && /^(public domain|cc0)/i.test(picture.extmetadata?.LicenseShortName?.value ?? '');
  const usable = free && /jpeg|png/.test(picture.mime) && picture.width >= 330;
  people[id] = { name, portrait: usable ? picture.url.split('?')[0].split('/commons/')[1] : undefined };
}

const countries = {};

function countryCodes(record, entryId) {
  const codes = new Set();
  for (const id of itemIds(record, 'P495')) {
    const code = countryNames[id]?.[0] ?? claims(related[id], 'P297').map(value)[0];
    const name = countryNames[id]?.[1] ?? label(related[id]);
    if (!code || !name) {
      note(entryId, `country ${id} has no code`);
      continue;
    }
    countries[code] = name;
    codes.add(code);
  }
  return [...codes];
}

function languagesOf(entry, record) {
  if (entry.languages) return entry.languages;
  if (entry.sound === 'silent') return [];
  return itemIds(record, 'P364')
    .map((id) => (id === WORDLESS ? 'No dialogue' : label(related[id])))
    .filter(Boolean);
}

console.log('Reading Wikipedia readership.');
const from = daysAgo(READERSHIP_DAYS);
const to = daysAgo(1);

const titles = [];
for (const entry of listed) {
  const record = records[entry.wikidata];
  if (!record) note(entry.id, 'no Wikidata record');
  const article = record?.sitelinks?.enwiki?.title;
  const date = firstDate(record);
  const idYear = Number(entry.id.match(/-(\d{4})$/)?.[1]) || undefined;
  const year = entry.year ?? (Number(date?.slice(0, 4)) || idYear);
  if (!year) note(entry.id, 'no year');
  if (idYear && year !== idYear) note(entry.id, `Wikidata says ${date}`);

  const build = (item) => {
    const info = files.get(item.file);
    if (!info) throw new Error(`${entry.id}: ${item.file} is not on Commons.`);
    if (item.still >= info.duration) note(entry.id, 'the still is past the end of the film');
    return filmFile(info, item);
  };

  const original = claims(record, 'P1476').map(value)[0];
  const known = (list) => list.filter((id) => people[id]);
  titles.push({
    id: entry.id,
    type: entry.type,
    title: entry.title,
    originalTitle: original && original.language !== 'en' && original.text !== entry.title ? original.text : undefined,
    year,
    date: date ?? String(year),
    genres: entry.genres,
    tint: entry.tint,
    sound: entry.sound,
    colour: entry.colour,
    synopsis: entry.synopsis,
    countries: countryCodes(record, entry.id),
    languages: languagesOf(entry, record),
    directors: known(itemIds(record, 'P57')).slice(0, entry.directors),
    writers: known(itemIds(record, 'P58')),
    cast: claims(record, 'P161')
      .slice(0, CAST_LIMIT)
      .filter((claim) => people[value(claim).id])
      .map((claim) => ({
        id: value(claim).id,
        role: qualifier(claim, 'P4633') ?? label(related[qualifier(claim, 'P453')?.id]),
      })),
    registry: [...itemIds(record, 'P361'), ...itemIds(record, 'P179')].includes(REGISTRY) || undefined,
    reads: article ? await readership(article, compact(from), compact(to)) : undefined,
    wikidata: entry.wikidata,
    wikipedia: article,
    imdb: claims(record, 'P345').map(value)[0],
    cover: entry.cover,
    film: entry.file ? build(entry) : undefined,
    episodes: entry.episodes?.map((episode) => ({
      title: episode.title,
      originalTitle: episode.originalTitle,
      year: episode.year,
      film: build(episode),
    })),
  });
}

const catalogue = {
  builtOn: isoDay(new Date()),
  readership: { from: isoDay(from), to: isoDay(to) },
  features,
  collections,
  countries,
  people,
  titles,
};
await writeFile(new URL('../data/catalogue.json', import.meta.url), `${JSON.stringify(catalogue, null, 1)}\n`);

console.log(`Wrote ${titles.length} titles and ${Object.keys(people).length} people.`);
if (problems.length) console.log(`\nWorth a look:\n${problems.join('\n')}`);
