import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

import type { Language } from '../content/types';
import type { ThemePreference } from '../theme/palette';
import { clampTextSize, type TextSize } from '../theme/tokens';
import {
  DEFAULT_SETTINGS,
  loadState,
  saveProgress,
  saveSettings,
  type Progress,
  type Settings,
} from './storage';

export interface AppState {
  /** False until saved settings and progress have been read. */
  ready: boolean;
  settings: Settings;
  progress: Progress;
  setLanguage: (language: Language) => void;
  setThemePreference: (theme: ThemePreference) => void;
  setTextSize: (textSize: TextSize) => void;
  markLessonComplete: (lessonId: string) => void;
}

const AppStateContext = createContext<AppState | null>(null);

export function AppStateProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS);
  const [progress, setProgress] = useState<Progress>({});

  useEffect(() => {
    let active = true;
    loadState().then((stored) => {
      if (!active) return;
      setSettings(stored.settings);
      setProgress(stored.progress);
      setReady(true);
    });
    return () => {
      active = false;
    };
  }, []);

  const updateSettings = useCallback((change: Partial<Settings>) => {
    setSettings((current) => {
      const next = { ...current, ...change };
      void saveSettings(next);
      return next;
    });
  }, []);

  const setLanguage = useCallback((language: Language) => updateSettings({ language }), [updateSettings]);
  const setThemePreference = useCallback(
    (theme: ThemePreference) => updateSettings({ theme }),
    [updateSettings],
  );
  const setTextSize = useCallback(
    (textSize: TextSize) => updateSettings({ textSize: clampTextSize(textSize) }),
    [updateSettings],
  );

  const markLessonComplete = useCallback((lessonId: string) => {
    setProgress((current) => {
      if (current[lessonId]) return current;
      const next = { ...current, [lessonId]: new Date().toISOString() };
      void saveProgress(next);
      return next;
    });
  }, []);

  const value = useMemo<AppState>(
    () => ({ ready, settings, progress, setLanguage, setThemePreference, setTextSize, markLessonComplete }),
    [ready, settings, progress, setLanguage, setThemePreference, setTextSize, markLessonComplete],
  );

  return <AppStateContext.Provider value={value}>{children}</AppStateContext.Provider>;
}

export function useAppState(): AppState {
  const state = useContext(AppStateContext);
  if (!state) throw new Error('useAppState must be used inside <AppStateProvider>');
  return state;
}
