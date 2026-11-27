"use client";

import {
  createContext,
  useContext,
  useCallback,
  useEffect,
  useMemo,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import {
  DEFAULT_LOCALE,
  isLocale,
  translate,
  type Locale,
  type TranslationKey,
} from "@/lib/i18n";

interface LanguageContextValue {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  t: (key: TranslationKey) => string;
}

const LanguageContext = createContext<LanguageContextValue>({
  locale: DEFAULT_LOCALE,
  setLocale: () => undefined,
  t: (key) => translate(DEFAULT_LOCALE, key),
});

const listeners = new Set<() => void>();
let clientLocale: Locale | undefined;

function getCookieLocale(): Locale | null {
  const value = document.cookie
    .split("; ")
    .find((cookie) => cookie.startsWith("bela-locale="))
    ?.slice("bela-locale=".length);
  return isLocale(value) ? value : null;
}

function getSavedLocale(): Locale {
  try {
    const stored = window.localStorage.getItem("bela-locale");
    if (isLocale(stored)) return stored;
  } catch (error) {
    console.error("Unable to read the saved BELA language preference.", error);
  }
  return getCookieLocale() ?? DEFAULT_LOCALE;
}

function getClientSnapshot() {
  if (typeof window === "undefined") return DEFAULT_LOCALE;
  clientLocale ??= getSavedLocale();
  return clientLocale;
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function persistLocale(locale: Locale) {
  document.documentElement.lang = locale === "pt" ? "pt-GW" : locale;
  document.title = `BELA — ${translate(locale, "tagline")}`;
  document.cookie = `bela-locale=${locale}; Path=/; Max-Age=31536000; SameSite=Lax`;
  try {
    window.localStorage.setItem("bela-locale", locale);
  } catch (error) {
    console.error("Unable to save the BELA language preference.", error);
  }
}

export function LanguageProvider({ children }: { children: ReactNode }) {
  const locale = useSyncExternalStore(
    subscribe,
    getClientSnapshot,
    () => DEFAULT_LOCALE,
  );
  const setLocale = useCallback((nextLocale: Locale) => {
    clientLocale = nextLocale;
    persistLocale(nextLocale);
    listeners.forEach((listener) => listener());
  }, []);

  useEffect(() => {
    persistLocale(locale);
  }, [locale]);

  const value = useMemo(
    () => ({
      locale,
      setLocale,
      t: (key: TranslationKey) => translate(locale, key),
    }),
    [locale, setLocale],
  );

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage() {
  return useContext(LanguageContext);
}
