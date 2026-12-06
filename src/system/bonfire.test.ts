import { describe, expect, it } from "vitest";
import { parseRest } from "./bonfire";

const win = { id: "folder:hd", target: { kind: "folder", id: "hd" }, x: 1, y: 30, w: 300, h: 200, z: 1 };

describe("parseRest", () => {
  it("accepts a saved rest", () => {
    const rest = parseRest({ restedAt: "2026-12-06T18:00:00Z", pattern: "blinds", windows: [win] });
    expect(rest?.windows).toHaveLength(1);
  });

  it("drops windows that point at files that don't exist", () => {
    const bad = { ...win, id: "folder:nope", target: { kind: "folder", id: "nope" } };
    const rest = parseRest({ restedAt: "x", pattern: "classic", windows: [win, bad] });
    expect(rest?.windows.map((w) => w.id)).toEqual(["folder:hd"]);
  });

  it("rejects junk", () => {
    expect(parseRest(null)).toBeNull();
    expect(parseRest({ restedAt: 1 })).toBeNull();
    expect(parseRest({ restedAt: "x", pattern: "neon", windows: [] })).toBeNull();
  });
});
