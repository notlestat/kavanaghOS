import { describe, expect, it } from "vitest";
import { applyFilter, atkinson } from "./filters";

function image(w: number, h: number, fill: (x: number, y: number) => number) {
  const data = new Uint8ClampedArray(w * h * 4);
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4;
      data[i] = data[i + 1] = data[i + 2] = fill(x, y);
      data[i + 3] = 255;
    }
  return { width: w, height: h, data, colorSpace: "srgb" } as ImageData;
}

describe("atkinson", () => {
  it("leaves only black and white pixels", () => {
    const img = image(32, 32, (x) => x * 8);
    atkinson(img);
    const values = new Set<number>();
    for (let i = 0; i < img.data.length; i += 4) values.add(img.data[i]);
    expect([...values].sort((a, b) => a - b)).toEqual([0, 255]);
  });

  it("turns mid grey into roughly half white", () => {
    const img = image(64, 64, () => 128);
    atkinson(img);
    let white = 0;
    for (let i = 0; i < img.data.length; i += 4) if (img.data[i] === 255) white++;
    expect(white / (64 * 64)).toBeGreaterThan(0.35);
    expect(white / (64 * 64)).toBeLessThan(0.75);
  });
});

describe("provoke", () => {
  it("makes the image grey", () => {
    const img = image(4, 4, () => 100);
    img.data[0] = 255; // a red pixel
    applyFilter(img, "provoke", () => 0.5);
    expect(img.data[0]).toBe(img.data[1]);
    expect(img.data[1]).toBe(img.data[2]);
  });

  it("closes dark greys up to solid black", () => {
    const img = image(2, 2, () => 70);
    applyFilter(img, "provoke", () => 0.5);
    expect(img.data[0]).toBe(10);
  });
});
