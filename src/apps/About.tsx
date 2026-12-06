import { useWindows } from "../system/windows";
import { PixelIcon } from "../ui/PixelIcon";
import { describe } from "./registry";

// Like About This Macintosh: each open window gets a memory bar.
// The "memory" is the window's area, so bigger windows have longer bars.
export function About() {
  const windows = useWindows((s) => s.windows);
  const rows = windows.map((w) => ({ id: w.id, spec: describe(w.target), k: Math.round((w.w * w.h) / 400) }));
  const total = 1024;

  return (
    <div className="about">
      <div className="about__head">
        <PixelIcon name="dogtag" size={64} />
        <div>
          <p className="about__name">kavanaghOS</p>
          <p className="about__version">Version 0.2. Built in public.</p>
        </div>
        <dl className="about__memory-total">
          <dt>Total Memory</dt>
          <dd>{total} K</dd>
        </dl>
      </div>
      <ul className="about__rows">
        {rows.length === 0 && <li className="about__empty">No windows open.</li>}
        {rows.map((r) => (
          <li key={r.id} className="about__row">
            <PixelIcon name={r.spec.icon} size={16} />
            <span className="about__app">{r.spec.title}</span>
            <span className="about__k">{r.k} K</span>
            <span className="about__bar" aria-hidden="true">
              <span style={{ width: `${Math.min(100, (r.k / total) * 100)}%` }} />
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
