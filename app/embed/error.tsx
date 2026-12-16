'use client';

import buttons from '@/components/button.module.css';
import player from '@/components/player/player.module.css';
import { site } from '@/lib/site';

export default function EmbedError({ retry }: { error: unknown; retry: () => void }) {
  return (
    <main className={player.player}>
      <title>{`The player did not load | ${site.name}`}</title>
      <div className={player.trouble}>
        <h1>The player did not load</h1>
        <p>The catalogue did not answer. Give it a minute, then load the player again.</p>
        <div>
          <button type="button" className={buttons.primary} onClick={() => retry()}>
            Load it again
          </button>
        </div>
      </div>
    </main>
  );
}
