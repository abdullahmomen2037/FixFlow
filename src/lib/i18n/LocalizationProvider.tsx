import { createContext, useContext, useMemo } from "react";
import type { ReactNode } from "react";
import { defaultDictionary } from "./dictionary";
import type { TranslationKey } from "./dictionary";

export type LocalizationLanguage = { code: string; isDefault: boolean; name: string };

type LocalizationValue = {
  language: string;
  languages: LocalizationLanguage[];
  setLanguage: (language: string) => void;
  t: (key: TranslationKey, fallback?: string) => string;
};

const LocalizationContext = createContext<LocalizationValue | undefined>(undefined);

// FixFlow is English only in this version. The app's words live in the dictionary below; a value
// returned by the localization service that is only a missing-key marker is never shown.
const LANGUAGES: LocalizationLanguage[] = [{ code: "en", isDefault: true, name: "English" }];

function looksMissing(value: string): boolean {
  return !value || value.trim().startsWith("[");
}

export function LocalizationProvider({ children }: { children: ReactNode }) {
  const value = useMemo<LocalizationValue>(() => ({
    language: "en",
    languages: LANGUAGES,
    setLanguage: () => undefined,
    t: (key, fallback) => {
      const text = defaultDictionary[key];
      if (text && !looksMissing(text)) return text;
      return fallback ?? key;
    }
  }), []);

  return <LocalizationContext.Provider value={value}>{children}</LocalizationContext.Provider>;
}

export function useT() {
  const context = useContext(LocalizationContext);
  if (!context) throw new Error("useT must be used within LocalizationProvider");
  return context;
}
