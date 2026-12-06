import { useCallback, useEffect, useRef, useState, type PointerEvent, type ReactNode } from "react";

const THUMB = 16;
const LINE = 32;

// A System 7 scroll bar: arrow boxes at each end, a dithered track, and a
// square thumb. The browser's own bar is hidden; wheel, touch and keyboard
// scrolling still go through the native scroll container.
export function ScrollArea({ children, label }: { children: ReactNode; label: string }) {
  const content = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const [metrics, setMetrics] = useState({ top: 0, max: 0, track: 0 });
  const repeat = useRef<number | null>(null);
  const drag = useRef<{ startY: number; startTop: number } | null>(null);

  const measure = useCallback(() => {
    const el = content.current;
    if (!el) return;
    setMetrics({
      top: el.scrollTop,
      max: el.scrollHeight - el.clientHeight,
      track: track.current?.clientHeight ?? 0,
    });
  }, []);

  useEffect(() => {
    const el = content.current;
    if (!el) return;
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    if (el.firstElementChild) observer.observe(el.firstElementChild);
    measure();
    return () => observer.disconnect();
  }, [measure]);

  useEffect(() => () => stopRepeat(), []);

  function stopRepeat() {
    if (repeat.current !== null) clearInterval(repeat.current);
    repeat.current = null;
  }

  function scrollStep(delta: number) {
    content.current?.scrollBy({ top: delta });
  }

  function holdArrow(delta: number) {
    scrollStep(delta);
    stopRepeat();
    repeat.current = window.setInterval(() => scrollStep(delta), 70);
  }

  function onTrackDown(e: PointerEvent<HTMLDivElement>) {
    if (e.target !== e.currentTarget || !content.current) return;
    const thumbY = thumbTop();
    const page = content.current.clientHeight - LINE;
    holdArrow(e.nativeEvent.offsetY < thumbY ? -page : page);
  }

  function onThumbDown(e: PointerEvent<HTMLDivElement>) {
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = { startY: e.clientY, startTop: metrics.top };
  }

  function onThumbMove(e: PointerEvent<HTMLDivElement>) {
    if (!drag.current || !content.current) return;
    const range = metrics.track - THUMB;
    if (range <= 0) return;
    const dy = e.clientY - drag.current.startY;
    content.current.scrollTop = drag.current.startTop + (dy / range) * metrics.max;
  }

  function thumbTop() {
    if (metrics.max <= 0) return 0;
    return (metrics.top / metrics.max) * (metrics.track - THUMB);
  }

  const scrollable = metrics.max > 1;

  return (
    <div className={`scroll${scrollable ? " is-scrollable" : ""}`}>
      <div
        ref={content}
        className="scroll__content"
        onScroll={measure}
        tabIndex={0}
        role="region"
        aria-label={label}
      >
        <div className="scroll__inner">{children}</div>
      </div>
      <div className="scroll__bar" aria-hidden="true">
        <div
          className="scroll__arrow scroll__arrow--up"
          onPointerDown={() => holdArrow(-LINE)}
          onPointerUp={stopRepeat}
          onPointerLeave={stopRepeat}
        />
        <div ref={track} className="scroll__track" onPointerDown={onTrackDown} onPointerUp={stopRepeat} onPointerLeave={stopRepeat}>
          {scrollable && (
            <div
              className="scroll__thumb"
              style={{ top: thumbTop() }}
              onPointerDown={onThumbDown}
              onPointerMove={onThumbMove}
              onPointerUp={() => (drag.current = null)}
              onPointerCancel={() => (drag.current = null)}
            />
          )}
        </div>
        <div
          className="scroll__arrow scroll__arrow--down"
          onPointerDown={() => holdArrow(LINE)}
          onPointerUp={stopRepeat}
          onPointerLeave={stopRepeat}
        />
      </div>
    </div>
  );
}
