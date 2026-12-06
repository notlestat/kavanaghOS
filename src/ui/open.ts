import { describe } from "../apps/registry";
import { useDesktop } from "../system/desktop";
import { MENU_BAR_HEIGHT } from "../system/layout";
import { useSettings } from "../system/settings";
import { useWindows, windowId, type Rect, type Target } from "../system/windows";

/** True when the system asks for less motion, or animations are off in Control Panel. */
export function prefersReducedMotion() {
  return !useSettings.getState().animations || window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/** Open (or bring forward) a window. `from` is the icon it came from, for the zoom rects. */
export function openTarget(target: Target, from?: DOMRect) {
  const { windows, open } = useWindows.getState();
  const existing = windows.find((w) => w.id === windowId(target));
  const rect = existing ?? newWindowRect(describe(target).size, windows.length);
  if (!existing && from && !prefersReducedMotion()) {
    useDesktop
      .getState()
      .playZoom({ x: from.x, y: from.y, w: from.width, h: from.height }, rect);
  }
  open(target, { x: rect.x, y: rect.y, w: rect.w, h: rect.h });
}

function newWindowRect(size: { w: number; h: number }, openCount: number): Rect {
  const step = (openCount % 8) * 24;
  const w = Math.min(size.w, window.innerWidth - 24);
  const h = Math.min(size.h, window.innerHeight - MENU_BAR_HEIGHT - 24);
  const x = Math.max(8, Math.min(40 + step, window.innerWidth - w - 120));
  const y = MENU_BAR_HEIGHT + 24 + step;
  return { x, y, w, h };
}

/** Clean Up Windows: cascade every open window from the top left, back to front. */
export function cleanUpWindows() {
  const { windows, move } = useWindows.getState();
  [...windows]
    .sort((a, b) => a.z - b.z)
    .forEach((w, i) => move(w.id, 40 + i * 24, MENU_BAR_HEIGHT + 24 + i * 24));
}
