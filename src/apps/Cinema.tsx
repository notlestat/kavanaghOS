import { useEffect, useRef, useState } from "react";
import { PixelIcon } from "../ui/PixelIcon";
import { prefersReducedMotion } from "../ui/open";

interface Film {
  id: string;
  title: string;
  year: number;
  director: string;
  /** The credit line in the film's own language. */
  credit: string;
  note: string;
}

const films: Film[] = [
  {
    id: "la-haine",
    title: "La Haine",
    year: 1995,
    director: "Mathieu Kassovitz",
    credit: "un film de",
    note: "Black and white. One day and night, cut into time stamps.",
  },
  {
    id: "leon",
    title: "Léon",
    year: 1994,
    director: "Luc Besson",
    credit: "un film de",
    note: "A hitman, a twelve-year-old and a house plant.",
  },
  {
    id: "goodfellas",
    title: "Goodfellas",
    year: 1990,
    director: "Martin Scorsese",
    credit: "a film by",
    note: "Voice-over, freeze frames and one long tracking shot.",
  },
];

const CARD_MS = 2600;

export function Cinema({ film }: { film?: string }) {
  const [selectedId, setSelectedId] = useState(film ?? films[0].id);
  const [playing, setPlaying] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const selected = films.find((f) => f.id === selectedId) ?? films[0];

  // Opening a film file while Cinema is open switches to that film.
  useEffect(() => {
    if (film) {
      setSelectedId(film);
      setPlaying(false);
    }
  }, [film]);

  useEffect(() => {
    if (!playing) return;
    setElapsed(0);
    const start = Date.now();
    const id = setInterval(() => setElapsed(Date.now() - start), 250);
    return () => clearInterval(id);
  }, [playing, selectedId]);

  const card = Math.floor(elapsed / CARD_MS) % 3;

  return (
    <div className="cinema">
      <ul className="cinema__list" aria-label="Films">
        {films.map((f) => (
          <li key={f.id}>
            <button
              type="button"
              className="cinema__film"
              aria-current={f.id === selectedId}
              onClick={() => {
                setSelectedId(f.id);
                setPlaying(false);
              }}
            >
              <span className="cinema__film-title">{f.title}</span>
              <span className="cinema__film-year">{f.year}</span>
            </button>
          </li>
        ))}
      </ul>

      <div className="cinema__stage">
        <div className="cinema__screen" aria-live="polite">
          {playing ? <Card film={selected} card={card} /> : <Static />}
        </div>
        <div className="cinema__controls">
          <button type="button" className="mac-button mac-button--default" onClick={() => setPlaying(!playing)}>
            {playing ? "Stop" : "Play"}
          </button>
          <span className="cinema__timecode">{timecode(playing ? elapsed : 0)}</span>
          <span className="cinema__meta">
            {selected.year}, {selected.director}
          </span>
        </div>
        <p className="cinema__note">{selected.note}</p>
      </div>
    </div>
  );
}

function Card({ film, card }: { film: Film; card: number }) {
  if (card === 0) return <p className="card card--title">{film.title}</p>;
  if (card === 1)
    return (
      <p className="card card--credit">
        {film.credit}
        <br />
        <strong>{film.director}</strong>
      </p>
    );
  if (film.id === "la-haine") return <LiveTimestamp />;
  if (film.id === "leon")
    return (
      <div className="card card--plant">
        <PixelIcon name="plant" size={128} className="pixel-icon--inverted" />
      </div>
    );
  return (
    <div className="card card--freeze">
      <Static frozen />
      <p className="card__caption">Freeze frame.</p>
    </div>
  );
}

function LiveTimestamp() {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);
  return <p className="card card--clock">{now.toLocaleTimeString("en-GB")}</p>;
}

/** TV static: random grey pixels on a small canvas, scaled up without smoothing. */
function Static({ frozen = false }: { frozen?: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const img = ctx.createImageData(canvas.width, canvas.height);
    let raf = 0;
    const draw = () => {
      for (let i = 0; i < img.data.length; i += 4) {
        const v = Math.random() * 255;
        img.data[i] = img.data[i + 1] = img.data[i + 2] = v;
        img.data[i + 3] = 255;
      }
      ctx.putImageData(img, 0, 0);
      if (!frozen && !prefersReducedMotion()) raf = requestAnimationFrame(draw);
    };
    draw();
    return () => cancelAnimationFrame(raf);
  }, [frozen]);

  return <canvas ref={ref} className="static" width={160} height={120} aria-label="No signal" />;
}

function timecode(ms: number) {
  const s = Math.floor(ms / 1000);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${pad(Math.floor(s / 3600))}:${pad(Math.floor(s / 60) % 60)}:${pad(s % 60)}`;
}
