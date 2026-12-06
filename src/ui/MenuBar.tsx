import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { describe } from "../apps/registry";
import { patterns, useDesktop } from "../system/desktop";
import { topWindow, useWindows } from "../system/windows";
import { cleanUpWindows, openTarget } from "./open";
import { PixelIcon } from "./PixelIcon";

type MenuItem =
  | { label: string; action?: () => void; disabled?: boolean; checked?: boolean }
  | "separator";

interface Menu {
  id: string;
  title: ReactNode;
  label: string;
  items: MenuItem[];
  /** Pushed to the right end of the bar, like the classic Application menu. */
  end?: boolean;
}

const clock = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit" });

export function MenuBar() {
  const windows = useWindows((s) => s.windows);
  const pattern = useDesktop((s) => s.pattern);
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const barRef = useRef<HTMLElement>(null);
  const titleRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const front = topWindow(windows);
  const frontSpec = front ? describe(front.target) : null;
  const now = useNow();

  const menus: Menu[] = [
    {
      id: "system",
      label: "kavanaghOS",
      title: <PixelIcon name="logo" size={16} />,
      items: [
        { label: "About kavanaghOS…", action: () => openTarget({ kind: "app", app: "about" }) },
        { label: "Control Panel", action: () => openTarget({ kind: "app", app: "controls" }) },
        "separator",
        { label: "Cinema", action: () => openTarget({ kind: "app", app: "cinema" }) },
        { label: "Darkroom", action: () => openTarget({ kind: "app", app: "darkroom" }) },
        { label: "Bonfire", action: () => openTarget({ kind: "app", app: "bonfire" }) },
      ],
    },
    {
      id: "file",
      label: "File",
      title: "File",
      items: [
        { label: "Open kavanagh HD", action: () => openTarget({ kind: "folder", id: "hd" }) },
        "separator",
        {
          label: "Close Window",
          disabled: !front,
          action: () => front && useWindows.getState().close(front.id),
        },
        { label: "Close All", disabled: !front, action: () => useWindows.getState().closeAll() },
      ],
    },
    {
      id: "edit",
      label: "Edit",
      title: "Edit",
      items: ["Undo", "separator", "Cut", "Copy", "Paste", "Clear"].map((label) =>
        label === "separator" ? "separator" : { label, disabled: true },
      ),
    },
    {
      id: "view",
      label: "View",
      title: "View",
      items: patterns.map((p) => ({
        label: p.label,
        checked: p.id === pattern,
        action: () => useDesktop.getState().setPattern(p.id),
      })),
    },
    {
      id: "special",
      label: "Special",
      title: "Special",
      items: [
        { label: "Clean Up Windows", disabled: !front, action: cleanUpWindows },
        { label: "Empty Trash", disabled: true },
        "separator",
        { label: "Rest at Bonfire…", action: () => openTarget({ kind: "app", app: "bonfire" }) },
        { label: "Restart", action: () => useDesktop.getState().restart() },
      ],
    },
    {
      id: "help",
      label: "Help",
      title: "Help",
      items: [
        { label: "Start Here…", action: () => openTarget({ kind: "app", app: "welcome" }) },
        { label: "Control Panel…", action: () => openTarget({ kind: "app", app: "controls" }) },
        "separator",
        { label: "About kavanaghOS…", action: () => openTarget({ kind: "app", app: "about" }) },
      ],
    },
    {
      id: "windows",
      label: "Open windows",
      title: <PixelIcon name={frontSpec?.icon ?? "hd"} size={16} />,
      end: true,
      items: windows.length
        ? [...windows]
            .sort((a, b) => a.z - b.z)
            .map((w) => ({
              label: describe(w.target).title,
              checked: w.id === front?.id,
              action: () => useWindows.getState().focus(w.id),
            }))
        : [{ label: "No open windows", disabled: true }],
    },
  ];

  // Close the open menu on any click outside the menu bar.
  useEffect(() => {
    if (openIndex === null) return;
    const onDown = (e: PointerEvent) => {
      if (!barRef.current?.contains(e.target as Node)) setOpenIndex(null);
    };
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, [openIndex]);

  function focusItem(menuIndex: number, which: "first" | "last" | 1 | -1) {
    requestAnimationFrame(() => {
      const list = barRef.current?.querySelector<HTMLElement>(`#menu-${menus[menuIndex].id}`);
      const items = [...(list?.querySelectorAll<HTMLElement>('[role="menuitem"]:not([aria-disabled="true"]), [role="menuitemradio"]') ?? [])];
      if (!items.length) return;
      const current = items.indexOf(document.activeElement as HTMLElement);
      const next =
        which === "first" ? 0 : which === "last" ? items.length - 1 : (current + which + items.length) % items.length;
      items[next].focus();
    });
  }

  function onTitleKey(e: KeyboardEvent, i: number) {
    if (e.key === "ArrowDown" || e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      setOpenIndex(i);
      focusItem(i, "first");
    } else if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
      e.preventDefault();
      const next = (i + (e.key === "ArrowRight" ? 1 : -1) + menus.length) % menus.length;
      titleRefs.current[next]?.focus();
      if (openIndex !== null) setOpenIndex(next);
    } else if (e.key === "Escape") {
      setOpenIndex(null);
    }
  }

  function onMenuKey(e: KeyboardEvent, i: number) {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      focusItem(i, 1);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      focusItem(i, -1);
    } else if (e.key === "Escape") {
      e.preventDefault();
      setOpenIndex(null);
      titleRefs.current[i]?.focus();
    } else if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
      e.preventDefault();
      const next = (i + (e.key === "ArrowRight" ? 1 : -1) + menus.length) % menus.length;
      setOpenIndex(next);
      titleRefs.current[next]?.focus();
      focusItem(next, "first");
    } else if (e.key === "Tab") {
      setOpenIndex(null);
    }
  }

  return (
    <header className="menu-bar" ref={barRef}>
      <nav role="menubar" aria-label="Menu bar" className="menu-bar__menus">
        {menus.map((menu, i) => (
          <div key={menu.id} className={`menu-bar__slot${menu.end ? " menu-bar__slot--end" : ""}`}>
            <button
              ref={(el) => {
                titleRefs.current[i] = el;
              }}
              type="button"
              role="menuitem"
              aria-haspopup="menu"
              aria-expanded={openIndex === i}
              aria-controls={`menu-${menu.id}`}
              aria-label={typeof menu.title === "string" ? undefined : menu.label}
              className={`menu-bar__title${openIndex === i ? " is-open" : ""}${menu.id === "system" ? " menu-bar__title--logo" : ""}`}
              onClick={() => setOpenIndex(openIndex === i ? null : i)}
              onPointerEnter={() => openIndex !== null && setOpenIndex(i)}
              onKeyDown={(e) => onTitleKey(e, i)}
            >
              {menu.title}
            </button>
            {openIndex === i && (
              <ul
                className="menu"
                id={`menu-${menu.id}`}
                role="menu"
                aria-label={menu.label}
                onKeyDown={(e) => onMenuKey(e, i)}
              >
                {menu.items.map((item, k) =>
                  item === "separator" ? (
                    <li key={k} role="separator" className="menu__separator" />
                  ) : (
                    <li key={item.label} role="none">
                      <button
                        type="button"
                        role={item.checked === undefined ? "menuitem" : "menuitemradio"}
                        aria-checked={item.checked}
                        aria-disabled={item.disabled || undefined}
                        className="menu__item"
                        onClick={() => {
                          if (item.disabled) return;
                          setOpenIndex(null);
                          item.action?.();
                        }}
                      >
                        <span className="menu__check" aria-hidden="true">
                          {item.checked ? "✓" : ""}
                        </span>
                        {item.label}
                      </button>
                    </li>
                  ),
                )}
              </ul>
            )}
          </div>
        ))}
      </nav>

      <time className="menu-bar__clock" dateTime={now.toISOString()}>
        {clock.format(now)}
      </time>
    </header>
  );
}

function useNow() {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 10_000);
    return () => clearInterval(id);
  }, []);
  return now;
}
