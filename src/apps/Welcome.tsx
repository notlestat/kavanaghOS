import { useSettings } from "../system/settings";
import { openTarget } from "../ui/open";

// The first window a new visitor sees. It explains the whole OS in five lines,
// then gets out of the way.
export function Welcome() {
  const { openWith, startHere, set } = useSettings();
  const steps: [label: string, jp: string, text: string][] = [
    [
      "Open",
      "開く",
      openWith === "single"
        ? "Click an icon once to open it."
        : "Double-click an icon to open it. Prefer one click? Turn it on in Control Panel.",
    ],
    ["Move", "動かす", "Drag a window by its striped title bar."],
    ["Close", "閉じる", "Click the small square at the top left of a window."],
    ["Find", "探す", "Every app and every open window is in the menus at the top of the screen."],
    ["Keep", "残す", "Rest at the Bonfire, and the desktop opens next time the way you left it."],
  ];

  return (
    <div className="welcome">
      <p className="spine" aria-hidden="true">
        <span>kavanaghOS ＊ Number 2</span>
        <span lang="ja">第二号</span>
      </p>
      <div className="welcome__body">
        <p className="label">Winter 2026</p>
        <h1 className="welcome__title">Start here</h1>
        <p className="welcome__jp" lang="ja">
          はじめに
        </p>
        <ol className="welcome__steps">
          {steps.map(([label, jp, text], i) => (
            <li key={label}>
              <span className="welcome__n">{String(i + 1).padStart(2, "0")}</span>
              <span className="welcome__label">
                {label}
                <span lang="ja">{jp}</span>
              </span>
              <span className="welcome__text">{text}</span>
            </li>
          ))}
        </ol>
        <div className="welcome__actions">
          <label className="mac-check">
            <input type="checkbox" checked={startHere} onChange={(e) => set({ startHere: e.target.checked })} />
            <span>Show at startup</span>
          </label>
          <button type="button" className="mac-button" onClick={() => openTarget({ kind: "app", app: "controls" })}>
            Control Panel
          </button>
          <button
            type="button"
            className="mac-button mac-button--default"
            onClick={() => openTarget({ kind: "folder", id: "hd" })}
          >
            Open kavanagh HD
          </button>
        </div>
      </div>
    </div>
  );
}
