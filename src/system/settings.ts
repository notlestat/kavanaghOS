import { create } from "zustand";

// Preferences set in Control Panel. Unlike a bonfire rest, these save
// themselves as soon as they change.

export type OpenWith = "double" | "single";

export interface Settings {
  /** Classic double-click, or one click for people who find double-clicking hard. */
  openWith: OpenWith;
  /** Zoom rects and flicker. Off also when the system asks for reduced motion. */
  animations: boolean;
  /** Show the Start Here window when kavanaghOS loads. */
  startHere: boolean;
}

export const SETTINGS_KEY = "kavanaghos:settings";

export const defaults: Settings = { openWith: "double", animations: true, startHere: true };

/** Accept only known keys with the right types; anything else falls back to the default. */
export function parseSettings(value: unknown): Settings {
  const v = value && typeof value === "object" ? (value as Record<string, unknown>) : {};
  return {
    openWith: v.openWith === "single" || v.openWith === "double" ? v.openWith : defaults.openWith,
    animations: typeof v.animations === "boolean" ? v.animations : defaults.animations,
    startHere: typeof v.startHere === "boolean" ? v.startHere : defaults.startHere,
  };
}

function load(): Settings {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    return parseSettings(raw ? JSON.parse(raw) : null);
  } catch {
    return defaults;
  }
}

interface SettingsStore extends Settings {
  set: (patch: Partial<Settings>) => void;
}

export const useSettings = create<SettingsStore>((set, get) => ({
  ...load(),
  set: (patch) => {
    set(patch);
    const { openWith, animations, startHere } = get();
    try {
      localStorage.setItem(SETTINGS_KEY, JSON.stringify({ openWith, animations, startHere }));
    } catch {
      // Private window or storage blocked: the change lasts until the page reloads.
    }
  },
}));
