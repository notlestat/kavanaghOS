import { beforeEach, describe, expect, it } from "vitest";
import { topWindow, useWindows, windowId, type Target } from "./windows";

const rect = { x: 0, y: 40, w: 300, h: 200 };
const hd: Target = { kind: "folder", id: "hd" };
const cinema: Target = { kind: "app", app: "cinema" };
const state = () => useWindows.getState();

describe("window store", () => {
  beforeEach(() => useWindows.setState({ windows: [], nextZ: 1 }));

  it("opens a window in front", () => {
    state().open(hd, rect);
    state().open(cinema, rect);
    expect(topWindow(state().windows)?.id).toBe("app:cinema");
  });

  it("focuses an open window instead of opening it twice, and passes the new target", () => {
    state().open(cinema, rect);
    state().open(hd, rect);
    state().open({ kind: "app", app: "cinema", arg: "leon" }, rect);
    expect(state().windows).toHaveLength(2);
    const front = topWindow(state().windows);
    expect(front?.id).toBe("app:cinema");
    expect(front?.target).toEqual({ kind: "app", app: "cinema", arg: "leon" });
  });

  it("does not bump z when the front window is focused again", () => {
    state().open(hd, rect);
    const before = state().nextZ;
    state().focus(windowId(hd));
    expect(state().nextZ).toBe(before);
  });

  it("closes a window and hands focus to the one behind", () => {
    state().open(hd, rect);
    state().open(cinema, rect);
    state().close("app:cinema");
    expect(topWindow(state().windows)?.id).toBe("folder:hd");
  });

  it("zooms to a rect and back to where it was", () => {
    state().open(hd, rect);
    const full = { x: 8, y: 30, w: 1000, h: 700 };
    state().toggleZoom("folder:hd", full);
    expect(state().windows[0]).toMatchObject(full);
    state().toggleZoom("folder:hd", full);
    expect(state().windows[0]).toMatchObject(rect);
  });

  it("restores windows and continues z above them", () => {
    state().restore([{ id: "folder:hd", target: hd, ...rect, z: 7 }]);
    expect(state().nextZ).toBe(8);
  });
});
