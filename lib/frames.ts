import type { Frame } from './types';

/** A cropped file is laid out wider than its box, so it needs a wider picture. */
function widen(sizes: string, share: number) {
  return sizes.replace(/([\d.]+)(px|vw|rem)(?=,|$)/g, (_, size: string, unit: string) => {
    return `${(Number(size) / share).toFixed(1)}${unit}`;
  });
}

/** Attributes for an <img>, so the browser picks the width it needs. */
export function frameImage(frame: Frame, sizes: string) {
  const list = [...frame.sources].sort((a, b) => a.width - b.width);
  const usual = list.find((source) => source.width >= 500) ?? list.at(-1);
  return {
    src: usual?.url,
    srcSet: list.map((source) => `${source.url} ${source.width}w`).join(', '),
    sizes: frame.crop ? widen(sizes, frame.crop.w) : sizes,
    width: 900,
    height: Math.round(900 / frame.ratio),
  };
}

/** One address, for places that cannot choose between widths. */
export function frameUrl(frame: Frame, width: number) {
  const list = [...frame.sources].sort((a, b) => a.width - b.width);
  return (list.find((source) => source.width >= width) ?? list.at(-1))?.url;
}
