/** --seat in app/globals.css, the lightest surface the player puts coloured text on. */
const PANEL = '#1b1918';
/** A little over the required 4.5, because the same colour is also read on a coloured room. */
const READABLE = 5;

const channels = (hex: string) => [1, 3, 5].map((at) => parseInt(hex.slice(at, at + 2), 16));

function luminance(hex: string) {
  const [r = 0, g = 0, b = 0] = channels(hex).map((value) => {
    const share = value / 255;
    return share <= 0.03928 ? share / 12.92 : ((share + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(a: string, b: string) {
  const [light = 0, dark = 0] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (light + 0.05) / (dark + 0.05);
}

function lighter(hex: string, share: number) {
  const mixed = channels(hex).map((value) => Math.round(value + (255 - value) * share));
  return `#${mixed.map((value) => value.toString(16).padStart(2, '0')).join('')}`;
}

/** The colour as given, or a lighter one when it would be hard to see on the player's dark panels. */
export function readableTint(hex: string) {
  for (let share = 0; share < 1; share += 0.04) {
    const tint = lighter(hex, share);
    if (contrast(tint, PANEL) >= READABLE) return tint;
  }
  return '#ffffff';
}
