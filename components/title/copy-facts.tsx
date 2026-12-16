import Link from 'next/link';
import { SectionHead } from '@/components/section-head';
import head from '@/components/section-head.module.css';
import { clock, count, listOf } from '@/lib/format';
import type { Playable, Title } from '@/lib/types';
import styles from './copy-facts.module.css';

/** Where the file comes from and what its licence asks for. */
export function CopyFacts({ title }: { title: Title }) {
  const parts = title.seasonList.flatMap((season) => season.episodes ?? []);
  const copies = title.playable ? [title.playable] : parts.flatMap((part) => part.playable ?? []);
  const [first] = copies;
  if (!first && !title.links.length) return null;

  return (
    <section aria-labelledby="copy">
      <SectionHead id="copy" title={first ? 'About this copy' : 'Read more'}>
        {first ? (
          <Link href={`/embed?film=${title.type}/${title.id}`} className={head.link}>
            {title.playable ? 'Embed this film' : 'Embed this series'}
          </Link>
        ) : null}
      </SectionHead>
      <div className={styles.facts}>
        {first && title.playable ? (
          <dl>
            <div>
              <dt>File</dt>
              <dd>
                <a href={first.source.url}>{first.source.name}</a>
              </dd>
            </div>
            <div>
              <dt>Licence</dt>
              <dd>
                <Licence copy={first} />
              </dd>
            </div>
            {first.credit ? (
              <div>
                <dt>Credit</dt>
                <dd>{first.credit}</dd>
              </div>
            ) : null}
            <div>
              <dt>Length</dt>
              <dd>{clock(first.seconds)}</dd>
            </div>
            <div>
              <dt>Best picture</dt>
              <dd>{first.streams[0]?.label}</dd>
            </div>
            <div>
              <dt>Subtitles</dt>
              <dd>{subtitlesOf(first)}</dd>
            </div>
          </dl>
        ) : null}

        {first && !title.playable ? (
          <ul className={styles.files}>
            {parts.map((part) =>
              part.playable ? (
                <li key={part.number}>
                  <a href={part.playable.source.url}>{part.title}</a>
                  <span>
                    <Licence copy={part.playable} />
                  </span>
                  {part.playable.credit ? <p>{part.playable.credit}</p> : null}
                </li>
              ) : null,
            )}
          </ul>
        ) : null}

        {title.links.length ? (
          <p className={styles.links}>
            {title.links.map((link) => (
              <a key={link.url} href={link.url}>
                {link.label}
              </a>
            ))}
          </p>
        ) : null}
      </div>
    </section>
  );
}

function Licence({ copy }: { copy: Playable }) {
  const { name, url } = copy.licence;
  const plain = name.startsWith('Public domain') ? 'Public domain' : name;
  return url ? <a href={url}>{plain}</a> : plain;
}

function subtitlesOf(copy: Playable) {
  const { subtitles } = copy;
  if (!subtitles.length) return 'None';
  if (subtitles.length <= 6) return listOf(subtitles.map((track) => track.label));
  return count(subtitles.length, 'language');
}
