// A small, patient client for the Wikimedia APIs. They rate limit bursts, so
// every call goes through one queue and backs off when asked to.

const AGENT = { 'user-agent': 'film-catalogue-script/0.1 (local development)' };
const GAP_MS = 900;

export const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

let nextSlot = 0;

async function takeTurn() {
  const now = Date.now();
  const wait = Math.max(0, nextSlot - now);
  nextSlot = Math.max(now, nextSlot) + GAP_MS;
  if (wait) await sleep(wait);
}

export async function getJson(url, { tries = 6, allowMissing = false } = {}) {
  for (let attempt = 1; attempt <= tries; attempt++) {
    await takeTurn();
    let response;
    try {
      response = await fetch(url, { headers: AGENT });
    } catch (error) {
      if (attempt === tries) throw error;
      await sleep(3000 * attempt);
      continue;
    }
    if (response.status === 404 && allowMissing) return null;
    if (response.ok) {
      const body = await response.json();
      if (!body.error) return body;
      if (attempt === tries) throw new Error(`${body.error.code} from ${url}`);
    }
    const asked = Number(response.headers.get('retry-after')) * 1000 || 0;
    await sleep(Math.max(asked, 4000 * attempt));
  }
  throw new Error(`No answer after ${tries} tries: ${url}`);
}

export function wiki(host, params) {
  const url = new URL(`https://${host}/w/api.php`);
  url.search = new URLSearchParams({ format: 'json', formatversion: '2', ...params });
  return getJson(url);
}

export function chunk(list, size) {
  const out = [];
  for (let i = 0; i < list.length; i += size) out.push(list.slice(i, i + size));
  return out;
}

/** Wikidata records by id, fifty at a time. */
export async function entities(ids, props = 'labels|claims|sitelinks') {
  const found = {};
  for (const group of chunk([...new Set(ids)], 50)) {
    const body = await wiki('www.wikidata.org', {
      action: 'wbgetentities',
      ids: group.join('|'),
      props,
      languages: 'en|mul',
      sitefilter: 'enwiki',
    });
    Object.assign(found, body.entities);
  }
  return found;
}

/** Video details from Commons: size, length, licence, renditions, subtitles. */
export async function videos(names) {
  const found = new Map();
  for (const group of chunk([...new Set(names)], 20)) {
    const body = await wiki('commons.wikimedia.org', {
      action: 'query',
      prop: 'videoinfo',
      titles: group.map((name) => `File:${name}`).join('|'),
      viprop: 'url|size|mime|derivatives|timedtext|extmetadata',
      viextmetadatafilter: 'LicenseShortName|LicenseUrl|Artist|Attribution',
    });
    const asked = new Map((body.query.normalized ?? []).map((n) => [n.to, n.from]));
    for (const page of body.query.pages) {
      const info = page.videoinfo?.[0];
      if (!info) continue;
      const name = page.title.slice('File:'.length);
      found.set(name, { name, ...info });
      const original = asked.get(page.title);
      if (original) found.set(original.slice('File:'.length), { name, ...info });
    }
  }
  return found;
}

/** Still image details from Commons. */
export async function images(names) {
  const found = new Map();
  for (const group of chunk([...new Set(names)], 50)) {
    const body = await wiki('commons.wikimedia.org', {
      action: 'query',
      prop: 'imageinfo',
      titles: group.map((name) => `File:${name}`).join('|'),
      iiprop: 'url|size|mime|extmetadata',
      iiextmetadatafilter: 'LicenseShortName',
    });
    const asked = new Map((body.query.normalized ?? []).map((n) => [n.to, n.from]));
    for (const page of body.query.pages) {
      const info = page.imageinfo?.[0];
      if (!info) continue;
      const name = page.title.slice('File:'.length);
      found.set(name, info);
      const original = asked.get(page.title);
      if (original) found.set(original.slice('File:'.length), info);
    }
  }
  return found;
}
