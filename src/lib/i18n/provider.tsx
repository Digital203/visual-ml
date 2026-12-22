"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { DEFAULT_LOCALE, LOCALE_STORAGE_KEY, type Locale } from "./config";
import { UI, type UICopy } from "./ui";

interface LocaleContextValue {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  toggle: () => void;
  t: UICopy;
}

const LocaleContext = createContext<LocaleContextValue | null>(null);

function persistLocale(locale: Locale) {
  try {
    window.localStorage.setItem(LOCALE_STORAGE_KEY, locale);
    // Cookie lets server routes answer in the same language as the interface.
    document.cookie = `${LOCALE_STORAGE_KEY}=${locale}; path=/; max-age=31536000; samesite=lax`;
  } catch {
    // storage unavailable (private mode)
  }
}

function readInitialLocale(): Locale {
  if (typeof window === "undefined") return DEFAULT_LOCALE;
  try {
    const stored =
      window.localStorage.getItem(LOCALE_STORAGE_KEY) ??
      document.cookie
        .split("; ")
        .find((c) => c.startsWith(`${LOCALE_STORAGE_KEY}=`))
        ?.split("=")[1];
    if (stored === "zh" || stored === "en") return stored;
  } catch {
    // storage unavailable (private mode) — fall back to default
  }
  return DEFAULT_LOCALE;
}

export function LocaleProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>(DEFAULT_LOCALE);

  // Read the stored choice after mount so server and client markup agree.
  // Deferred to a frame: avoids a synchronous setState inside the effect body
  // (and thus a cascading render) flagged by the React Compiler lint rules.
  useEffect(() => {
    const id = requestAnimationFrame(() => {
      const initial = readInitialLocale();
      setLocaleState(initial);
      persistLocale(initial);
    });
    return () => cancelAnimationFrame(id);
  }, []);

  useEffect(() => {
    document.documentElement.lang = locale === "zh" ? "zh-CN" : "en";
  }, [locale]);

  const setLocale = useCallback((next: Locale) => {
    setLocaleState(next);
    persistLocale(next);
  }, []);

  const toggle = useCallback(() => {
    setLocaleState((current) => {
      const next: Locale = current === "zh" ? "en" : "zh";
      persistLocale(next);
      return next;
    });
  }, []);

  const value = useMemo<LocaleContextValue>(
    () => ({ locale, setLocale, toggle, t: UI[locale] }),
    [locale, setLocale, toggle]
  );

  return <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>;
}

export function useLocale(): LocaleContextValue {
  const ctx = useContext(LocaleContext);
  if (!ctx) throw new Error("useLocale must be used inside <LocaleProvider>");
  return ctx;
}
