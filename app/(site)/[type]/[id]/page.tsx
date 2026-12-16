import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Picture } from '@/components/picture';
import { PlayButton } from '@/components/play-button';
import { PlayIcon } from '@/components/icons';
import { SaveButton } from '@/components/save-button';
import { Strip } from '@/components/strip';
import { Billing } from '@/components/title/billing';
import { Cast } from '@/components/title/cast';
import { CopyFacts } from '@/components/title/copy-facts';
import { Episodes } from '@/components/title/episodes';
import { WhereToWatch } from '@/components/title/where-to-watch';
import { toCard } from '@/lib/card';
import { catalogue, getTitle } from '@/lib/catalogue';
import { count, listOf, longDate, runtime, sentence, tagNames, typeNames, watchHref } from '@/lib/format';
import { frameUrl } from '@/lib/frames';
import { genres, tintOf } from '@/lib/genres';
import { titleWidths } from '@/lib/title-widths';
import { isMediaType, type Title } from '@/lib/types';
import styles from './page.module.css';

export const revalidate = 86_400;

interface Props {
  params: Promise<{ type: string; id: string }>;
}

async function load(params: Props['params']) {
  const { type, id } = await params;
  return isMediaType(type) ? getTitle(type, id) : null;
}

export async function generateStaticParams() {
  return catalogue.known();
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const title = await load(params);
  if (!title) return { title: 'Page not found' };
  const image = frameUrl(title.frame, 960);
  return {
    title: title.year ? `${title.title} (${title.year})` : title.title,
    description: title.blurb,
    openGraph: { title: title.title, description: title.blurb, images: image ? [image] : undefined },
  };
}

const soundNames = { silent: 'Silent', 'part-sound': 'Silent, with some talking scenes', sound: undefined };
const colourNames: Record<string, string> = {
  'black and white': 'Black and white',
  tinted: 'Black and white, tinted',
  colour: 'Colour',
};

function detailsOf(title: Title) {
  return [
    ['Released', longDate(title.releaseDate)],
    ['Original title', title.originalTitle],
    [title.countries.length > 1 ? 'Countries' : 'Country', title.countries.join(', ')],
    [title.languages.length > 1 ? 'Languages' : 'Language', title.languages.join(', ')],
    ['Sound', title.sound && soundNames[title.sound]],
    ['Picture', title.colour && colourNames[title.colour]],
    ['Certificate', title.certificate],
    [
      'Rating',
      title.rating &&
        `${title.rating.value.toFixed(1)} out of 10 from ${count(title.rating.votes, 'vote')} on ${title.rating.source}`,
    ],
    ['Recognition', title.distinction],
  ].filter((row): row is [string, string] => Boolean(row[1]));
}

export default async function TitlePage({ params }: Props) {
  const title = await load(params);
  if (!title) notFound();

  const card = toCard(title);
  const season = title.seasonList[0];
  const facts = [
    title.genres.length ? sentence(listOf(title.genres.map((slug) => genres[slug].name))) : typeNames[title.type].one,
    title.year,
    title.seasons && title.seasons > 1 ? count(title.seasons, 'season') : undefined,
    title.episodes ? count(title.episodes, 'episode') : runtime(title.minutes),
  ].filter(Boolean);
  const start = season && title.plays === 'film' ? watchHref(card, season.number, 1) : watchHref(card);

  const poster = title.frame.ratio < 1;
  const picture = (
    <Picture
      frame={title.frame}
      sizes={poster ? '(min-width: 960px) 384px, 320px' : '(min-width: 960px) 56vw, 100vw'}
      tint="always"
      load="first"
      className={styles.picture}
    />
  );

  return (
    <article className={styles.room} data-tint={tintOf(title)} data-room>
      <header className={styles.head}>
        <h1 style={titleWidths(title.title)}>{title.title}</h1>
      </header>

      <div className={styles.main} data-poster={poster || undefined}>
        {title.plays ? (
          <Link href={start} className={styles.frame} aria-label={`Play ${title.title}`}>
            {picture}
            <span className={styles.badge}>
              <PlayIcon width={28} height={28} />
            </span>
          </Link>
        ) : (
          <div className={styles.frame}>{picture}</div>
        )}

        <div className={styles.about}>
          <p className={styles.facts}>{facts.join(', ')}</p>
          {title.tag ? <p className={styles.tag}>{tagNames[title.tag]}</p> : null}
          <p className={styles.blurb}>{title.blurb}</p>
          <div className={styles.actions}>
            <PlayButton
              card={card}
              series={season ? { season: season.number, episodes: season.episodeCount } : undefined}
            />
            <SaveButton card={card} />
          </div>
          <dl className={styles.details}>
            {detailsOf(title).map(([name, text]) => (
              <div key={name}>
                <dt>{name}</dt>
                <dd>{text}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>

      <Billing title={title} />

      <div className={styles.sections}>
        {title.seasonList.length ? <Episodes card={card} seasons={title.seasonList} /> : null}
        {title.providers ? <WhereToWatch {...title.providers} /> : null}
        <Cast people={title.cast} />
        <Strip title="More like this" cards={title.more} />
        <CopyFacts title={title} />
      </div>
    </article>
  );
}
