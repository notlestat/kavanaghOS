import { create } from "zustand";
import type { Rect } from "./windows";

export type Pattern = "paper" | "signal" | "blinds" | "classic" | "grain";

export const patterns: { id: Pattern; label: string }[] = [
  { id: "paper", label: "Paper" },
  { id: "signal", label: "Signal" },
  { id: "blinds", label: "Blinds" },
  { id: "classic", label: "Grey" },
  { id: "grain", label: "Film Grain" },
];

interface DesktopStore {
  pattern: Pattern;
  /** The zoom-rect animation in flight: outlines grow from an icon to its window. */
  zoom: { from: Rect; to: Rect; key: number } | null;
  /** Bumped by Special > Restart to replay the startup sequence. */
  bootKey: number;
  setPattern: (pattern: Pattern) => void;
  playZoom: (from: Rect, to: Rect) => void;
  clearZoom: () => void;
  restart: () => void;
}

export const useDesktop = create<DesktopStore>((set) => ({
  pattern: "paper",
  zoom: null,
  bootKey: 0,
  setPattern: (pattern) => set({ pattern }),
  playZoom: (from, to) => set({ zoom: { from, to, key: Date.now() } }),
  clearZoom: () => set({ zoom: null }),
  restart: () => set(({ bootKey }) => ({ bootKey: bootKey + 1 })),
}));
