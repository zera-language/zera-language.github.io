import React, { createContext, useContext, useEffect, useState } from 'react';
import { en } from './en';
import { ar } from './ar';
import type { Locale, Translations } from './types';

export type Theme = 'dark' | 'light';

interface AppContextValue {
  locale: Locale;
  setLocale: (l: Locale) => void;
  t: Translations;
  theme: Theme;
  toggleTheme: () => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>(() => {
    try {
      return localStorage.getItem('zera-lang') === 'ar' ? 'ar' : 'en';
    } catch {
      return 'en';
    }
  });

  const [theme, setTheme] = useState<Theme>(() => {
    try {
      return localStorage.getItem('zera-theme') === 'light' ? 'light' : 'dark';
    } catch {
      return 'dark';
    }
  });

  useEffect(() => {
    document.documentElement.lang = locale;
    document.documentElement.dir = locale === 'ar' ? 'rtl' : 'ltr';
    try {
      localStorage.setItem('zera-lang', locale);
    } catch {
      // Ignore storage failures in private browsing.
    }
  }, [locale]);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    try {
      localStorage.setItem('zera-theme', theme);
    } catch {
      // Ignore storage failures.
    }
  }, [theme]);

  const setLocale = (next: Locale) => setLocaleState(next);
  const toggleTheme = () => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));

  return (
    <AppContext.Provider
      value={{
        locale,
        setLocale,
        t: locale === 'ar' ? ar : en,
        theme,
        toggleTheme,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useAppContext() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useAppContext must be used inside AppProvider');
  return ctx;
}
