import { Continue } from '@/components/home/continue';
import { GenreIndex } from '@/components/home/genre-index';
import { Opening } from '@/components/home/opening';
import { Ranking } from '@/components/home/ranking';
import { Switcher } from '@/components/home/switcher';
import { Strip } from '@/components/strip';
import { catalogue } from '@/lib/catalogue';
import { site, wordsFor } from '@/lib/site';
import styles from './page.module.css';

export const revalidate = 3600;

export default async function HomePage() {
  const { features, ranking, shelves, switcher, genres } = await catalogue.home();
  const [first, second, ...rest] = shelves;

  return (
    <>
      <h1 className="hidden-label">
        {site.name}: {wordsFor[catalogue.id].tagline}
      </h1>
      <Opening features={features} />
      <div className={styles.sections}>
        <Continue />
        <Ranking {...ranking} />
        {first ? <Strip {...first} /> : null}
        <GenreIndex samples={genres} />
        {second ? <Strip {...second} /> : null}
        {switcher ? <Switcher {...switcher} /> : null}
        {rest.map((shelf) => (
          <Strip key={shelf.id} {...shelf} />
        ))}
      </div>
    </>
  );
}
