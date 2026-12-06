import { useDesktop } from "../system/desktop";
import { MENU_BAR_HEIGHT } from "../system/layout";

const STEPS = 8;

// The classic Finder open animation: outlines step from the icon out to the window.
export function ZoomRects() {
  const zoom = useDesktop((s) => s.zoom);
  const clearZoom = useDesktop((s) => s.clearZoom);
  if (!zoom) return null;
  const { from, to } = zoom;

  return (
    <div className="zoom-rects" aria-hidden="true" key={zoom.key}>
      {Array.from({ length: STEPS }, (_, i) => {
        const t = (i + 1) / STEPS;
        const lerp = (a: number, b: number) => a + (b - a) * t;
        return (
          <div
            key={i}
            className="zoom-rects__rect"
            style={{
              left: lerp(from.x, to.x),
              top: lerp(from.y, to.y) - MENU_BAR_HEIGHT,
              width: lerp(from.w, to.w),
              height: lerp(from.h, to.h),
              animationDelay: `${i * 22}ms`,
            }}
            onAnimationEnd={i === STEPS - 1 ? clearZoom : undefined}
          />
        );
      })}
    </div>
  );
}
