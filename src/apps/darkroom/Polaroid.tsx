import { useEffect, useRef, useState } from "react";
import { prefersReducedMotion } from "../../ui/open";
import { handPaths } from "./hand";
import { HandNumber } from "./HandNumber";
import { develop, NEUTRAL, presets, type PolaroidSettings } from "./instant";

export const SIDE = 600;

const sliders: { key: keyof PolaroidSettings; label: string; min: number; max: number; step: number }[] = [
  { key: "grain", label: "Grain", min: 0, max: 1, step: 0.01 },
  { key: "grainSize", label: "Grain size", min: 1, max: 3, step: 1 },
  { key: "fade", label: "Fade", min: 0, max: 1, step: 0.01 },
  { key: "warmth", label: "Warmth", min: -1, max: 1, step: 0.01 },
  { key: "vignette", label: "Vignette", min: 0, max: 1, step: 0.01 },
  { key: "exposure", label: "Exposure", min: -1, max: 1, step: 0.05 },
];

/** A shot printed as instant film. `raw` is the clean square copy taken at the shutter. */
export function Polaroid({ raw, seed, label }: { raw: string; seed: number; label: string }) {
  const [settings, setSettings] = useState<PolaroidSettings>(presets[0].settings);
  const [base, setBase] = useState<ImageData | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Decode the shot once. Every slider change starts again from these pixels.
  useEffect(() => {
    let alive = true;
    loadImage(raw).then((img) => {
      const c = document.createElement("canvas");
      c.width = c.height = SIDE;
      const ctx = c.getContext("2d");
      if (!ctx || !alive) return;
      ctx.drawImage(img, 0, 0, SIDE, SIDE);
      setBase(ctx.getImageData(0, 0, SIDE, SIDE));
    });
    return () => {
      alive = false;
    };
  }, [raw]);

  useEffect(() => {
    const ctx = canvasRef.current?.getContext("2d");
    if (!base || !ctx) return;
    const out = new ImageData(new Uint8ClampedArray(base.data), SIDE, SIDE);
    develop(out, settings, seed);
    ctx.putImageData(out, 0, 0);
  }, [base, settings, seed]);

  const preset = presets.find((p) => sameSettings(p.settings, settings))?.id ?? "custom";

  function save() {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const link = document.createElement("a");
    link.download = `kavanaghos-polaroid-${label}.png`;
    link.href = printFrame(canvas, label).toDataURL("image/png");
    link.click();
  }

  return (
    <div className="polaroid">
      <figure className="polaroid__print">
        {/* The key restarts the develop animation whenever a new shot comes up. */}
        <canvas
          key={raw}
          ref={canvasRef}
          width={SIDE}
          height={SIDE}
          className={`polaroid__image${prefersReducedMotion() ? "" : " is-developing"}`}
          aria-label={`Polaroid of frame ${label}`}
        />
        <figcaption className="polaroid__caption">
          <HandNumber text={label} scale={1.2} />
        </figcaption>
      </figure>

      <form className="polaroid__controls" onSubmit={(e) => e.preventDefault()}>
        <fieldset className="polaroid__presets">
          <legend className="polaroid__legend">
            Film<span lang="ja">フィルム</span>
          </legend>
          {presets.map((p) => (
            <label key={p.id} className="mac-radio">
              <input type="radio" name="polaroid-film" checked={preset === p.id} onChange={() => setSettings(p.settings)} />
              <span>{p.label}</span>
            </label>
          ))}
        </fieldset>

        {sliders.map((s) => (
          <label key={s.key} className="polaroid__slider">
            <span>{s.label}</span>
            <input
              type="range"
              className="mac-slider"
              min={s.min}
              max={s.max}
              step={s.step}
              value={settings[s.key]}
              onChange={(e) => setSettings({ ...settings, [s.key]: Number(e.target.value) })}
            />
          </label>
        ))}

        <div className="polaroid__actions">
          <button type="button" className="mac-button" onClick={() => setSettings(NEUTRAL)}>
            Reset
          </button>
          <button type="button" className="mac-button mac-button--default" onClick={save} disabled={!base}>
            Save Polaroid
          </button>
        </div>
      </form>
    </div>
  );
}

/** Proportions of a 600-type print: 79 mm image in an 88 by 107 mm frame. */
function printFrame(image: HTMLCanvasElement, label: string) {
  const mm = SIDE / 79;
  const side = Math.round(4.5 * mm);
  const top = Math.round(6 * mm);
  const bottom = Math.round(22 * mm);
  const sheet = document.createElement("canvas");
  sheet.width = SIDE + side * 2;
  sheet.height = SIDE + top + bottom;
  const ctx = sheet.getContext("2d");
  if (!ctx) return image;
  ctx.fillStyle = "#f6f4ee";
  ctx.fillRect(0, 0, sheet.width, sheet.height);
  ctx.drawImage(image, side, top);
  // The frame number in red grease pencil on the bottom border.
  ctx.save();
  ctx.translate(side + 6, top + SIDE + bottom * 0.32);
  ctx.scale(3, 3);
  ctx.strokeStyle = "#e42b39";
  ctx.lineWidth = 1.4;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  handPaths(label).forEach((d) => ctx.stroke(new Path2D(d)));
  ctx.restore();
  ctx.fillStyle = "#6b6a66";
  ctx.font = '500 13px "Hanken Grotesk", Helvetica, Arial, sans-serif';
  ctx.textAlign = "right";
  ctx.fillText(
    "KAVANAGHOS  ·  " + new Date().toLocaleDateString("en-GB").toUpperCase(),
    sheet.width - side - 6,
    top + SIDE + bottom * 0.55,
  );
  return sheet;
}

function sameSettings(a: PolaroidSettings, b: PolaroidSettings) {
  return (Object.keys(a) as (keyof PolaroidSettings)[]).every((k) => a[k] === b[k]);
}

export function loadImage(src: string) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}
