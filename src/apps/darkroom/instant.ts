/** How a shot is developed. Every value is 0 to 1 except where noted. */
export interface PolaroidSettings {
  /** -1 (cool, cyan) to 1 (warm, amber). */
  warmth: number;
  /** Lifts the blacks and softens contrast, like old instant film. */
  fade: number;
  vignette: number;
  grain: number;
  /** Size of one grain in pixels: 1, 2 or 3. */
  grainSize: number;
  /** -1 to 1, in stops. */
  exposure: number;
}

export const NEUTRAL: PolaroidSettings = { warmth: 0, fade: 0, vignette: 0, grain: 0, grainSize: 1, exposure: 0 };

export const presets: { id: string; label: string; settings: PolaroidSettings }[] = [
  { id: "600", label: "600", settings: { warmth: 0.15, fade: 0.25, vignette: 0.35, grain: 0.35, grainSize: 1, exposure: 0 } },
  { id: "sx70", label: "SX-70", settings: { warmth: 0.45, fade: 0.35, vignette: 0.45, grain: 0.25, grainSize: 2, exposure: 0.1 } },
  { id: "expired", label: "Expired", settings: { warmth: -0.35, fade: 0.65, vignette: 0.6, grain: 0.6, grainSize: 2, exposure: 0.2 } },
];

/**
 * Seeded random numbers (mulberry32). The same seed gives the same sequence,
 * so a photo keeps one grain pattern while the other sliders move.
 */
export function seeded(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Mutates `img` in place. */
export function develop(img: ImageData, s: PolaroidSettings, seed: number) {
  const { width: w, height: h, data } = img;
  const gain = 2 ** s.exposure;
  const black = s.fade * 70;
  const range = (255 - s.fade * 22 - black) / 255;
  const cx = (w - 1) / 2;
  const cy = (h - 1) / 2;
  const maxDist = Math.hypot(cx, cy) || 1;

  // One grain value per block, so a bigger grain size makes coarser clumps.
  const size = Math.max(1, Math.round(s.grainSize));
  const gw = Math.ceil(w / size);
  const grain = new Float32Array(gw * Math.ceil(h / size));
  if (s.grain > 0) {
    const rand = seeded(seed);
    for (let g = 0; g < grain.length; g++) grain[g] = (rand() - 0.5) * s.grain * 70;
  }

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4;
      let r = data[i] * gain;
      let g = data[i + 1] * gain;
      let b = data[i + 2] * gain;

      r += s.warmth * 20;
      g += s.warmth * 4;
      b -= s.warmth * 20;

      // Faded instant film drifts teal in the shadows and cream in the highlights.
      const l = Math.min(1, (0.299 * r + 0.587 * g + 0.114 * b) / 255);
      const shadow = (1 - l) ** 2 * s.fade;
      const light = l ** 2 * s.fade;
      r += -10 * shadow + 6 * light;
      g += 3 * shadow + 4 * light;
      b += 8 * shadow - 6 * light;

      r = black + r * range;
      g = black + g * range;
      b = black + b * range;

      if (s.vignette > 0) {
        const d = Math.hypot(x - cx, y - cy) / maxDist;
        const v = 1 - s.vignette * 0.6 * d ** 2.2;
        r *= v;
        g *= v;
        b *= v;
      }

      const n = grain[Math.floor(y / size) * gw + Math.floor(x / size)];
      data[i] = r + n;
      data[i + 1] = g + n;
      data[i + 2] = b + n;
    }
  }
}
