import { notFound } from 'next/navigation';

export { metadata } from '../not-found';

/** Sends every unknown address to the not-found page inside the site's own frame. */
export default function Missing() {
  notFound();
}
