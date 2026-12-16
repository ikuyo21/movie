const inQuotes = (text: string) =>
  text.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;');

export interface Iframe {
  title: string;
  width: number;
  /** Width over height, rounded. */
  shape: number;
  /** As wide as the column it is put in. Otherwise the width above, or less on a small screen. */
  fills: boolean;
  autoplay: boolean;
}

export function iframeCode({ title, width, shape, fills, autoplay }: Iframe, own: { src: string } | { id: string }) {
  const room = fills ? 'width: 100%' : `width: ${width}px; max-width: 100%`;
  const attributes = [
    'src' in own ? `src="${own.src}"` : `id="${own.id}"`,
    `title="${inQuotes(title)}"`,
    `width="${width}"`,
    `height="${Math.round(width / shape)}"`,
    `style="border: 0; ${room}; height: auto; aspect-ratio: ${shape}"`,
    autoplay ? 'allow="autoplay"' : '',
    'allowfullscreen',
    'src' in own ? 'loading="lazy"' : '',
  ];
  return ['<iframe', ...attributes.filter(Boolean).map((line) => `  ${line}`), '></iframe>'].join('\n');
}

interface Remembered {
  iframe: Iframe;
  /** The film's id, which doubles as the name it is remembered under. */
  id: string;
  /** Address of the film or series, without options or episode. */
  address: string;
  /** The options that were chosen, as they go in the address. */
  options: string;
  /** Where a series starts the first time. */
  first?: { season: number; episode: number };
}

/** A complete example: the player, and a script that starts it where the visitor stopped. */
export function rememberCode({ iframe, id, address, options, first }: Remembered) {
  const query = options && `${options}&`;
  const script = first
    ? [
        `const last = JSON.parse(localStorage.getItem('${id}')) ?? { season: ${first.season}, episode: ${first.episode}, currentTime: 0 };`,
        `film.src = \`${address}/\${last.season}/\${last.episode}?${query}start=\${last.currentTime}\`;`,
      ]
    : [`film.src = \`${address}?${query}start=\${localStorage.getItem('${id}') ?? 0}\`;`];
  return `${iframeCode(iframe, { id: 'film' })}
<script>
  const film = document.getElementById('film');
${script.map((line) => `  ${line}`).join('\n')}

  addEventListener('message', ({ source, data }) => {
    if (source !== film.contentWindow) return;
    localStorage.setItem('${id}', ${first ? 'JSON.stringify(data)' : 'data.currentTime'});
  });
</script>`;
}
