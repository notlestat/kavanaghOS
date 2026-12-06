import { useState } from "react";
import { getNode, targetFor } from "../system/fs";
import { FileIcon } from "../ui/FileIcon";
import { openTarget } from "../ui/open";

export function Finder({ id }: { id: string }) {
  const folder = getNode(id);
  const [selected, setSelected] = useState<string | null>(null);
  if (folder.type !== "folder") return null;
  const count = folder.children.length;

  return (
    <div className="finder">
      <p className="finder__info">
        <span>
          {count} {count === 1 ? "item" : "items"}
        </span>
      </p>
      <div className="finder__grid" onPointerDown={(e) => e.target === e.currentTarget && setSelected(null)}>
        {folder.children.map((childId) => {
          const node = getNode(childId);
          return (
            <FileIcon
              key={childId}
              node={node}
              selected={selected === childId}
              onSelect={() => setSelected(childId)}
              onOpen={(from) => openTarget(targetFor(node), from)}
            />
          );
        })}
      </div>
    </div>
  );
}
