import { describe, expect, it } from "vitest";
import { GLYPH_ADVANCE, handPaths, handWidth } from "./hand";

describe("handPaths", () => {
  it("shifts each glyph right by its position", () => {
    const [one, a] = handPaths("1A");
    expect(one).toBe("M3 3.5 L5.5 1 L5.5 13");
    expect(a.startsWith(`M${(1 + GLYPH_ADVANCE).toFixed(1)} 13`)).toBe(true);
  });

  it("skips characters it has no glyph for", () => {
    expect(handPaths("1?")).toHaveLength(1);
    expect(handWidth("12")).toBeCloseTo(GLYPH_ADVANCE + 10);
  });
});
