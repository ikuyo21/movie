import 'server-only';
import { cache } from 'react';
import type { Catalogue } from '../types';
import { open } from './open';
import { tmdb } from './tmdb';

/** With a TMDB key in .env.local the site shows TMDB. Without one it shows the open films. */
export const catalogue: Catalogue = process.env.TMDB_TOKEN || process.env.TMDB_API_KEY ? tmdb : open;

/** Asked for twice per page, by the metadata and by the page itself. */
export const getTitle = cache(catalogue.title);
