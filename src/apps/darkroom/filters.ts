export type Filter = "bit" | "provoke" | "flash";

export const filters: { id: Filter; label: string; hint: string }[] = [
  { id: "bit", label: "1-bit", hint: "Atkinson dithering, the MacPaint algorithm" },
  { id: "provoke", label: "Provoke", hint: "Crushed blacks, blown highlights, heavy grain, after Daido Moriyama" },
  { id: "flash", label: "Flash", hint: "Hard on-camera flash, washed-out colour" },
];

type Rand = () => number;

/** Mutates `img` in place. `rand` is injectable so tests are deterministic. */
export function applyFilter(img: ImageData, filter: Filter, rand: Rand = Math.random) {
  if (filter === "bit") atkinson(img);
  else if (filter === "flash") flash(img, rand);
  else provoke(img, rand);
}

const luma = (d: Uint8ClampedArray, i: number) => 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];

/**
 * Atkinson dithering. Each pixel snaps to black or white and passes 1/8 of its
 * error to six neighbours. Only 6/8 of the error is passed on, which keeps
 * highlights and shadows clean.
 */
export function atkinson(img: ImageData) {
  const { width: w, height: h, data } = img;
  const lum = new Float32Array(w * h);
  for (let p = 0; p < lum.length; p++) lum[p] = luma(data, p * 4);

  const spread = [
    [1, 0],
    [2, 0],
    [-1, 1],
    [0, 1],
    [1, 1],
    [0, 2],
  ];
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const p = y * w + x;
      const value = lum[p] < 128 ? 0 : 255;
      const error = (lum[p] - value) / 8;
      lum[p] = value;
      for (const [dx, dy] of spread) {
        const nx = x + dx;
        const ny = y + dy;
        if (nx >= 0 && nx < w && ny < h) lum[ny * w + nx] += error;
      }
    }
  }
  for (let p = 0; p < lum.length; p++) {
    const i = p * 4;
    data[i] = data[i + 1] = data[i + 2] = lum[p];
    data[i + 3] = 255;
  }
}

/** Blown-out centre, falloff to the corners, colour pulled towards grey, fine grain. */
function flash(img: ImageData, rand: Rand) {
  const { width: w, height: h, data } = img;
  const cx = w / 2;
  const cy = h / 2.3;
  const maxDist = Math.hypot(cx, cy);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4;
      const falloff = 1.45 - 0.75 * (Math.hypot(x - cx, y - cy) / maxDist) ** 1.6;
      const l = luma(data, i);
      const noise = (rand() - 0.5) * 22;
      for (let c = 0; c < 3; c++) {
        const washed = data[i + c] * 0.55 + l * 0.45;
        data[i + c] = (washed - 128) * 1.25 * falloff + 128 * falloff + 12 + noise;
      }
    }
  }
}

/**
 * Are-bure-boke: rough, grainy, out of focus. Black and white pushed hard, so
 * shadows close up to solid black and highlights burn out, then heavy grain.
 */
function provoke(img: ImageData, rand: Rand) {
  const { data } = img;
  for (let i = 0; i < data.length; i += 4) {
    let l = (luma(data, i) - 118) * 1.9 + 128 + (rand() - 0.5) * 70;
    if (l < 46) l = 10;
    else if (l > 226) l = 250;
    data[i] = data[i + 1] = data[i + 2] = l;
  }
}
