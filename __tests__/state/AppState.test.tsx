import AsyncStorage from '@react-native-async-storage/async-storage';
import { act, render, renderHook, waitFor } from '@testing-library/react-native';
import type { ReactNode } from 'react';

import { AppStateProvider, useAppState } from '../../src/state/AppState';
import { PROGRESS_KEY, SETTINGS_KEY } from '../../src/state/storage';

const wrapper = ({ children }: { children: ReactNode }) => <AppStateProvider>{children}</AppStateProvider>;

beforeEach(async () => {
  jest.restoreAllMocks();
  await AsyncStorage.clear();
});

it('throws a clear error outside the provider', async () => {
  jest.spyOn(console, 'error').mockImplementation(() => undefined);
  function Orphan() {
    useAppState();
    return null;
  }
  await expect(render(<Orphan />)).rejects.toThrow('useAppState must be used inside <AppStateProvider>');
});

it('loads saved settings and progress', async () => {
  await AsyncStorage.setItem(SETTINGS_KEY, JSON.stringify({ language: 'ta', theme: 'dark', textSize: 22 }));
  await AsyncStorage.setItem(PROGRESS_KEY, JSON.stringify({ l1: '2026-01-01' }));
  const { result } = await renderHook(() => useAppState(), { wrapper });
  await waitFor(() => expect(result.current.ready).toBe(true));
  expect(result.current.settings).toEqual({ language: 'ta', theme: 'dark', textSize: 22 });
  expect(result.current.progress).toEqual({ l1: '2026-01-01' });
});

it('saves language, theme and text size changes', async () => {
  const { result } = await renderHook(() => useAppState(), { wrapper });
  await waitFor(() => expect(result.current.ready).toBe(true));
  await act(async () => result.current.setLanguage('en'));
  await act(async () => result.current.setThemePreference('dark'));
  await act(async () => result.current.setTextSize(15));
  expect(result.current.settings).toEqual({ language: 'en', theme: 'dark', textSize: 15 });
  expect(JSON.parse((await AsyncStorage.getItem(SETTINGS_KEY)) as string)).toEqual({ language: 'en', theme: 'dark', textSize: 15 });
  await act(async () => result.current.setTextSize(99));
  expect(result.current.settings.textSize).toBe(26);
});

it('records a lesson as done once, keeping the first date', async () => {
  const { result } = await renderHook(() => useAppState(), { wrapper });
  await waitFor(() => expect(result.current.ready).toBe(true));
  await act(async () => result.current.markLessonComplete('l1'));
  const first = result.current.progress.l1;
  expect(first).toMatch(/^\d{4}-\d{2}-\d{2}T/);
  const before = result.current.progress;
  await act(async () => result.current.markLessonComplete('l1'));
  expect(result.current.progress).toBe(before);
  expect(JSON.parse((await AsyncStorage.getItem(PROGRESS_KEY)) as string)).toEqual({ l1: first });
});

it('ignores stored data that arrives after unmount', async () => {
  let release: (value: string | null) => void = () => undefined;
  const pending = new Promise<string | null>((resolve) => (release = resolve));
  jest
    .spyOn(AsyncStorage, 'getItem')
    .mockImplementationOnce(() => pending)
    .mockImplementationOnce(() => pending);
  const { result, unmount } = await renderHook(() => useAppState(), { wrapper });
  expect(result.current.ready).toBe(false);
  await unmount();
  await act(async () => release(null));
  expect(result.current.ready).toBe(false);
});
