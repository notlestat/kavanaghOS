import { useEffect, useState } from "react";
import { lastRest, rest } from "../system/bonfire";
import { patterns, useDesktop } from "../system/desktop";
import { useWindows } from "../system/windows";
import { PixelIcon } from "../ui/PixelIcon";
import { prefersReducedMotion } from "../ui/open";

const time = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  hour: "2-digit",
  minute: "2-digit",
});

export function Bonfire() {
  const [last, setLast] = useState(lastRest);
  const [message, setMessage] = useState<string | null>(null);
  const flicker = useFlicker();

  function onRest() {
    const windows = useWindows.getState().windows;
    const data = { restedAt: new Date().toISOString(), pattern: useDesktop.getState().pattern, windows };
    if (rest(data)) {
      setLast(data);
      setMessage("You rest. The desktop is remembered.");
    } else {
      setMessage("The fire won't take. This browser isn't letting kavanaghOS save.");
    }
  }

  const savedPattern = patterns.find((p) => p.id === last?.pattern)?.label;

  return (
    <div className="bonfire">
      <div className="bonfire__fire">
        <PixelIcon name="bonfire" size={96} mirror={flicker} className="pixel-icon--inverted" />
      </div>
      <div className="bonfire__text">
        <p className="bonfire__status" aria-live="polite">
          {message ?? (last ? "The fire is lit." : "The fire is unlit.")}
        </p>
        <p className="bonfire__last">
          {last
            ? `Last rest ${time.format(new Date(last.restedAt))}. ${last.windows.length} windows, ${savedPattern}.`
            : "Rest here to save open windows and the desktop pattern."}
        </p>
      </div>
      <div className="bonfire__actions">
        <button type="button" className="mac-button mac-button--default" onClick={onRest}>
          Rest
        </button>
      </div>
    </div>
  );
}

function useFlicker() {
  const [on, setOn] = useState(false);
  useEffect(() => {
    if (prefersReducedMotion()) return;
    const id = setInterval(() => setOn((v) => !v), 360);
    return () => clearInterval(id);
  }, []);
  return on;
}
