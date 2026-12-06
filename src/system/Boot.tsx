import { useEffect, useState } from "react";
import { CoverIcon } from "../ui/CoverIcon";
import type { IconName } from "../ui/CoverIcon";

// Startup: a grey screen with the startup icon, then the welcome box with a
// progress bar while extension icons march along the bottom, like System 7.
// The status lines read like a mission briefing.

const BRIEFING = [
  "Briefing operator…",
  "Mounting kavanagh HD…",
  "Loading the archive…",
  "Developing film…",
  "Lighting the bonfire…",
];
const EXTENSIONS: IconName[] = ["dogtag", "hd", "hanger", "film", "camera", "bonfire"];
const ICON_MS = 700;
const STEP_MS = 420;

export function Boot({ onDone }: { onDone: () => void }) {
  const [reduced] = useState(() => window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  const [phase, setPhase] = useState<"icon" | "welcome">(reduced ? "welcome" : "icon");
  const [step, setStep] = useState(reduced ? BRIEFING.length : 0);

  useEffect(() => {
    if (phase === "icon") {
      const id = setTimeout(() => setPhase("welcome"), ICON_MS);
      return () => clearTimeout(id);
    }
    const id = setTimeout(
      () => (step < BRIEFING.length ? setStep(step + 1) : onDone()),
      step < BRIEFING.length ? STEP_MS : 500,
    );
    return () => clearTimeout(id);
  }, [phase, step, onDone]);

  useEffect(() => {
    window.addEventListener("keydown", onDone);
    return () => window.removeEventListener("keydown", onDone);
  }, [onDone]);

  const progress = step / BRIEFING.length;
  const shownExtensions = Math.round(progress * EXTENSIONS.length);

  return (
    <div className="boot" onPointerDown={onDone} role="status" aria-label="Starting kavanaghOS">
      {phase === "icon" ? (
        <div className="boot__icon">
          <CoverIcon name="bonfire" size={64} />
        </div>
      ) : (
        <div className="boot__welcome">
          <p className="boot__kicker">51.5072° N&ensp;0.1276° W&ensp;London</p>
          <p className="boot__title">
            Welcome to <strong>kavanaghOS</strong>
          </p>
          <p className="boot__status">{BRIEFING[Math.min(step, BRIEFING.length - 1)]}</p>
          <div className="boot__bar" aria-hidden="true">
            <div className="boot__fill" style={{ width: `${progress * 100}%` }} />
          </div>
        </div>
      )}
      <div className="boot__extensions" aria-hidden="true">
        {EXTENSIONS.slice(0, phase === "welcome" ? shownExtensions : 0).map((name) => (
          <CoverIcon key={name} name={name} />
        ))}
      </div>
      <p className="boot__skip">Press any key to skip</p>
    </div>
  );
}
