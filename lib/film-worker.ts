const PATIENCE_MS = 1500;

let ready: Promise<void> | undefined;

async function start() {
  const workers = navigator.serviceWorker as ServiceWorkerContainer | undefined;
  if (!workers) return;
  const registered = workers.register('/film-worker.js').catch(() => undefined);
  if (workers.controller) return;
  await registered;
  await Promise.race([
    new Promise((done) => workers.addEventListener('controllerchange', done, { once: true })),
    new Promise((done) => setTimeout(done, PATIENCE_MS)),
  ]);
}

/** Resolves when public/film-worker.js has taken over the video requests, or if this browser will not let it. */
export function filmWorker() {
  // In a sandboxed frame, only looking at navigator.serviceWorker throws.
  ready ??= start().catch(() => undefined);
  return ready;
}
