import type { PointerEvent } from "react";
import type { FsNode } from "../system/fs";
import { useSettings } from "../system/settings";
import { CoverIcon } from "./CoverIcon";

interface FileIconProps {
  node: FsNode;
  selected: boolean;
  onSelect: () => void;
  onOpen: (from: DOMRect) => void;
  /** Desktop labels sit on a white plate so they read over the pattern. */
  onDesktop?: boolean;
}

// Click selects. Double-click or Enter opens. A tap opens on touch screens.
// With "one click" set in Control Panel, a click opens too.
export function FileIcon({ node, selected, onSelect, onOpen, onDesktop = false }: FileIconProps) {
  const single = useSettings((s) => s.openWith === "single");

  function openFrom(el: HTMLElement) {
    const glyph = el.querySelector("svg") ?? el;
    onOpen(glyph.getBoundingClientRect());
  }

  return (
    <button
      type="button"
      className={`file-icon${selected ? " is-selected" : ""}${onDesktop ? " file-icon--desktop" : ""}`}
      onClick={(e) => {
        onSelect();
        // e.detail is 0 for keyboard clicks; Enter is handled below.
        if (single && e.detail === 1) openFrom(e.currentTarget);
      }}
      onDoubleClick={(e) => !single && openFrom(e.currentTarget)}
      onPointerUp={(e: PointerEvent<HTMLButtonElement>) => {
        if (e.pointerType === "touch" && !single) openFrom(e.currentTarget);
      }}
      onKeyDown={(e) => {
        if (e.key === "Enter") {
          e.preventDefault();
          openFrom(e.currentTarget);
        }
      }}
    >
      <CoverIcon name={node.icon} size={48} />
      <span className="file-icon__label">{node.name}</span>
      <span className="file-icon__jp" lang="ja">
        {node.jp}
      </span>
    </button>
  );
}
