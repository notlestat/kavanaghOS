import { lazy, StrictMode, Suspense } from "react";
import { createRoot } from "react-dom/client";
// Open-licence fonts (OFL 1.1), bundled so the OS looks the same everywhere.
import "@fontsource/hanken-grotesk/400.css";
import "@fontsource/hanken-grotesk/500.css";
import "@fontsource/zen-kaku-gothic-new/400.css";
import "./styles.css";
import { App } from "./App";

// Annotation toolbar for design feedback. Development only: the import sits
// behind import.meta.env.DEV, so production builds leave it out entirely.
const Agentation = import.meta.env.DEV
  ? lazy(() => import("agentation").then((m) => ({ default: m.Agentation })))
  : null;

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
    {Agentation && (
      <Suspense fallback={null}>
        <Agentation endpoint="http://localhost:4747" />
      </Suspense>
    )}
  </StrictMode>,
);
