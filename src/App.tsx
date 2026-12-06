import { useCallback, useEffect, useState } from "react";
import { lastRest } from "./system/bonfire";
import { Boot } from "./system/Boot";
import { useDesktop } from "./system/desktop";
import { MENU_BAR_HEIGHT, TITLE_BAR_HEIGHT } from "./system/layout";
import { useSettings } from "./system/settings";
import { useWindows } from "./system/windows";
import { openTarget } from "./ui/open";
import { Desktop } from "./ui/Desktop";
import { MenuBar } from "./ui/MenuBar";

const BOOTED_KEY = "kavanaghos:booted";

function hasBooted() {
  try {
    return sessionStorage.getItem(BOOTED_KEY) === "1";
  } catch {
    return false;
  }
}

// Pick up where the last bonfire rest left off. Runs once, before first paint of the desktop.
const saved = lastRest();
if (saved) {
  useDesktop.getState().setPattern(saved.pattern);
  // The screen may be smaller than when the rest was saved. Keep every title bar reachable.
  useWindows.getState().restore(
    saved.windows.map((w) => ({
      ...w,
      x: Math.min(Math.max(w.x, 0), window.innerWidth - 80),
      y: Math.min(Math.max(w.y, MENU_BAR_HEIGHT), window.innerHeight - TITLE_BAR_HEIGHT),
    })),
  );
}

export function App() {
  const bootKey = useDesktop((s) => s.bootKey);
  const [booting, setBooting] = useState(() => !hasBooted());

  // Once the desktop is showing, open Start Here for anyone who hasn't switched it off.
  useEffect(() => {
    if (!booting && useSettings.getState().startHere) openTarget({ kind: "app", app: "welcome" });
  }, [booting]);

  // Special > Restart replays the startup sequence.
  useEffect(() => {
    if (bootKey > 0) setBooting(true);
  }, [bootKey]);

  const finishBoot = useCallback(() => {
    try {
      sessionStorage.setItem(BOOTED_KEY, "1");
    } catch {
      // Not remembered. The startup plays again on the next load.
    }
    setBooting(false);
  }, []);

  return (
    <>
      <MenuBar />
      <Desktop />
      {booting && <Boot key={bootKey} onDone={finishBoot} />}
    </>
  );
}
