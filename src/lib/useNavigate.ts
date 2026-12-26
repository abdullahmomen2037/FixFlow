import { useCallback } from "react";

/** Client-side navigation that the router hears (it listens for popstate). */
export function navigate(path: string): void {
  window.history.pushState({}, "", path);
  window.dispatchEvent(new PopStateEvent("popstate"));
}

export function useNavigate(): (path: string) => void {
  return useCallback((path: string) => navigate(path), []);
}
