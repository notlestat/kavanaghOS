// Frame numbers written by hand in grease pencil, the way contact sheets get
// marked up. Each glyph is a stroke path in a 10×14 box, so the same strings
// draw in the DOM (SVG) and on the saved sheet (Path2D).

const glyphs: Record<string, string> = {
  "0": "M5 1 C1 1 1 13 5 13 C9 13 9 1 5 1",
  "1": "M3 3.5 L5.5 1 L5.5 13",
  "2": "M1.5 4 C1.5 0.5 8.5 0.5 8.5 4 C8.5 7 1 10 1 13 L9 13",
  "3": "M1.5 2 C4 0 8.5 1 8 4 C7.6 6.4 4 6.6 4 6.6 C8 6.6 9.5 9 8.4 11.4 C7 14 2.5 13.5 1 11.5",
  "4": "M7 13 L7 1 L1 9.5 L9.5 9.5",
  "5": "M8.5 1 L2.5 1 L2 6.5 C5 5 8.8 6.3 8.6 9.6 C8.4 13 3.5 14 1.2 11.6",
  "6": "M7.8 1.6 C3 0 1 6 1.4 9.6 C1.8 13.6 8.6 13.6 8.6 9.6 C8.6 6 3 6 1.6 8.6",
  "7": "M1 1.5 L9 1 L4 13",
  "8": "M5 6.8 C1 6 1 1 5 1 C9 1 9 6 5 6.8 C0.8 7.6 0.8 13 5 13 C9.2 13 9.2 7.6 5 6.8",
  "9": "M8.4 5 C7.6 0 1.2 0.6 1.4 4.4 C1.6 8 7.2 7.6 8.4 5 C8.6 9 7.6 13 2.4 12.8",
  A: "M1 13 L5 1 L9 13 M2.6 8.6 L7.6 8.4",
};

export const GLYPH_W = 10;
export const GLYPH_H = 14;
/** Glyphs overlap a little, like quick handwriting. */
export const GLYPH_ADVANCE = 8.5;

/** Stroke paths for a string, each already shifted to its x position. */
export function handPaths(text: string): string[] {
  return [...text].flatMap((ch, i) => {
    const d = glyphs[ch];
    if (!d) return [];
    const dx = i * GLYPH_ADVANCE;
    if (dx === 0) return [d];
    return [d.replace(/(-?\d+(?:\.\d+)?) (-?\d+(?:\.\d+)?)/g, (_, x, y) => `${(+x + dx).toFixed(1)} ${y}`)];
  });
}

export function handWidth(text: string) {
  return (text.length - 1) * GLYPH_ADVANCE + GLYPH_W;
}

/** A loose grease-pencil loop around a frame, in a 100×100 box (stretched to fit). */
export const CIRCLE_PATH =
  "M14 30 C24 6 76 2 92 22 C104 38 98 76 74 92 C50 104 12 96 6 70 C2 52 8 38 22 26 C30 20 40 17 48 16";
