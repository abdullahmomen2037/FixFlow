import { useSyncExternalStore } from "react";
import { applyTheme, getStoredTheme, setStoredTheme, watchSystemTheme } from "../../lib/theme";
import type { ColourMode } from "../../lib/theme";
import { useT } from "../../lib/i18n/LocalizationProvider";

let current: ColourMode = typeof localStorage === "undefined" ? "auto" : getStoredTheme();
const listeners = new Set<() => void>();
let watching = false;

function subscribe(listener: () => void) {
  listeners.add(listener);
  if (!watching) {
    watching = true;
    watchSystemTheme();
  }
  return () => listeners.delete(listener);
}

function snapshot(): ColourMode {
  return current;
}

function setMode(mode: ColourMode) {
  current = mode;
  setStoredTheme(mode);
  for (const listener of listeners) listener();
}

const ICONS: Record<ColourMode, { label: string }> = {
  light: { label: "theme.light" },
  dark: { label: "theme.dark" },
  auto: { label: "theme.auto" }
};

/** Light / Dark / Auto switch, keeping the design's ds-theme-switch classes. */
export function ThemeSwitch({ className = "" }: { className?: string }) {
  const mode = useSyncExternalStore(subscribe, snapshot, snapshot);
  const { t } = useT();
  if (mode === undefined) applyTheme(current);

  return (
    <div className={`ds-theme-switch ${className}`.trim()} role="group" aria-label={t("theme.label")}>
      <button type="button" className={mode === "light" ? "ds-active" : ""} aria-label={t("theme.light")} aria-pressed={mode === "light"} onClick={() => setMode("light")}>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75">
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M19.1 4.9l-1.4 1.4M6.3 17.7l-1.4 1.4" />
        </svg>
      </button>
      <button type="button" className={mode === "dark" ? "ds-active" : ""} aria-label={t("theme.dark")} aria-pressed={mode === "dark"} onClick={() => setMode("dark")}>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75">
          <path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5Z" />
        </svg>
      </button>
      <button type="button" className={mode === "auto" ? "ds-active" : ""} aria-label={t("theme.auto")} aria-pressed={mode === "auto"} onClick={() => setMode("auto")}>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75">
          <circle cx="12" cy="12" r="8" />
          <path d="M12 4a8 8 0 0 1 0 16Z" fill="currentColor" />
        </svg>
      </button>
    </div>
  );
}

export { ICONS };
