import type { IconName } from "../ui/icons";
import type { Target } from "./windows";

export interface DocContent {
  kicker: string;
  facts?: [label: string, value: string][];
  paragraphs: string[];
  /** Where this influence shows up inside kavanaghOS. */
  inOs?: string;
  /** Plates shown after the text. Files live in public/work/. */
  images?: Plate[];
  video?: { src: string; poster: string; label: string };
  link?: { label: string; href: string };
}

export interface Plate {
  src: string;
  alt: string;
  caption: string;
  width: number;
  height: number;
}

const plate = (src: string, caption: string, alt: string, width = 1200, height = 1200): Plate => ({
  src,
  caption,
  alt,
  width,
  height,
});

interface Base {
  id: string;
  name: string;
  /** The same name in Japanese, shown beneath it in soft ink, like a bilingual catalogue. */
  jp: string;
  icon: IconName;
}

export type FsNode =
  | (Base & { type: "folder"; children: string[] })
  | (Base & { type: "document"; doc: DocContent })
  | (Base & { type: "link"; target: Target });

const nodes: FsNode[] = [
  // ---------- Desktop ----------
  {
    id: "hd",
    name: "kavanagh HD", jp: "ハードディスク",
    icon: "hd",
    type: "folder",
    children: ["read-me", "archive", "films", "childhood", "design", "projects", "applications"],
  },
  { id: "trash", name: "Trash", jp: "ゴミ箱", icon: "trash", type: "folder", children: [] },

  // ---------- kavanagh HD ----------
  {
    id: "read-me",
    name: "Read Me", jp: "お読みください",
    icon: "document",
    type: "document",
    doc: {
      kicker: "kavanaghOS 0.2",
      paragraphs: [
        "I'm Corey Kavanagh, an art director and designer in London. I work across art direction, branding, creative technology and video.",
        "kavanaghOS is my personal operating system in the browser. Its folders hold my archive, the films I return to, my design references and my projects. Its apps keep my film diary, shoot contact sheets and Polaroids from your webcam, and save the desktop the way you left it.",
      ],
    },
  },
  {
    id: "archive",
    name: "Archive", jp: "アーカイブ",
    icon: "folder",
    type: "folder",
    children: ["number-nine", "sorrenti", "pieces"],
  },
  {
    id: "films",
    name: "Films", jp: "映画",
    icon: "folder",
    type: "folder",
    children: ["film-la-haine", "film-leon", "film-goodfellas"],
  },
  {
    id: "childhood",
    name: "Childhood", jp: "子供のころ",
    icon: "folder",
    type: "folder",
    children: ["call-of-duty", "dark-souls"],
  },
  {
    id: "design",
    name: "Design", jp: "デザイン",
    icon: "folder",
    type: "folder",
    children: ["swiss-style", "bauhaus"],
  },
  {
    id: "projects",
    name: "Projects", jp: "プロジェクト",
    icon: "folder",
    type: "folder",
    children: ["sourcelink", "vory", "unreleased-artwork", "bstroy", "jimi-vain", "stem-player", "point-study"],
  },
  {
    id: "applications",
    name: "Applications", jp: "アプリケーション",
    icon: "folder",
    type: "folder",
    children: ["app-cinema", "app-darkroom", "app-bonfire"],
  },

  // ---------- Archive ----------
  {
    id: "number-nine",
    name: "Number (N)ine", jp: "ナンバーナイン",
    icon: "hanger",
    type: "document",
    doc: {
      kicker: "Archive / Label",
      facts: [
        ["Designer", "Takahiro Miyashita"],
        ["City", "Tokyo"],
        ["Years", "1996 to 2009"],
      ],
      paragraphs: ["Japanese menswear label. Its clothes now trade as archive pieces."],
    },
  },
  {
    id: "sorrenti",
    name: "Davide Sorrenti", jp: "ダヴィデ・ソレンティ",
    icon: "camera",
    type: "document",
    doc: {
      kicker: "Archive / Photographer",
      facts: [
        ["Born", "1976, Naples"],
        ["Died", "1997, New York"],
      ],
      paragraphs: [
        "Photographed his friends and the downtown scene in New York in the mid-1990s. After his death at 20, his work became central to the argument over heroin chic.",
      ],
      inOs: "Darkroom's Flash filter: hard on-camera flash, washed-out colour, grain.",
    },
  },
  { id: "pieces", name: "My Pieces", jp: "私の服", icon: "folder", type: "folder", children: [] },

  // ---------- Films ----------
  {
    id: "film-la-haine",
    name: "La Haine", jp: "憎しみ",
    icon: "film",
    type: "link",
    target: { kind: "app", app: "cinema", arg: "la-haine" },
  },
  {
    id: "film-leon",
    name: "Léon", jp: "レオン",
    icon: "film",
    type: "link",
    target: { kind: "app", app: "cinema", arg: "leon" },
  },
  {
    id: "film-goodfellas",
    name: "Goodfellas", jp: "グッドフェローズ",
    icon: "film",
    type: "link",
    target: { kind: "app", app: "cinema", arg: "goodfellas" },
  },

  // ---------- Projects ----------
  // Copy and images come from the published portfolio (corey-kavanagh-portfolio, src/onePageProjects.ts).
  {
    id: "sourcelink",
    name: "SourceLink", jp: "ソースリンク",
    icon: "document",
    type: "document",
    doc: {
      kicker: "Projects / Website design",
      facts: [
        ["Role", "Website design / Interaction design"],
        ["Status", "Live website"],
      ],
      paragraphs: [
        "A website for clothing supplier intelligence, with sourcing reports, manufacturer guides and an interactive savings calculator.",
        "Clothing brands often buy through sourcing agents, trading companies or marketplaces such as Alibaba. SourceLink connects them directly with factories instead. It's for small and growing brands, from a first run of 30 units to orders in the thousands.",
        "A savings calculator before a contact form. A quote form asks for trust before giving anything back. The calculator answers first, with the visitor's own unit price and order size, so the saving is about their order.",
        "The estimate follows you to the form. The form is where people usually leave. Seeing their own saving beside the fields reminds them why they're filling it in.",
      ],
      link: { label: "Visit site", href: "https://sourcelink.solutions/" },
      images: [
        plate("/work/sourcelink/home-desktop.webp", "SourceLink / Homepage", "SourceLink homepage: vetted clothing manufacturers, ready to buy", 1440, 1000),
        plate("/work/sourcelink/sourcelink-calculator.jpg", "SourceLink / Savings calculator", "SourceLink savings calculator: price per unit, units in this order, current and estimated cost, and the estimated saving", 1440, 820),
      ],
    },
  },
  {
    id: "vory",
    name: "Vory / Lord Lift Me Up", jp: "ヴォリー",
    icon: "document",
    type: "document",
    doc: {
      kicker: "Projects / Cover design",
      facts: [
        ["Role", "Art direction / Cover design"],
        ["Release", "2025"],
      ],
      paragraphs: ["Official cover artwork for Vory's Lord Lift Me Up, featuring Ye."],
      images: [
        plate("/work/album-artwork/vory-lord-lift-me-up-1200.webp", "Lord Lift Me Up / Official cover / 2025", "Lord Lift Me Up cover for Vory featuring Ye: a distressed black-and-white figure, divided at the waist, with vertical title lettering"),
      ],
    },
  },
  {
    id: "unreleased-artwork",
    name: "Unreleased artwork", jp: "未発表作品",
    icon: "document",
    type: "document",
    doc: {
      kicker: "Projects / Album artwork",
      facts: [
        ["Role", "Graphic design / Album artwork"],
        ["Status", "Unused concepts"],
      ],
      paragraphs: ["Unused album artwork for clients."],
      images: [
        plate("/work/album-artwork/unreleased-portrait-1200.webp", "Unused cover concept / Portrait", "Faded portrait over a pale blue grid with distressed paper texture"),
        plate("/work/album-artwork/unreleased-envelope-1200.webp", "Unused cover concept / Envelope", "Silver-grey envelope on black with layered lettering and a scattered tracklist"),
        plate("/work/album-artwork/unreleased-light-1200.webp", "Unused cover concept / Light", "Blue-white light crossing a dark textured composition with a small tracklist"),
        plate("/work/album-artwork/unreleased-letterforms-1200.webp", "Unused cover concept / Letterforms", "Repeated blurred letterforms and thin typography over off-white paper"),
        plate("/work/album-artwork/unreleased-collage-1200.webp", "Unused cover concept / Collage", "Monochrome street-scene collage with overlapping grain and fragmented type", 1200, 1265),
        plate("/work/album-artwork/unreleased-rollout-1200.webp", "Unused artwork / Rollout concept", "Large faded typographic forms and a small tracklist on textured pale paper"),
        plate("/work/album-artwork/unreleased-silhouette-1200.webp", "Unused cover concept / Silhouette", "Soft grey silhouette with torn green paper layers and dark flowing letterforms"),
      ],
    },
  },
  {
    id: "bstroy",
    name: "BSTROY", jp: "ビーストロイ",
    icon: "document",
    type: "document",
    doc: {
      kicker: "Projects / Photography",
      facts: [
        ["Role", "Art direction / Photography"],
        ["Period", "2022 to 2024"],
      ],
      paragraphs: [
        "I developed visual content for BSTROY across digital platforms, supporting product launches, campaigns and social content.",
        "The work followed BSTROY's existing visual language and storytelling. I combined art direction and image-making, working in Photoshop, Illustrator and Blender, with the brand team keeping the identity consistent across the content.",
      ],
      images: ([[800, 1200], [800, 1200], [800, 1200], [965, 1200], [800, 1200], [959, 1200]] as const).map(([w, h], i) =>
        plate(`/work/gallery/bstroy-0${i + 1}.jpg`, `0${i + 1} / Selected imagery`, `BSTROY imagery ${i + 1}`, w, h),
      ),
    },
  },
  {
    id: "jimi-vain",
    name: "Jimi Vain", jp: "ジミ・ヴェイン",
    icon: "document",
    type: "document",
    doc: {
      kicker: "Projects / Media design",
      facts: [
        ["Role", "Art direction / Media design"],
        ["Period", "2022 to 2023"],
      ],
      paragraphs: [
        "I worked with the Creative Director on brand promotion, developing moodboards and mixed-media imagery for social platforms. The work also included editorial photo and video editing for a magazine.",
        "References and moodboards set the visual direction. In post-production I worked on colour and atmosphere to keep the edits in line with the brand.",
      ],
      images: ([[960, 1200], [800, 1200], [1200, 1200]] as const).map(([w, h], i) =>
        plate(`/work/gallery/jimi-0${i + 1}.jpg`, `0${i + 1} / Selected imagery`, `Jimi Vain imagery ${i + 1}`, w, h),
      ),
    },
  },
  {
    id: "stem-player",
    name: "Stem Player", jp: "ステムプレイヤー",
    icon: "document",
    type: "document",
    doc: {
      kicker: "Projects / 3D advertising",
      facts: [
        ["Role", "Design / 3D advertisement design"],
        ["Period", "2021 to 2022"],
      ],
      paragraphs: [
        "I collaborated with the Creative Director on an advert for Stem Player, helping translate live remixing and stem control into visual storytelling.",
        "The product's functions were the starting point. I gave input on colour grading, motion pacing and typography.",
      ],
      images: [
        plate("/work/gallery/stem-01.jpg", "01 / Selected imagery", "Stem Player floating over grass", 1192, 1200),
        plate("/work/gallery/stem-02.jpg", "02 / Selected imagery", "Flowers growing around the Stem Player with a butterfly", 1200, 1192),
        plate("/work/gallery/stem-03.jpg", "03 / Selected imagery", "Flower-covered Stem Player in a field", 1200, 1198),
      ],
    },
  },
  {
    id: "point-study",
    name: "Point study", jp: "点の習作",
    icon: "film",
    type: "document",
    doc: {
      kicker: "Projects / Moving image / Code",
      facts: [
        ["Role", "Moving image / Code"],
        ["Length", "00:05"],
      ],
      paragraphs: ["A five-second looping film: a fragmented three-dimensional form made from shifting points of light."],
      video: { src: "/work/point-study/point-study-web.mp4", poster: "/work/point-study/poster.jpg", label: "Point study film" },
    },
  },

  // ---------- Childhood ----------
  {
    id: "call-of-duty",
    name: "Call of Duty", jp: "コール オブ デューティ",
    icon: "dogtag",
    type: "document",
    doc: {
      kicker: "Childhood / Game",
      facts: [
        ["First game", "2003"],
        ["Studio", "Infinity Ward"],
      ],
      paragraphs: ["First-person shooter series. Missions open with a briefing: a place, a date, an objective."],
      inOs: "The startup screen reads like a mission briefing.",
    },
  },
  {
    id: "dark-souls",
    name: "Dark Souls", jp: "ダークソウル",
    icon: "bonfire",
    type: "document",
    doc: {
      kicker: "Childhood / Game",
      facts: [
        ["Released", "2011"],
        ["Studio", "FromSoftware"],
      ],
      paragraphs: ["Action role-playing game. Bonfires are checkpoints: rest at one and that is where you come back after you die."],
      inOs: "The Bonfire. Rest there and the desktop is remembered.",
    },
  },

  // ---------- Design ----------
  {
    id: "swiss-style",
    name: "Swiss Style", jp: "スイス・スタイル",
    icon: "document",
    type: "document",
    doc: {
      kicker: "Design / Movement",
      facts: [
        ["Also called", "International Typographic Style"],
        ["From", "Switzerland, 1950s"],
      ],
      paragraphs: ["Grids, sans-serif type, text set flush left, photographs instead of illustration."],
      inOs: "Every window is set in Akzidenz-Grotesk, the typeface of the Swiss posters.",
    },
  },
  {
    id: "bauhaus",
    name: "Bauhaus", jp: "バウハウス",
    icon: "document",
    type: "document",
    doc: {
      kicker: "Design / School",
      facts: [
        ["Founded", "1919, Weimar"],
        ["Founder", "Walter Gropius"],
        ["Closed", "1933"],
      ],
      paragraphs: ["German art school that taught design, architecture and craft together."],
    },
  },

  // ---------- Applications ----------
  {
    id: "app-cinema",
    name: "Cinema", jp: "映画館",
    icon: "film",
    type: "link",
    target: { kind: "app", app: "cinema" },
  },
  {
    id: "app-darkroom",
    name: "Darkroom", jp: "暗室",
    icon: "camera",
    type: "link",
    target: { kind: "app", app: "darkroom" },
  },
  {
    id: "app-bonfire",
    name: "Bonfire", jp: "篝火",
    icon: "bonfire",
    type: "link",
    target: { kind: "app", app: "bonfire" },
  },
];

export const fs: ReadonlyMap<string, FsNode> = new Map(nodes.map((n) => [n.id, n]));

export function getNode(id: string): FsNode {
  const node = fs.get(id);
  if (!node) throw new Error(`No file system node with id "${id}"`);
  return node;
}

export function targetFor(node: FsNode): Target {
  if (node.type === "link") return node.target;
  return { kind: node.type, id: node.id };
}

/** Icons on the desktop, top to bottom down the right edge. Trash sits at the bottom. */
export const desktopItems = ["hd", "app-cinema", "app-darkroom", "app-bonfire"];
