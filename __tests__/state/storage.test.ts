import AsyncStorage from '@react-native-async-storage/async-storage';

import {
  DEFAULT_SETTINGS,
  PROGRESS_KEY,
  SETTINGS_KEY,
  loadState,
  parseProgress,
  parseSettings,
  saveProgress,
  saveSettings,
} from '../../src/state/storage';

beforeEach(async () => {
  jest.restoreAllMocks();
  await AsyncStorage.clear();
});

describe('parseSettings', () => {
  it('falls back to defaults for missing or corrupt data', () => {
    expect(parseSettings(null)).toEqual(DEFAULT_SETTINGS);
    expect(parseSettings('not json')).toEqual(DEFAULT_SETTINGS);
    expect(parseSettings('[1,2]')).toEqual(DEFAULT_SETTINGS);
    expect(parseSettings('null')).toEqual(DEFAULT_SETTINGS);
  });

  it('keeps valid values and drops unknown ones', () => {
    expect(parseSettings(JSON.stringify({ language: 'ta', theme: 'dark', textSize: 22 }))).toEqual({
      language: 'ta',
      theme: 'dark',
      textSize: 22,
    });
    expect(parseSettings(JSON.stringify({ language: 'ta', theme: 'dark' })).textSize).toBe(17);
    expect(parseSettings(JSON.stringify({ language: 'fr', theme: 'pink', textSize: 'huge' }))).toEqual(DEFAULT_SETTINGS);
    expect(parseSettings(JSON.stringify({ textSize: 'large' })).textSize).toBe(17);
    expect(parseSettings(JSON.stringify({ textSize: 3 })).textSize).toBe(14);
    expect(parseSettings(JSON.stringify({ textSize: 99 })).textSize).toBe(26);
    expect(parseSettings(JSON.stringify({ textSize: 17.6 })).textSize).toBe(18);
  });

  it('returns a fresh object each time', () => {
    expect(parseSettings(null)).not.toBe(DEFAULT_SETTINGS);
  });
});

describe('parseProgress', () => {
  it('keeps only lesson ids with a completion date', () => {
    expect(parseProgress(JSON.stringify({ a: '2026-01-01', b: 3, c: null }))).toEqual({ a: '2026-01-01' });
    expect(parseProgress(null)).toEqual({});
    expect(parseProgress('{broken')).toEqual({});
  });
});

describe('loading and saving', () => {
  it('round-trips settings and progress', async () => {
    await saveSettings({ language: 'en', theme: 'light', textSize: 15 });
    await saveProgress({ lesson: '2026-12-15T00:00:00.000Z' });
    expect(await AsyncStorage.getItem(SETTINGS_KEY)).toBe('{"language":"en","theme":"light","textSize":15}');
    expect(await loadState()).toEqual({
      settings: { language: 'en', theme: 'light', textSize: 15 },
      progress: { lesson: '2026-12-15T00:00:00.000Z' },
    });
    expect(await AsyncStorage.getItem(PROGRESS_KEY)).toContain('lesson');
  });

  it('starts fresh when storage cannot be read', async () => {
    jest.spyOn(AsyncStorage, 'getItem').mockRejectedValueOnce(new Error('disk'));
    expect(await loadState()).toEqual({ settings: DEFAULT_SETTINGS, progress: {} });
  });

  it('ignores write failures', async () => {
    jest.spyOn(AsyncStorage, 'setItem').mockRejectedValueOnce(new Error('full')).mockRejectedValueOnce(new Error('full'));
    await expect(saveSettings(DEFAULT_SETTINGS)).resolves.toBeUndefined();
    await expect(saveProgress({})).resolves.toBeUndefined();
  });
});
