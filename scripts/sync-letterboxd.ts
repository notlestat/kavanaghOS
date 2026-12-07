// Downloads a Letterboxd member's public RSS feed and writes the data Cinema reads.
// Run: npm run sync:letterboxd [username]
// Node 22.18 or later runs this TypeScript file directly.

import { writeFile } from "node:fs/promises";
import { parseFeed } from "../src/apps/cinema/feed.ts";

const user = process.argv[2] ?? "_lestat";
const out = new URL("../src/apps/cinema/letterboxd.json", import.meta.url);

const res = await fetch(`https://letterboxd.com/${encodeURIComponent(user)}/rss/`, {
  headers: { "User-Agent": "kavanaghOS feed sync" },
});
if (!res.ok) {
  console.error(`Letterboxd answered ${res.status} ${res.statusText}. Nothing was written.`);
  process.exit(1);
}

const feed = parseFeed(await res.text(), new Date().toISOString());
if (feed.diary.length === 0) {
  console.error("The feed has no diary entries. Nothing was written, so the current data stays.");
  process.exit(1);
}

await writeFile(out, JSON.stringify(feed, null, 2) + "\n");
console.log(`Wrote ${feed.diary.length} diary entries and ${feed.lists.length} list(s) for ${feed.user}.`);
