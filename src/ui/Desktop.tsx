import { useState } from "react";
import { desktopItems, getNode, targetFor } from "../system/fs";
import { useDesktop } from "../system/desktop";
import { topWindow, useWindows } from "../system/windows";
import { FileIcon } from "./FileIcon";
import { openTarget } from "./open";
import { Window } from "./Window";
import { ZoomRects } from "./ZoomRects";

export function Desktop() {
  const windows = useWindows((s) => s.windows);
  const pattern = useDesktop((s) => s.pattern);
  const [selected, setSelected] = useState<string | null>(null);
  const frontId = topWindow(windows)?.id;

  const icon = (id: string) => {
    const node = getNode(id);
    return (
      <FileIcon
        key={id}
        node={node}
        onDesktop
        selected={selected === id}
        onSelect={() => setSelected(id)}
        onOpen={(from) => {
          setSelected(id);
          openTarget(targetFor(node), from);
        }}
      />
    );
  };

  return (
    <main
      className={`desktop desktop--${pattern}`}
      onPointerDown={(e) => e.target === e.currentTarget && setSelected(null)}
    >
      <h1 className="visually-hidden">kavanaghOS desktop</h1>
      <nav className="desktop__icons" aria-label="Desktop">
        {desktopItems.map(icon)}
      </nav>
      <div className="desktop__trash">{icon("trash")}</div>

      {windows.map((win) => (
        <Window key={win.id} win={win} focused={win.id === frontId} />
      ))}
      <ZoomRects />
    </main>
  );
}
