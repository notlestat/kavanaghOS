import { describe, expect, it } from "vitest";
import { desktopItems, fs, getNode } from "./fs";

describe("file system", () => {
  it("has a node for every folder child and desktop item", () => {
    const ids = [...desktopItems, ...[...fs.values()].flatMap((n) => (n.type === "folder" ? n.children : []))];
    for (const id of ids) expect(() => getNode(id), id).not.toThrow();
  });

  it("links only to folders and documents that exist", () => {
    for (const node of fs.values()) {
      if (node.type !== "link" || node.target.kind === "app") continue;
      expect(fs.get(node.target.id)?.type, node.id).toBe(node.target.kind);
    }
  });

  it("puts every node in exactly one place", () => {
    const placed = [...fs.values()].flatMap((n) => (n.type === "folder" ? n.children : []));
    expect(new Set(placed).size).toBe(placed.length);
  });
});
