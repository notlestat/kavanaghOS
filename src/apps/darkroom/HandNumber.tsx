import { GLYPH_H, handPaths, handWidth } from "./hand";

/** A frame number in red grease pencil. */
export function HandNumber({ text, scale = 0.85 }: { text: string; scale?: number }) {
  const w = handWidth(text);
  return (
    <svg
      className="hand"
      viewBox={`-1 -1 ${w + 2} ${GLYPH_H + 2}`}
      width={(w + 2) * scale}
      height={(GLYPH_H + 2) * scale}
      aria-hidden="true"
    >
      {handPaths(text).map((d) => (
        <path key={d} d={d} />
      ))}
    </svg>
  );
}
