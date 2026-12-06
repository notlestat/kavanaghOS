import { useEffect, useRef, type CSSProperties, type PointerEvent } from "react";
import { describe } from "../apps/registry";
import { useWindows, type WindowState } from "../system/windows";
import { MENU_BAR_HEIGHT, TITLE_BAR_HEIGHT } from "../system/layout";
import { ScrollArea } from "./ScrollArea";

interface WindowProps {
  win: WindowState;
  focused: boolean;
}

const isPhone = () => window.matchMedia("(max-width: 640px)").matches;

export function Window({ win, focused }: WindowProps) {
  const spec = describe(win.target);
  const { focus, move, resize, close, toggleZoom } = useWindows.getState();
  const ref = useRef<HTMLElement>(null);
  const drag = useRef<{ dx: number; dy: number } | null>(null);
  const grow = useRef<{ px: number; py: number; w: number; h: number } | null>(null);

  useEffect(() => {
    ref.current?.focus({ preventScroll: true });
  }, []);

  function startDrag(e: PointerEvent<HTMLDivElement>) {
    if (e.button !== 0 || isPhone()) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = { dx: e.clientX - win.x, dy: e.clientY - win.y };
  }

  function onDrag(e: PointerEvent<HTMLDivElement>) {
    if (!drag.current) return;
    // Keep part of the title bar on screen so the window can always be grabbed again.
    const x = clamp(e.clientX - drag.current.dx, 64 - win.w, window.innerWidth - 64);
    const y = clamp(e.clientY - drag.current.dy, MENU_BAR_HEIGHT, window.innerHeight - TITLE_BAR_HEIGHT);
    move(win.id, x, y);
  }

  function startGrow(e: PointerEvent<HTMLDivElement>) {
    if (e.button !== 0) return;
    e.stopPropagation();
    e.currentTarget.setPointerCapture(e.pointerId);
    grow.current = { px: e.clientX, py: e.clientY, w: win.w, h: win.h };
  }

  function onGrow(e: PointerEvent<HTMLDivElement>) {
    if (!grow.current) return;
    const g = grow.current;
    resize(
      win.id,
      Math.max(spec.min.w, g.w + e.clientX - g.px),
      Math.max(spec.min.h, g.h + e.clientY - g.py),
    );
  }

  function zoom() {
    toggleZoom(win.id, {
      x: 8,
      y: MENU_BAR_HEIGHT + 8,
      w: window.innerWidth - 128,
      h: window.innerHeight - MENU_BAR_HEIGHT - 16,
    });
  }

  const titleId = `title-${win.id}`;
  const style = {
    "--x": `${win.x}px`,
    "--y": `${win.y - MENU_BAR_HEIGHT}px`,
    "--w": `${win.w}px`,
    "--h": `${win.h}px`,
    zIndex: win.z,
  } as CSSProperties;

  return (
    <section
      ref={ref}
      className={`window${focused ? " is-focused" : ""}`}
      style={style}
      role="dialog"
      aria-labelledby={titleId}
      tabIndex={-1}
      onPointerDown={() => focus(win.id)}
      onFocus={() => focus(win.id)}
    >
      <div
        className="window__titlebar"
        onPointerDown={startDrag}
        onPointerMove={onDrag}
        onPointerUp={() => (drag.current = null)}
        onPointerCancel={() => (drag.current = null)}
      >
        <button
          type="button"
          className="window__box window__close"
          aria-label={`Close ${spec.title}`}
          title="Close"
          onPointerDown={(e) => e.stopPropagation()}
          onClick={() => close(win.id)}
        />
        <h2 className="window__title" id={titleId}>
          <span>
            {spec.title}
            <span className="window__jp" lang="ja">
              {spec.jp}
            </span>
          </span>
        </h2>
        {spec.resizable && (
          <button
            type="button"
            className="window__box window__zoom"
            aria-label={`Zoom ${spec.title}`}
            title={win.unzoomed ? "Restore size" : "Fill the screen"}
            aria-pressed={!!win.unzoomed}
            onPointerDown={(e) => e.stopPropagation()}
            onClick={zoom}
          />
        )}
      </div>

      <div className="window__body">
        {spec.scroll ? <ScrollArea label={spec.title}>{spec.render(win)}</ScrollArea> : spec.render(win)}
      </div>

      {spec.resizable && (
        <div className="window__footer">
          <div
            className="window__grow"
            aria-hidden="true"
            title="Drag to resize"
            onPointerDown={startGrow}
            onPointerMove={onGrow}
            onPointerUp={() => (grow.current = null)}
            onPointerCancel={() => (grow.current = null)}
          />
        </div>
      )}
    </section>
  );
}

function clamp(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), max);
}
