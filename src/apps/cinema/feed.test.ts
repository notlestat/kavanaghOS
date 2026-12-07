import { describe, expect, it } from "vitest";
import { parseFeed } from "./feed";

// A cut-down feed in Letterboxd's shape, with made-up entries.
const xml = `<?xml version='1.0' encoding='utf-8'?>
<rss version="2.0"><channel>
<title>Letterboxd - example</title>
<link>https://letterboxd.com/example/</link>
<item> <title>Night Train, 1999 - ★★★½</title> <link>https://letterboxd.com/example/film/night-train/</link> <guid isPermaLink="false">letterboxd-watch-1</guid>
<letterboxd:watchedDate>2026-11-03</letterboxd:watchedDate> <letterboxd:rewatch>Yes</letterboxd:rewatch>
<letterboxd:filmTitle>Night Train</letterboxd:filmTitle> <letterboxd:filmYear>1999</letterboxd:filmYear>
<letterboxd:memberRating>3.5</letterboxd:memberRating> <letterboxd:memberLike>Yes</letterboxd:memberLike>
<description><![CDATA[ <p><img src="https://a.ltrbxd.com/poster.jpg?v=1"/></p> <p>Sound &amp; light, it&#039;s all there.</p> ]]></description> </item>
<item> <title>Blank Page, 2026</title> <link>https://letterboxd.com/example/film/blank-page/1/</link> <guid isPermaLink="false">letterboxd-watch-2</guid>
<letterboxd:watchedDate>2026-11-01</letterboxd:watchedDate> <letterboxd:rewatch>No</letterboxd:rewatch>
<letterboxd:filmTitle>Blank Page</letterboxd:filmTitle> <letterboxd:filmYear>2026</letterboxd:filmYear>
<letterboxd:memberLike>No</letterboxd:memberLike>
<description><![CDATA[ <p><img src="https://a.ltrbxd.com/blank.jpg"/></p> <p>Watched on Sunday November 1, 2026.</p> ]]></description> </item>
<item> <title>Favourites</title> <link>https://letterboxd.com/example/list/favourites/</link> <guid isPermaLink="false">letterboxd-list-9</guid>
<description><![CDATA[ <ul> <li> <a href="https://letterboxd.com/film/night-train/">Night Train</a> </li> <li> <a href="https://letterboxd.com/film/the-yard/">The Yard&#039;s Edge</a> </li> </ul> <p>...plus 12 more.</p> ]]></description> </item>
</channel></rss>`;

describe("parseFeed", () => {
  const feed = parseFeed(xml, "2026-12-07T12:00:00.000Z");

  it("reads the member from the channel link", () => {
    expect(feed.user).toBe("example");
    expect(feed.profile).toBe("https://letterboxd.com/example/");
  });

  it("reads a diary entry with rating, rewatch, like, review and poster", () => {
    expect(feed.diary[0]).toEqual({
      id: "letterboxd-watch-1",
      slug: "night-train",
      title: "Night Train",
      year: 1999,
      rating: 3.5,
      watched: "2026-11-03",
      rewatch: true,
      liked: true,
      review: "Sound & light, it's all there.",
      poster: "https://a.ltrbxd.com/poster.jpg?v=1",
      url: "https://letterboxd.com/example/film/night-train/",
    });
  });

  it("treats the 'Watched on' line as no review, and a missing rating as null", () => {
    expect(feed.diary[1].review).toBeNull();
    expect(feed.diary[1].rating).toBeNull();
    expect(feed.diary[1].slug).toBe("blank-page");
  });

  it("reads lists with their films and how many the feed left out", () => {
    expect(feed.lists).toEqual([
      {
        title: "Favourites",
        url: "https://letterboxd.com/example/list/favourites/",
        films: [
          { slug: "night-train", title: "Night Train", url: "https://letterboxd.com/film/night-train/" },
          { slug: "the-yard", title: "The Yard's Edge", url: "https://letterboxd.com/film/the-yard/" },
        ],
        more: 12,
      },
    ]);
  });
});
