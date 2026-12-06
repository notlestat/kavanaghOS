import { create } from "zustand";

export type AppName = "cinema" | "darkroom" | "bonfire" | "about" | "welcome" | "controls";

/** What a window shows. Folders and documents come from the file system in fs.ts. */
export type Target =
  | { kind: "folder"; id: string }
  | { kind: "document"; id: string }
  | { kind: "app"; app: AppName; arg?: string };

export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface WindowState extends Rect {
  id: string;
  target: Target;
  /** Stacking order. The window with the highest z is in front and focused. */
  z: number;
  /** The rect to return to when the zoom box is clicked again. */
  unzoomed?: Rect;
}

interface WindowStore {
  windows: WindowState[];
  nextZ: number;
  open: (target: Target, rect: Rect) => void;
  close: (id: string) => void;
  closeAll: () => void;
  focus: (id: string) => void;
  move: (id: string, x: number, y: number) => void;
  resize: (id: string, w: number, h: number) => void;
  toggleZoom: (id: string, full: Rect) => void;
  restore: (windows: WindowState[]) => void;
}

export function windowId(target: Target): string {
  return target.kind === "app" ? `app:${target.app}` : `${target.kind}:${target.id}`;
}

export const useWindows = create<WindowStore>((set, get) => {
  const update = (id: string, patch: (w: WindowState) => Partial<WindowState>) =>
    set(({ windows }) => ({
      windows: windows.map((w) => (w.id === id ? { ...w, ...patch(w) } : w)),
    }));

  return {
    windows: [],
    nextZ: 1,

    open: (target, rect) => {
      const id = windowId(target);
      if (get().windows.some((w) => w.id === id)) {
        // Already open: bring it forward and pass the new target (Cinema uses it to pick a film).
        update(id, () => ({ target }));
        get().focus(id);
        return;
      }
      set(({ windows, nextZ }) => ({
        windows: [...windows, { id, target, ...rect, z: nextZ }],
        nextZ: nextZ + 1,
      }));
    },

    close: (id) => set(({ windows }) => ({ windows: windows.filter((w) => w.id !== id) })),

    closeAll: () => set({ windows: [] }),

    focus: (id) =>
      set(({ windows, nextZ }) => {
        if (topWindow(windows)?.id === id) return {};
        return {
          windows: windows.map((w) => (w.id === id ? { ...w, z: nextZ } : w)),
          nextZ: nextZ + 1,
        };
      }),

    move: (id, x, y) => update(id, () => ({ x, y })),

    resize: (id, w, h) => update(id, () => ({ w, h, unzoomed: undefined })),

    toggleZoom: (id, full) =>
      update(id, (w) =>
        w.unzoomed
          ? { ...w.unzoomed, unzoomed: undefined }
          : { ...full, unzoomed: { x: w.x, y: w.y, w: w.w, h: w.h } },
      ),

    restore: (windows) =>
      set({ windows, nextZ: Math.max(0, ...windows.map((w) => w.z)) + 1 }),
  };
});

export function topWindow(windows: WindowState[]): WindowState | undefined {
  return windows.reduce<WindowState | undefined>(
    (top, w) => (!top || w.z > top.z ? w : top),
    undefined,
  );
}
