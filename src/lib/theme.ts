export const appName = "FixFlow";
export const appTagline = "Repairs for air conditioners, lifts and generators";
export const appInitials = "FF";

export type ColourMode = "light" | "dark" | "auto";

const THEME_KEY = "fixflow:theme";

export function getStoredTheme(): ColourMode {
  const value = localStorage.getItem(THEME_KEY);
  return value === "light" || value === "dark" || value === "auto" ? value : "auto";
}

function prefersDark(): boolean {
  return window.matchMedia("(prefers-color-scheme: dark)").matches;
}

export function applyTheme(mode: ColourMode): void {
  const dark = mode === "dark" || (mode === "auto" && prefersDark());
  document.documentElement.classList.toggle("dark", dark);
}

export function setStoredTheme(mode: ColourMode): void {
  localStorage.setItem(THEME_KEY, mode);
  applyTheme(mode);
}

export function watchSystemTheme(): () => void {
  const mql = window.matchMedia("(prefers-color-scheme: dark)");
  const onChange = () => {
    if (getStoredTheme() === "auto") applyTheme("auto");
  };
  mql.addEventListener("change", onChange);
  return () => mql.removeEventListener("change", onChange);
}
