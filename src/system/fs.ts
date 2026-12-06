import type { IconName } from "../ui/CoverIcon";
import type { Target } from "./windows";

export interface DocContent {
  kicker: string;
  facts?: [label: string, value: string][];
  paragraphs: string[];
  /** Where this influence shows up inside kavanaghOS. */
  inOs?: string;
}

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
        "kavanaghOS is my personal operating system in the browser. Its folders hold my archive, the films I return to, my design references and my projects. Its apps play film title cards, shoot contact sheets from your webcam, and save the desktop the way you left it.",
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
  { id: "projects", name: "Projects", jp: "プロジェクト", icon: "folder", type: "folder", children: [] },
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
