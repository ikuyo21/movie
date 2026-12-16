import buttons from '@/components/button.module.css';
import player from '@/components/player/player.module.css';
import { site } from '@/lib/site';

/** Shown inside a frame on someone else's page, so it leaves out the site's own header and links. */
export default function EmbedNotFound() {
  return (
    <main className={player.player}>
      <div className={player.trouble}>
        <h1>This film is missing</h1>
        <p>The address may have a typo in it, or the film may have left the catalogue.</p>
        <div>
          <a href="/" target="_blank" rel="noopener" className={buttons.primary}>
            Open {site.name}
          </a>
        </div>
      </div>
    </main>
  );
}
