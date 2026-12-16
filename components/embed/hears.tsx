import { useId } from 'react';
import type { EmbedMessage } from '@/lib/embed';
import { CodeBox } from './code-box';
import styles from './embed-maker.module.css';
import { Rows } from './rows';

const fields = [
  ['event', 'play, pause, seeked, timeupdate or ended.'],
  ['currentTime, duration', 'In seconds.'],
  ['type, id', 'The film, as in its address.'],
  ['season, episode', 'For a series. They change when the viewer goes to another episode.'],
  ['source', 'Always lamphouse, to tell these messages from others.'],
];

interface Props {
  example: string;
  series: boolean;
  heard: EmbedMessage | null;
}

/** What the player tells the page around it, with an example to copy and the real messages of the preview. */
export function Hears({ example, series, heard }: Props) {
  const id = useId();
  return (
    <section aria-labelledby={id} className={styles.hears}>
      <div>
        <h2 id={id}>What your page hears</h2>
        <p>
          The player keeps no history on other people’s pages. It posts a message to your page instead: when someone
          plays, pauses, jumps or reaches the end, and once a second while the film runs.
        </p>
        <p>
          This example remembers where someone stopped{series ? ', and in which episode,' : ''} and starts there the
          next time:
        </p>
        <CodeBox code={example} copies={[{ label: 'Copy the example', text: example }]} />
      </div>
      <div>
        <h3>In a message</h3>
        <Rows rows={fields} />
        <h3>The last message from the player above</h3>
        {heard ? (
          <pre className={styles.heard}>{JSON.stringify(heard, null, 2)}</pre>
        ) : (
          <p className={styles.silent}>Nothing yet. Press play up there and the messages show up here.</p>
        )}
      </div>
    </section>
  );
}
