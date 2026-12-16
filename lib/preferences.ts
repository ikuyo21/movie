'use client';

import { browserStore } from './browser-store';

export interface Preferences {
  volume: number;
  muted: boolean;
  rate: number;
  /** A language code, 'off', or undefined when nobody has chosen yet. */
  captions?: string;
  /** Height in lines, or undefined to pick one that suits the screen. */
  quality?: number;
  episodeView: 'list' | 'grid';
}

const usual: Preferences = { volume: 1, muted: false, rate: 1, episodeView: 'list' };

const store = browserStore<Preferences>(
  () => 'film-preferences:v1',
  usual,
  (raw) => ({ ...usual, ...raw }),
);

export const usePreferences = store.use;
export const readPreferences = store.get;
export const forgetPreferences = store.clear;

/** True until somebody changes a setting. */
export const isUsual = (preferences: Preferences) => preferences === usual;

export function prefer(change: Partial<Preferences>) {
  store.set({ ...store.get(), ...change });
}
