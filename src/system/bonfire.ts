import { patterns, type Pattern } from "./desktop";
import { fs } from "./fs";
import type { WindowState } from "./windows";

const KEY = "kavanaghos:bonfire";

export interface Rest {
  restedAt: string;
  pattern: Pattern;
  windows: WindowState[];
}

export function rest(data: Rest): boolean {
  try {
    localStorage.setItem(KEY, JSON.stringify(data));
    return true;
  } catch {
    return false;
  }
}

/** Storage is user-controlled, so anything that doesn't look like a Rest is ignored. */
export function lastRest(): Rest | null {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? parseRest(JSON.parse(raw)) : null;
  } catch {
    return null;
  }
}

export function parseRest(value: unknown): Rest | null {
  if (!value || typeof value !== "object") return null;
  const v = value as Record<string, unknown>;
  if (typeof v.restedAt !== "string" || typeof v.pattern !== "string" || !Array.isArray(v.windows)) {
    return null;
  }
  const windows = v.windows.filter(isWindow);
  if (!patterns.some((p) => p.id === v.pattern)) return null;
  return { restedAt: v.restedAt, pattern: v.pattern as Pattern, windows };
}

function isWindow(w: unknown): w is WindowState {
  if (!w || typeof w !== "object") return false;
  const o = w as Record<string, unknown>;
  const t = o.target as Record<string, unknown> | undefined;
  return (
    typeof o.id === "string" &&
    ["x", "y", "w", "h", "z"].every((k) => Number.isFinite(o[k])) &&
    !!t &&
    isTarget(t)
  );
}

function isTarget(t: Record<string, unknown>): boolean {
  if (t.kind === "app") return ["cinema", "darkroom", "bonfire", "about", "welcome", "controls"].includes(t.app as string);
  return (t.kind === "folder" || t.kind === "document") && fs.get(t.id as string)?.type === t.kind;
}
