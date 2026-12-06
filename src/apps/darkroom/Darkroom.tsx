import { useEffect, useRef, useState } from "react";
import { prefersReducedMotion } from "../../ui/open";
import { applyFilter, filters, type Filter } from "./filters";
import { CIRCLE_PATH, GLYPH_H, handPaths, handWidth } from "./hand";

const W = 320;
const H = 240;
const MAX_FRAMES = 12;

type CameraState =
  | { status: "idle" }
  | { status: "starting" }
  | { status: "live" }
  | { status: "error"; message: string };

// Everything stays in the browser. Frames are never uploaded.
export function Darkroom() {
  const [camera, setCamera] = useState<CameraState>({ status: "idle" });
  const [filter, setFilter] = useState<Filter>("bit");
  const [frames, setFrames] = useState<string[]>([]);
  /** Frames circled in grease pencil, by index. */
  const [picks, setPicks] = useState<Set<number>>(() => new Set());
  const [flashOn, setFlashOn] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const filterRef = useRef(filter);
  filterRef.current = filter;

  // Stop the camera when the window closes.
  useEffect(() => () => streamRef.current?.getTracks().forEach((t) => t.stop()), []);

  useEffect(() => {
    if (camera.status !== "live") return;
    const video = videoRef.current;
    const ctx = canvasRef.current?.getContext("2d", { willReadFrequently: true });
    if (!video || !ctx) return;
    let raf = 0;
    const draw = () => {
      if (video.readyState >= 2) {
        // Crop the video to 4:3 and mirror it, like a photo booth.
        const scale = Math.max(W / video.videoWidth, H / video.videoHeight);
        const sw = W / scale;
        const sh = H / scale;
        ctx.save();
        ctx.translate(W, 0);
        ctx.scale(-1, 1);
        ctx.drawImage(video, (video.videoWidth - sw) / 2, (video.videoHeight - sh) / 2, sw, sh, 0, 0, W, H);
        ctx.restore();
        const img = ctx.getImageData(0, 0, W, H);
        applyFilter(img, filterRef.current);
        ctx.putImageData(img, 0, 0);
      }
      raf = requestAnimationFrame(draw);
    };
    draw();
    return () => cancelAnimationFrame(raf);
  }, [camera.status]);

  async function start() {
    if (!navigator.mediaDevices?.getUserMedia) {
      setCamera({ status: "error", message: "This browser has no camera access." });
      return;
    }
    setCamera({ status: "starting" });
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { width: 640, height: 480 } });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
      setCamera({ status: "live" });
    } catch (err) {
      const name = err instanceof DOMException ? err.name : "";
      setCamera({
        status: "error",
        message:
          name === "NotAllowedError"
            ? "Camera access was refused. Allow it in the browser's site settings, then try again."
            : name === "NotFoundError"
              ? "No camera found."
              : "The camera didn't start.",
      });
    }
  }

  function shoot() {
    const canvas = canvasRef.current;
    if (!canvas) return;
    setFrames((f) => {
      const next = [...f, canvas.toDataURL("image/png")];
      // When the roll is full the oldest frame drops off, so every circle moves back one.
      if (next.length > MAX_FRAMES) setPicks((p) => new Set([...p].map((i) => i - 1).filter((i) => i >= 0)));
      return next.slice(-MAX_FRAMES);
    });
    if (!prefersReducedMotion()) {
      setFlashOn(true);
      setTimeout(() => setFlashOn(false), 120);
    }
  }

  function togglePick(i: number) {
    setPicks((p) => {
      const next = new Set(p);
      if (next.has(i)) next.delete(i);
      else next.add(i);
      return next;
    });
  }

  // The saved sheet matches the screen: paper, black frames, red grease pencil.
  async function saveSheet() {
    const cols = 4;
    const tw = W / 2;
    const th = H / 2;
    const pad = 20;
    const label = 22;
    const rows = Math.ceil(frames.length / cols);
    const sheet = document.createElement("canvas");
    sheet.width = cols * (tw + pad) + pad;
    sheet.height = rows * (th + label + pad) + pad + 18;
    const ctx = sheet.getContext("2d");
    if (!ctx) return;
    ctx.fillStyle = "#f1efea";
    ctx.fillRect(0, 0, sheet.width, sheet.height);
    ctx.fillStyle = "#6b6a66";
    ctx.font = '500 9px "Hanken Grotesk", Helvetica, Arial, sans-serif';
    ctx.fillText("KAVANAGHOS  ·  DARKROOM  ·  " + new Date().toLocaleDateString("en-GB").toUpperCase(), pad, pad);
    ctx.strokeStyle = "#e42b39";
    ctx.lineWidth = 1.6;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    const images = await Promise.all(frames.map(loadImage));
    images.forEach((img, i) => {
      const x = pad + (i % cols) * (tw + pad);
      const y = pad + 18 + Math.floor(i / cols) * (th + label + pad);
      ctx.drawImage(img, x, y, tw, th);
      ctx.save();
      ctx.translate(x, y + th + 5);
      handPaths(`${i + 1}A`).forEach((d) => ctx.stroke(new Path2D(d)));
      ctx.restore();
      if (picks.has(i)) {
        ctx.save();
        ctx.translate(x - 10, y - 10);
        ctx.scale((tw + 20) / 100, (th + 20) / 100);
        ctx.lineWidth = 2.2 / ((tw + 20) / 100);
        ctx.stroke(new Path2D(CIRCLE_PATH));
        ctx.restore();
      }
    });
    const link = document.createElement("a");
    link.download = "kavanaghos-contact-sheet.png";
    link.href = sheet.toDataURL("image/png");
    link.click();
  }

  const live = camera.status === "live";

  return (
    <div className="darkroom">
      <div className="darkroom__viewfinder">
        <video ref={videoRef} className="visually-hidden" playsInline muted />
        <canvas
          ref={canvasRef}
          width={W}
          height={H}
          className={`darkroom__canvas${live ? "" : " is-hidden"}`}
          aria-label="Camera preview"
        />
        {!live && (
          <div className="darkroom__idle">
            {camera.status === "error" ? (
              <p role="alert">{camera.message}</p>
            ) : (
              <p>The camera only starts when you ask. Nothing leaves this browser.</p>
            )}
            <button
              type="button"
              className="mac-button mac-button--default"
              onClick={start}
              disabled={camera.status === "starting"}
            >
              {camera.status === "starting" ? "Starting…" : "Start Camera"}
            </button>
          </div>
        )}
        {flashOn && <div className="darkroom__flash" aria-hidden="true" />}
      </div>

      <div className="darkroom__controls">
        <fieldset className="darkroom__filters">
          <legend className="visually-hidden">Filter</legend>
          {filters.map((f) => (
            <label key={f.id} className="mac-radio" title={f.hint}>
              <input
                type="radio"
                name="darkroom-filter"
                value={f.id}
                checked={filter === f.id}
                onChange={() => setFilter(f.id)}
              />
              <span>{f.label}</span>
            </label>
          ))}
        </fieldset>
        <button type="button" className="mac-button" onClick={shoot} disabled={!live}>
          Shoot
        </button>
        <button type="button" className="mac-button" onClick={saveSheet} disabled={frames.length === 0}>
          Save Sheet
        </button>
      </div>

      <ol className="darkroom__sheet" aria-label="Contact sheet">
        {frames.length === 0 && (
          <li className="darkroom__empty">Contact sheet. Frames you shoot land here; click one to circle it.</li>
        )}
        {frames.map((src, i) => {
          const picked = picks.has(i);
          return (
            <li key={src.slice(-32) + i}>
              <button
                type="button"
                className="darkroom__frame"
                aria-pressed={picked}
                aria-label={`Frame ${i + 1}A${picked ? ", circled" : ""}`}
                title={picked ? "Remove the circle" : "Circle this frame"}
                onClick={() => togglePick(i)}
              >
                <img src={src} alt="" />
                <HandNumber text={`${i + 1}A`} />
                {picked && (
                  <svg className="darkroom__circle" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
                    <path d={CIRCLE_PATH} />
                  </svg>
                )}
              </button>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

/** A frame number in red grease pencil. */
function HandNumber({ text }: { text: string }) {
  const w = handWidth(text);
  return (
    <svg className="hand" viewBox={`-1 -1 ${w + 2} ${GLYPH_H + 2}`} width={(w + 2) * 0.85} height={(GLYPH_H + 2) * 0.85} aria-hidden="true">
      {handPaths(text).map((d) => (
        <path key={d} d={d} />
      ))}
    </svg>
  );
}

function loadImage(src: string) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}
