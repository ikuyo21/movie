import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { EmbedMaker } from '@/components/embed/embed-maker';
import { Rows } from '@/components/embed/rows';
import { catalogue } from '@/lib/catalogue';
import { embeddable } from '@/lib/embeddable';
import styles from './page.module.css';

export const metadata: Metadata =
  catalogue.id === 'open'
    ? {
        title: 'Embed a film',
        description: 'Put a film from the catalogue on your own page, with its subtitles. Choose one and copy the code.',
      }
    : { title: 'Page not found' };

const addresses = [
  ['/embed/movie/nosferatu-1922', 'A film.'],
  ['/embed/tv/judex-1916/1/4', 'Season 1, episode 4 of a series. Without the numbers it is the first episode.'],
];

const options = [
  ['start=750', 'Seconds into the film to begin from.'],
  [
    'color=94b4ec',
    'The colour of the buttons, menus and progress, as six hex digits. The player lightens a dark one until it can be seen.',
  ],
  [
    'autoplay=true',
    'Starts without a press, with sound. The iframe needs allow="autoplay" for it. If the browser still refuses, the play button stays up. The player never starts silently instead.',
  ],
  ['episodes=true', 'For a series: puts the list of episodes and a button for the next one in the controls.'],
  ['next=true', 'For a series: the next episode starts eight seconds after the end, unless the viewer stays.'],
];

interface Props {
  searchParams: Promise<{ film?: string | string[] }>;
}

export default async function EmbedAFilmPage({ searchParams }: Props) {
  const films = await embeddable();
  const { film } = await searchParams;
  const first = films.find(({ type, id }) => `${type}/${id}` === film) ?? films[0];
  if (!first) notFound();

  return (
    <EmbedMaker key={`${first.type}/${first.id}`} films={films} first={first}>
      <div className={styles.reference}>
        <section>
          <h2>Addresses</h2>
          <p>The address of a film’s page on this site, with /embed in front.</p>
          <Rows rows={addresses} />
          <h2>Credit</h2>
          <p>
            Films under a Creative Commons licence ask for their makers to be named. The link in the corner of the
            player opens the film’s page, which names them and the licence.
          </p>
        </section>
        <section>
          <h2>Options</h2>
          <p>They go after a question mark, with an &amp; between them.</p>
          <Rows rows={options} />
        </section>
      </div>
    </EmbedMaker>
  );
}
