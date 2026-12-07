import { useEffect, useMemo, useRef, useState } from "react";
import { prefersReducedMotion } from "../../ui/open";
import { ScrollArea } from "../../ui/ScrollArea";
import type { DiaryEntry, Letterboxd } from "./feed";
import data from "./letterboxd.json";
import { notes, type FilmNote } from "./notes";

// A film diary in the manner of Letterboxd, set like the rest of kavanaghOS.
// The data comes from the member's public RSS feed: npm run sync:letterboxd.
const feed = data as Letterboxd;
const gold = feed.lists[0] ?? null;

type Pick = { kind: "entry"; id: string } | { kind: "film"; slug: string };

/** Everything the film page shows, whichever way the film was reached. */
interface FilmView {
  title: string;
  year: number | null;
  poster: string | null;
  url: string;
  entry: DiaryEntry | null;
  note: FilmNote | null;
  /** Place on the gold list, from 1. */
  rank: number | null;
}

export function Cinema({ film }: { film?: string }) {
  const [tab, setTab] = useState<"diary" | "gold">(() => (film && !latestBySlug(film) ? "gold" : "diary"));
  const [pick, setPick] = useState<Pick>(() => pickFor(film));

  // Opening a film file while Cinema is open switches to that film.
  useEffect(() => {
    if (!film) return;
    setPick(pickFor(film));
    if (!latestBySlug(film)) setTab("gold");
  }, [film]);

  const view = resolve(pick);

  return (
    <div className="lbx">
      <div className="lbx__bar">
        <div className="darkroom__tabs lbx__tabs" role="group" aria-label="Cinema view">
          <button type="button" className="darkroom__tab" aria-pressed={tab === "diary"} onClick={() => setTab("diary")}>
            Diary<span lang="ja">日記</span>
          </button>
          <button type="button" className="darkroom__tab" aria-pressed={tab === "gold"} onClick={() => setTab("gold")}>
            Gold<span lang="ja">殿堂</span>
          </button>
        </div>
        <a className="lbx__profile" href={feed.profile} target="_blank" rel="noreferrer">
          {feed.user} on Letterboxd
        </a>
      </div>

      <div className="lbx__body">
        <div className="lbx__list">
          <ScrollArea label={tab === "diary" ? "Diary" : "Gold list"}>
            {tab === "diary" ? <Diary pick={pick} onPick={setPick} /> : <Gold pick={pick} onPick={setPick} />}
          </ScrollArea>
        </div>
        <div className="lbx__page">
          <ScrollArea label="Film">
            <FilmPage key={view.url} view={view} />
          </ScrollArea>
        </div>
      </div>

      <Footer />
    </div>
  );
}

function Diary({ pick, onPick }: { pick: Pick; onPick: (p: Pick) => void }) {
  const months = useMemo(() => {
    const groups = new Map<string, DiaryEntry[]>();
    for (const e of feed.diary) {
      const key = e.watched.slice(0, 7);
      groups.set(key, [...(groups.get(key) ?? []), e]);
    }
    return [...groups];
  }, []);

  return (
    <div className="lbx__diary">
      {months.map(([month, entries]) => (
        <section key={month} aria-label={monthName(month)}>
          <h3 className="lbx__month">
            {monthName(month)}
            <span lang="ja">{jpMonth(month)}</span>
          </h3>
          <ul className="lbx__rows">
            {entries.map((e) => (
              <li key={e.id}>
                <button
                  type="button"
                  className="lbx__row"
                  aria-current={pick.kind === "entry" && pick.id === e.id}
                  onClick={() => onPick({ kind: "entry", id: e.id })}
                >
                  <span className="lbx__day">{Number(e.watched.slice(8))}</span>
                  <span className="lbx__row-title">
                    {e.title}
                    {e.rewatch && <span className="lbx__mark" title="Rewatch" aria-label="rewatch"> ↻</span>}
                    {e.review && <span className="lbx__mark" title="Has a review" aria-label="has a review"> ¶</span>}
                  </span>
                  <Stars rating={e.rating} />
                </button>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}

function Gold({ pick, onPick }: { pick: Pick; onPick: (p: Pick) => void }) {
  if (!gold) return <p className="lbx__empty">No list in the feed yet.</p>;
  return (
    <div className="lbx__gold">
      <h3 className="lbx__month">
        {gold.title}
        <span lang="ja">殿堂入り</span>
      </h3>
      <ol className="lbx__rows">
        {gold.films.map((f, i) => (
          <li key={f.slug}>
            <button
              type="button"
              className="lbx__row"
              aria-current={pick.kind === "film" && pick.slug === f.slug}
              onClick={() => onPick({ kind: "film", slug: f.slug })}
            >
              <span className="lbx__day">{String(i + 1).padStart(2, "0")}</span>
              <span className="lbx__row-title">{f.title}</span>
            </button>
          </li>
        ))}
      </ol>
      {gold.more > 0 && (
        <p className="lbx__more">
          <a href={gold.url} target="_blank" rel="noreferrer">
            Plus {gold.more} more on Letterboxd
          </a>
        </p>
      )}
    </div>
  );
}

function FilmPage({ view }: { view: FilmView }) {
  const { entry, note, rank } = view;
  const kicker = entry
    ? `Diary / ${longDate(entry.watched)}`
    : rank
      ? `Gold / No. ${String(rank).padStart(2, "0")}`
      : "Films / Not logged yet";

  return (
    <article className="lbx__film">
      <Poster src={view.poster} title={view.title} />
      <div className="lbx__film-text">
        <p className="doc__kicker">{kicker}</p>
        <h1 className="doc__title">{view.title}</h1>
        <p className="lbx__year">
          {[view.year, note?.director].filter(Boolean).join(", ")}
        </p>

        <dl className="doc__facts">
          {entry && (
            <>
              <div className="doc__fact">
                <dt>Rating</dt>
                <dd>{entry.rating === null ? "Not rated" : <Stars rating={entry.rating} />}</dd>
              </div>
              <div className="doc__fact">
                <dt>Watched</dt>
                <dd>
                  {longDate(entry.watched)}
                  {entry.rewatch && ", a rewatch"}
                </dd>
              </div>
            </>
          )}
          {entry?.liked && (
            <div className="doc__fact">
              <dt>Liked</dt>
              <dd>Yes</dd>
            </div>
          )}
          {rank && (
            <div className="doc__fact">
              <dt>Gold list</dt>
              <dd>No. {rank} of {gold ? gold.films.length + gold.more : rank}</dd>
            </div>
          )}
        </dl>

        {entry?.review && (
          <blockquote className="lbx__review">
            {entry.review.split("\n\n").map((p) => (
              <p key={p}>{p}</p>
            ))}
          </blockquote>
        )}

        {note && (
          <aside className="doc__in-os">
            <p className="doc__in-os-label">Note</p>
            <p>{note.note}</p>
          </aside>
        )}

        {view.url && (
          <p className="doc__link">
            <a className="mac-button" href={view.url} target="_blank" rel="noreferrer">
              Open on Letterboxd
            </a>
          </p>
        )}
      </div>
    </article>
  );
}

/** Greyscale like a catalogue plate; colour on hover. TV static when there is no poster. */
function Poster({ src, title }: { src: string | null; title: string }) {
  const [failed, setFailed] = useState(false);
  return (
    <div className="lbx__poster">
      {src && !failed ? (
        <img src={src} alt={`Poster for ${title}`} loading="lazy" referrerPolicy="no-referrer" onError={() => setFailed(true)} />
      ) : (
        <Static />
      )}
    </div>
  );
}

function Stars({ rating }: { rating: number | null }) {
  if (rating === null) return <span className="lbx__stars lbx__stars--none" aria-label="not rated" />;
  const full = Math.floor(rating);
  return (
    <span className="lbx__stars" role="img" aria-label={`${rating} out of 5 stars`}>
      {"★".repeat(full)}
      {rating % 1 ? "½" : ""}
    </span>
  );
}

/** The year in numbers, and a ratings chart drawn in ink, like a Letterboxd profile. */
function Footer() {
  const rated = feed.diary.filter((e) => e.rating !== null).map((e) => e.rating as number);
  const average = rated.reduce((a, b) => a + b, 0) / (rated.length || 1);
  const bins = Array.from({ length: 10 }, (_, i) => rated.filter((r) => r === (i + 1) / 2).length);
  const tallest = Math.max(1, ...bins);
  const years = new Set(feed.diary.map((e) => e.watched.slice(0, 4)));
  const span = [...years].sort().join(" to ");

  return (
    <div className="lbx__foot">
      <p className="lbx__stat">
        <strong>{feed.diary.length}</strong> films logged, {span}
        <span aria-hidden="true"> · </span>
        average <strong>{average.toFixed(1)}</strong>
      </p>
      <div
        className="lbx__chart"
        role="img"
        aria-label={`Ratings: ${bins.map((n, i) => `${n} at ${(i + 1) / 2}`).join(", ")}`}
      >
        <span className="lbx__chart-end" aria-hidden="true">★</span>
        {bins.map((n, i) => (
          <span key={i} className="lbx__bin" style={{ height: `${(n / tallest) * 100}%` }} title={`${(i + 1) / 2} stars: ${n}`} />
        ))}
        <span className="lbx__chart-end" aria-hidden="true">★★★★★</span>
      </div>
    </div>
  );
}

/** TV static: random grey pixels on a small canvas, scaled up without smoothing. */
function Static() {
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
      if (!prefersReducedMotion()) raf = requestAnimationFrame(draw);
    };
    draw();
    return () => cancelAnimationFrame(raf);
  }, []);

  return <canvas ref={ref} className="static" width={60} height={90} aria-label="No poster" />;
}

function latestBySlug(slug: string) {
  return feed.diary.find((e) => e.slug === slug) ?? null;
}

function pickFor(film?: string): Pick {
  if (film) {
    const entry = latestBySlug(film);
    return entry ? { kind: "entry", id: entry.id } : { kind: "film", slug: film };
  }
  return feed.diary[0] ? { kind: "entry", id: feed.diary[0].id } : { kind: "film", slug: gold?.films[0]?.slug ?? "" };
}

function resolve(pick: Pick): FilmView {
  const entry = pick.kind === "entry" ? (feed.diary.find((e) => e.id === pick.id) ?? null) : null;
  const slug = entry ? entry.slug : pick.kind === "film" ? pick.slug : "";
  const logged = entry ?? latestBySlug(slug);
  const listed = gold?.films.find((f) => f.slug === slug) ?? null;
  const note = notes[slug] ?? null;
  const rank = listed && gold ? gold.films.indexOf(listed) + 1 : null;
  return {
    title: logged?.title ?? listed?.title ?? note?.title ?? "",
    year: logged?.year ?? note?.year ?? null,
    poster: logged?.poster ?? null,
    url: logged?.url ?? listed?.url ?? "",
    entry: logged,
    note,
    rank,
  };
}

const at = (ymd: string) => new Date(`${ymd}T12:00:00`);

function longDate(ymd: string) {
  return at(ymd).toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short", year: "numeric" });
}

function monthName(ym: string) {
  return at(`${ym}-01`).toLocaleDateString("en-GB", { month: "long", year: "numeric" });
}

function jpMonth(ym: string) {
  return `${ym.slice(0, 4)}年${Number(ym.slice(5))}月`;
}
