import AsyncStorage from '@react-native-async-storage/async-storage';

import { LANGUAGES, type Language } from '../content/types';
import { THEME_PREFERENCES, type ThemePreference } from '../theme/palette';

export const SETTINGS_KEY = 'nuval.settings.v1';
export const PROGRESS_KEY = 'nuval.progress.v1';

export interface Settings {
  /** null until the learner picks a language on first launch. */
  language: Language | null;
  theme: ThemePreference;
}

/** Lesson id -> ISO date when the lesson was first completed. */
export type Progress = Record<string, string>;

export const DEFAULT_SETTINGS: Settings = { language: null, theme: 'system' };

function parseObject(raw: string | null): Record<string, unknown> | null {
  if (!raw) return null;
  try {
    const value: unknown = JSON.parse(raw);
    return value !== null && typeof value === 'object' && !Array.isArray(value)
      ? (value as Record<string, unknown>)
      : null;
  } catch {
    return null;
  }
}

/** Reads stored settings, ignoring anything missing or corrupt. */
export function parseSettings(raw: string | null): Settings {
  const value = parseObject(raw);
  if (!value) return { ...DEFAULT_SETTINGS };
  const language = LANGUAGES.includes(value.language as Language)
    ? (value.language as Language)
    : DEFAULT_SETTINGS.language;
  const theme = THEME_PREFERENCES.includes(value.theme as ThemePreference)
    ? (value.theme as ThemePreference)
    : DEFAULT_SETTINGS.theme;
  return { language, theme };
}

export function parseProgress(raw: string | null): Progress {
  const value = parseObject(raw);
  if (!value) return {};
  const progress: Progress = {};
  for (const [lessonId, completedAt] of Object.entries(value)) {
    if (typeof completedAt === 'string') progress[lessonId] = completedAt;
  }
  return progress;
}

export async function loadState(): Promise<{ settings: Settings; progress: Progress }> {
  try {
    const [settings, progress] = await Promise.all([
      AsyncStorage.getItem(SETTINGS_KEY),
      AsyncStorage.getItem(PROGRESS_KEY),
    ]);
    return { settings: parseSettings(settings), progress: parseProgress(progress) };
  } catch {
    return { settings: { ...DEFAULT_SETTINGS }, progress: {} };
  }
}

/** Saving is best effort: a full or broken disk must never stop a lesson. */
export async function saveSettings(settings: Settings): Promise<void> {
  try {
    await AsyncStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch {
    // ignore
  }
}

export async function saveProgress(progress: Progress): Promise<void> {
  try {
    await AsyncStorage.setItem(PROGRESS_KEY, JSON.stringify(progress));
  } catch {
    // ignore
  }
}
