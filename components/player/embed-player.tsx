'use client';

import { useCallback, useRef } from 'react';
import { canStartAt, messageSource, type EmbedMessage, type EmbedOptions, type PlayerEvent } from '@/lib/embed';
import { Player, type PlayerProps } from './player';

const TELL_EVERY_MS = 1000;

type Props = Omit<PlayerProps, 'startFrom' | 'onEvent' | 'framed' | 'wait' | 'goOn'> & {
  options: Pick<EmbedOptions, 'start' | 'autoplay' | 'next'>;
};

/** The player on someone else's page: it keeps no history, and tells that page where the film is instead. */
export function EmbedPlayer({ options, ...props }: Props) {
  const { card, episode, playable } = props;
  const toldAt = useRef(0);

  const startFrom = useCallback(
    () => (canStartAt(options.start, playable.seconds) ? options.start : 0),
    [options.start, playable.seconds],
  );

  const onEvent = useCallback(
    (event: PlayerEvent, seconds: number, duration: number) => {
      if (window.parent === window) return;
      if (event === 'timeupdate' && Date.now() - toldAt.current < TELL_EVERY_MS) return;
      toldAt.current = Date.now();
      const message: EmbedMessage = {
        source: messageSource,
        event,
        type: card.type,
        id: card.id,
        season: episode?.season,
        episode: episode?.number,
        currentTime: Math.round(seconds * 10) / 10,
        duration: Math.round(duration * 10) / 10,
      };
      window.parent.postMessage(message, '*');
    },
    [card.type, card.id, episode],
  );

  return (
    <Player {...props} framed wait={!options.autoplay} goOn={options.next} startFrom={startFrom} onEvent={onEvent} />
  );
}
