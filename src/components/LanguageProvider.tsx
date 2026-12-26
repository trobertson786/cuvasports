"use client";

import { useCallback, useEffect, useMemo, useSyncExternalStore } from "react";
import { LanguageContext } from "@/lib/LanguageContext";
import { Lang, getTranslation, TranslationKey } from "@/lib/translations";

const STORAGE_KEY = "cuva-lang";
const listeners = new Set<() => void>();
let current: Lang | undefined;

function readLang(): Lang {
  if (current === undefined) {
    current = "en";
    try {
      if (localStorage.getItem(STORAGE_KEY) === "ur") current = "ur";
    } catch {
      // Storage blocked: stay in English.
    }
  }
  return current;
}

function subscribe(notify: () => void) {
  listeners.add(notify);
  return () => {
    listeners.delete(notify);
  };
}

export default function LanguageProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  // The stored choice lives outside React, so it is read as an external store.
  // The server snapshot is English, which matches the prerendered HTML.
  const lang = useSyncExternalStore(subscribe, readLang, () => "en" as Lang);

  useEffect(() => {
    document.documentElement.lang = lang === "ur" ? "ur" : "en-GB";
    document.documentElement.dir = lang === "ur" ? "rtl" : "ltr";
  }, [lang]);

  const setLang = useCallback((next: Lang) => {
    current = next;
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // Storage blocked: the choice still applies until the page closes.
    }
    listeners.forEach((notify) => notify());
  }, []);

  const t = useCallback(
    (key: TranslationKey) => getTranslation(lang, key),
    [lang]
  );

  const value = useMemo(
    () => ({ lang, setLang, t, isRtl: lang === "ur" }),
    [lang, setLang, t]
  );

  return (
    <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>
  );
}
