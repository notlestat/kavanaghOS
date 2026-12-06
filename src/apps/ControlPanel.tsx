import { patterns, useDesktop } from "../system/desktop";
import { useSettings } from "../system/settings";

// General Controls, cut down to the four things that make the OS easier to use.
// Each change applies at once and is remembered in this browser.
export function ControlPanel() {
  const { openWith, animations, startHere, set } = useSettings();
  const pattern = useDesktop((s) => s.pattern);
  const systemCalm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  return (
    <form className="controls" onSubmit={(e) => e.preventDefault()}>
      <fieldset className="controls__row">
        <legend className="controls__legend">
          Desktop<span lang="ja">背景</span>
        </legend>
        <div className="controls__options controls__options--patterns">
          {patterns.map((p) => (
            <label key={p.id} className="controls__pattern">
              <input
                type="radio"
                name="pattern"
                checked={pattern === p.id}
                onChange={() => useDesktop.getState().setPattern(p.id)}
              />
              <span className={`controls__swatch desktop--${p.id}`} aria-hidden="true" />
              <span>{p.label}</span>
            </label>
          ))}
        </div>
      </fieldset>

      <fieldset className="controls__row">
        <legend className="controls__legend">
          Open icons<span lang="ja">開く</span>
        </legend>
        <div className="controls__options">
          <label className="mac-radio">
            <input type="radio" name="open" checked={openWith === "double"} onChange={() => set({ openWith: "double" })} />
            <span>With two clicks</span>
          </label>
          <label className="mac-radio">
            <input type="radio" name="open" checked={openWith === "single"} onChange={() => set({ openWith: "single" })} />
            <span>With one click</span>
          </label>
        </div>
      </fieldset>

      <fieldset className="controls__row">
        <legend className="controls__legend">
          Motion<span lang="ja">動き</span>
        </legend>
        <div className="controls__options">
          <label className="mac-check">
            <input type="checkbox" checked={animations} onChange={(e) => set({ animations: e.target.checked })} />
            <span>Zoom windows as they open</span>
          </label>
          {systemCalm && <p className="controls__note">Your system asks for less motion, so this stays off.</p>}
        </div>
      </fieldset>

      <fieldset className="controls__row">
        <legend className="controls__legend">
          Start Here<span lang="ja">はじめに</span>
        </legend>
        <div className="controls__options">
          <label className="mac-check">
            <input type="checkbox" checked={startHere} onChange={(e) => set({ startHere: e.target.checked })} />
            <span>Show at startup</span>
          </label>
        </div>
      </fieldset>
    </form>
  );
}
