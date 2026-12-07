import type { ReactNode } from "react";
import { getNode } from "../system/fs";
import type { Target, WindowState } from "../system/windows";
import type { IconName } from "../ui/icons";
import { About } from "./About";
import { Bonfire } from "./Bonfire";
import { Cinema } from "./cinema/Cinema";
import { ControlPanel } from "./ControlPanel";
import { Darkroom } from "./darkroom/Darkroom";
import { Document } from "./Document";
import { Finder } from "./Finder";
import { Welcome } from "./Welcome";

export interface WindowSpec {
  title: string;
  /** Japanese title, set beside the Latin one in the title bar. */
  jp: string;
  icon: IconName;
  size: { w: number; h: number };
  min: { w: number; h: number };
  resizable: boolean;
  /** Classic always-visible scroll bar, for Finder and document windows. */
  scroll: boolean;
  render: (win: WindowState) => ReactNode;
}

const fixed = (w: number, h: number) => ({ size: { w, h }, min: { w, h }, resizable: false });

/** Everything the window manager needs to draw a window comes from here. */
export function describe(target: Target): WindowSpec {
  if (target.kind === "folder" || target.kind === "document") {
    const node = getNode(target.id);
    const isFolder = target.kind === "folder";
    const hasPlates = node.type === "document" && Boolean(node.doc.images || node.doc.video);
    return {
      title: node.name,
      jp: node.jp,
      icon: node.icon,
      size: isFolder ? { w: 460, h: 300 } : hasPlates ? { w: 520, h: 560 } : { w: 420, h: 440 },
      min: { w: 240, h: 160 },
      resizable: true,
      scroll: true,
      render: () => (isFolder ? <Finder id={target.id} /> : <Document id={target.id} />),
    };
  }

  switch (target.app) {
    case "cinema":
      return {
        title: "Cinema",
        jp: "映画館",
        icon: "film",
        size: { w: 700, h: 500 },
        min: { w: 460, h: 360 },
        resizable: true,
        scroll: false,
        render: (win) => <Cinema film={win.target.kind === "app" ? win.target.arg : undefined} />,
      };
    case "darkroom":
      return { title: "Darkroom", jp: "暗室", icon: "camera", ...fixed(560, 560), scroll: false, render: () => <Darkroom /> };
    case "bonfire":
      return { title: "Bonfire", jp: "篝火", icon: "bonfire", ...fixed(320, 300), scroll: false, render: () => <Bonfire /> };
    case "about":
      return { title: "About kavanaghOS", jp: "このOSについて", icon: "dogtag", ...fixed(440, 300), scroll: false, render: () => <About /> };
    case "welcome":
      return { title: "Start Here", jp: "はじめに", icon: "document", ...fixed(480, 470), scroll: false, render: () => <Welcome /> };
    case "controls":
      return { title: "Control Panel", jp: "コントロールパネル", icon: "hd", ...fixed(400, 330), scroll: false, render: () => <ControlPanel /> };
  }
}
