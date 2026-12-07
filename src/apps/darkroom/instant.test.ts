import { describe, expect, it } from "vitest";
import { develop, NEUTRAL, presets } from "./instant";

function image(w: number, h: number, value: number) {
  const data = new Uint8ClampedArray(w * h * 4);
  for (let i = 0; i < data.length; i += 4) {
    data[i] = data[i + 1] = data[i + 2] = value;
    data[i + 3] = 255;
  }
  return { width: w, height: h, data, colorSpace: "srgb" } as ImageData;
}

const at = (img: ImageData, x: number, y: number) => {
  const i = (y * img.width + x) * 4;
  return [img.data[i], img.data[i + 1], img.data[i + 2]];
};

describe("develop", () => {
  it("leaves the photo alone with neutral settings", () => {
    const img = image(8, 8, 120);
    develop(img, NEUTRAL, 1);
    expect(at(img, 3, 3)).toEqual([120, 120, 120]);
    expect(at(img, 0, 0)).toEqual([120, 120, 120]);
  });

  it("lifts the blacks when faded", () => {
    const img = image(8, 8, 0);
    develop(img, { ...NEUTRAL, fade: 1 }, 1);
    expect(Math.min(...at(img, 4, 4))).toBeGreaterThan(50);
  });

  it("pushes grey towards red when warm and towards blue when cool", () => {
    const warm = image(4, 4, 128);
    develop(warm, { ...NEUTRAL, warmth: 1 }, 1);
    const [r1, , b1] = at(warm, 2, 2);
    expect(r1).toBeGreaterThan(b1);

    const cool = image(4, 4, 128);
    develop(cool, { ...NEUTRAL, warmth: -1 }, 1);
    const [r2, , b2] = at(cool, 2, 2);
    expect(b2).toBeGreaterThan(r2);
  });

  it("darkens the corners more than the centre", () => {
    const img = image(33, 33, 200);
    develop(img, { ...NEUTRAL, vignette: 1 }, 1);
    expect(at(img, 0, 0)[0]).toBeLessThan(at(img, 16, 16)[0] - 40);
  });

  it("keeps the same grain for the same seed, so sliders don't make it crawl", () => {
    const a = image(16, 16, 128);
    const b = image(16, 16, 128);
    const c = image(16, 16, 128);
    develop(a, { ...NEUTRAL, grain: 1 }, 7);
    develop(b, { ...NEUTRAL, grain: 1 }, 7);
    develop(c, { ...NEUTRAL, grain: 1 }, 8);
    expect(a.data).toEqual(b.data);
    expect(a.data).not.toEqual(c.data);
  });

  it("makes coarser grain in blocks when grain size goes up", () => {
    const img = image(8, 8, 128);
    develop(img, { ...NEUTRAL, grain: 1, grainSize: 2 }, 3);
    // Pixels in the same 2 by 2 block share one grain value.
    expect(at(img, 0, 0)).toEqual(at(img, 1, 1));
  });

  it("has presets that all differ from neutral", () => {
    for (const p of presets) expect(p.settings).not.toEqual(NEUTRAL);
  });
});
