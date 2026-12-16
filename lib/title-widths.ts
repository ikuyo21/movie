import type { CSSProperties } from 'react';

/** Widths in em of Archivo's letters as titles are set: weight 800 and 118% wide. */
const letters: [RegExp, number][] = [
  [/[ '’.,:!ijlI]/, 0.35],
  [/[frt-]/, 0.47],
  [/[mwMW]/, 1.12],
  [/[A-Z&]/, 0.93],
];
const otherLetter = 0.74;

const widthOf = (text: string) =>
  [...text].reduce((sum, letter) => sum + (letters.find(([set]) => set.test(letter))?.[1] ?? otherLetter), 0);

/** For the CSS that sizes a title to its column: its width on one line, and that of its widest word. */
export function titleWidths(text: string) {
  const words = text.replaceAll('-', '- ').split(' ');
  const widest = Math.max(...words.map(widthOf));
  return { '--line': widthOf(text).toFixed(2), '--word': widest.toFixed(2) } as CSSProperties;
}
