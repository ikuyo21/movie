'use client';

import { useSyncExternalStore } from 'react';

/** A value kept in this browser's storage and shared by every component and tab that uses it. */
export function browserStore<Value>(nameOf: () => string, empty: Value, clean: (raw: Partial<Value>) => Value) {
  let current: Value | null = null;
  const listeners = new Set<() => void>();

  function get(): Value {
    if (current === null) {
      try {
        const raw = window.localStorage.getItem(nameOf());
        current = raw ? clean(JSON.parse(raw) as Partial<Value>) : empty;
      } catch {
        current = empty;
      }
    }
    return current;
  }

  function tell() {
    for (const listener of listeners) listener();
  }

  function keep(next: Value, store: () => void) {
    current = next;
    try {
      store();
    } catch {
      // Storage can be full or blocked. The value still lasts until the page closes.
    }
    tell();
  }

  const set = (next: Value) => keep(next, () => window.localStorage.setItem(nameOf(), JSON.stringify(next)));
  const clear = () => keep(empty, () => window.localStorage.removeItem(nameOf()));

  function onStorage(event: StorageEvent) {
    if (event.key !== nameOf() && event.key !== null) return;
    current = null;
    tell();
  }

  function subscribe(listener: () => void) {
    if (!listeners.size) window.addEventListener('storage', onStorage);
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
      if (!listeners.size) window.removeEventListener('storage', onStorage);
    };
  }

  return { get, set, clear, use: () => useSyncExternalStore(subscribe, get, () => empty) };
}

const never = () => () => {};

/** False while the server's version is on screen, so empty states do not flash. */
export function useReady() {
  return useSyncExternalStore(
    never,
    () => true,
    () => false,
  );
}

/** Where the site is running, like https://example.com. Empty in the server's version. */
export function useOrigin() {
  return useSyncExternalStore(
    never,
    () => window.location.origin,
    () => '',
  );
}
