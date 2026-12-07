// Turns a Letterboxd RSS feed into the data Cinema shows.
// No imports, so scripts/sync-letterboxd.ts can run this file directly in Node.

export interface DiaryEntry {
  /** The feed's guid. Unique even when a film is logged twice. */
  id: string;
  /** The film's Letterboxd slug, such as "la-haine". */
  slug: string;
  title: string;
  year: number;
  /** 0.5 to 5 in half stars, or null when the entry has no rating. */
  rating: number | null;
  /** YYYY-MM-DD */
  watched: string;
  rewatch: boolean;
  liked: boolean;
  review: string | null;
  poster: string | null;
  url: string;
}

export interface FilmList {
  title: string;
  url: string;
  films: { slug: string; title: string; url: string }[];
  /** Films on the list that the feed leaves out. */
  more: number;
}

export interface Letterboxd {
  user: string;
  profile: string;
  syncedAt: string;
  diary: DiaryEntry[];
  lists: FilmList[];
}

export function parseFeed(xml: string, syncedAt: string): Letterboxd {
  const profile = text(tag(xml, "link") ?? "");
  const items = [...xml.matchAll(/<item>([\s\S]*?)<\/item>/g)].map((m) => m[1]);
  const diary: DiaryEntry[] = [];
  const lists: FilmList[] = [];

  for (const item of items) {
    const description = cdata(tag(item, "description") ?? "");
    const link = text(tag(item, "link") ?? "");
    const title = tag(item, "letterboxd:filmTitle");

    if (title !== null) {
      const rating = tag(item, "letterboxd:memberRating");
      diary.push({
        id: text(tag(item, "guid") ?? link),
        slug: link.match(/\/film\/([^/]+)\//)?.[1] ?? "",
        title: text(title),
        year: Number(tag(item, "letterboxd:filmYear")),
        rating: rating === null ? null : Number(rating),
        watched: text(tag(item, "letterboxd:watchedDate") ?? ""),
        rewatch: tag(item, "letterboxd:rewatch") === "Yes",
        liked: tag(item, "letterboxd:memberLike") === "Yes",
        review: review(description),
        poster: description.match(/<img src="([^"]+)"/)?.[1] ?? null,
        url: link,
      });
    } else if (link.includes("/list/")) {
      lists.push({
        title: text(tag(item, "title") ?? ""),
        url: link,
        films: [...description.matchAll(/<a href="(https:\/\/letterboxd\.com\/film\/([^/]+)\/)">([^<]*)<\/a>/g)].map(
          ([, url, slug, name]) => ({ slug, title: text(name), url }),
        ),
        more: Number(description.match(/plus (\d+) more/)?.[1] ?? 0),
      });
    }
  }

  return { user: profile.match(/letterboxd\.com\/([^/]+)/)?.[1] ?? "", profile, syncedAt, diary, lists };
}

/** The review is every paragraph except the poster and the "Watched on" line. */
function review(description: string): string | null {
  const paragraphs = [...description.matchAll(/<p>([\s\S]*?)<\/p>/g)]
    .map((m) => m[1])
    .filter((p) => !p.includes("<img") && !/^\s*Watched on /.test(p))
    .map((p) => text(p.replace(/<br\s*\/?>/g, "\n").replace(/<[^>]+>/g, "")));
  const joined = paragraphs.filter(Boolean).join("\n\n");
  return joined || null;
}

function tag(source: string, name: string): string | null {
  const m = source.match(new RegExp(`<${name}(?:\\s[^>]*)?>([\\s\\S]*?)</${name}>`));
  return m ? m[1] : null;
}

function cdata(s: string) {
  return s.replace(/^\s*<!\[CDATA\[/, "").replace(/\]\]>\s*$/, "");
}

const entities: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " " };

function text(s: string) {
  return s
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
    .replace(/&([a-z]+);/gi, (m, name) => entities[name.toLowerCase()] ?? m)
    .trim();
}
