// Once part of a film is cached, browsers ask for the rest with If-Range. Wikimedia answers that with
// the whole film from the start, so skipping ahead hangs. Asking without the cache avoids it.
const FILMS = 'https://upload.wikimedia.org/';
const TRIES = 4;

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (event) => event.waitUntil(self.clients.claim()));

self.addEventListener('fetch', (event) => {
  const { request } = event;
  const range = request.headers.get('range');
  if (request.destination !== 'video' || !range || !request.url.startsWith(FILMS)) return;
  event.respondWith(partOf(request, range).catch(() => fetch(request)));
});

async function partOf(request, range) {
  for (let attempt = 1; ; attempt++) {
    const response = await fetch(request.url, {
      headers: { range },
      cache: 'no-store',
      credentials: 'omit',
      signal: request.signal,
    });
    // 429 means too many requests at once. They ask for a second's pause.
    if (response.status !== 429 || attempt === TRIES) return response;
    await new Promise((done) => setTimeout(done, attempt * 1000));
  }
}
