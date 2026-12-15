import { act, renderHook, waitFor } from '@testing-library/react-native';
import * as Speech from 'expo-speech';

import { resetDutchVoiceLookup } from '../../src/audio/dutchVoice';
import { SPEECH_OPTIONS, usePronunciation } from '../../src/audio/usePronunciation';

// The mocks from jest.setup.js.
const player = (jest.requireMock('expo-audio') as { __player: Record<string, jest.Mock> }).__player;
const { __VOICES: VOICES } = jest.requireMock('expo-speech') as { __VOICES: unknown[] };
const getVoices = Speech.getAvailableVoicesAsync as jest.Mock;

const noRecording = { dutch: 'Dank je wel!', audio: { file: 'x.mp3', source: null } };
const recording = { dutch: 'Hallo', audio: { file: 'hallo.mp3', source: 42 } };

beforeEach(() => {
  jest.clearAllMocks();
  resetDutchVoiceLookup();
  getVoices.mockImplementation(() => Promise.resolve(VOICES));
  player.play.mockImplementation(() => undefined);
  player.pause.mockImplementation(() => undefined);
  player.seekTo.mockImplementation(() => Promise.resolve());
  (Speech.stop as jest.Mock).mockImplementation(() => Promise.resolve());
  (Speech.speak as jest.Mock).mockImplementation(() => undefined);
});

it('speaks with the Dutch voice, never the default one', async () => {
  const { result } = await renderHook(() => usePronunciation());
  await waitFor(() => expect(result.current.voiceStatus).toBe('available'));
  await act(async () => result.current.play(noRecording));
  await waitFor(() =>
    expect(Speech.speak).toHaveBeenCalledWith('Dank je wel!', { ...SPEECH_OPTIONS, voice: 'nl-voice' }),
  );
  expect(Speech.stop).toHaveBeenCalled();
  expect(player.pause).toHaveBeenCalled();
  expect(player.play).not.toHaveBeenCalled();
  expect(SPEECH_OPTIONS).toEqual({ language: 'nl-NL', rate: 0.8 });
});

it('stays silent and reports it when the device has no Dutch voice', async () => {
  getVoices.mockImplementation(() => Promise.resolve([{ identifier: 'en', language: 'en-US', name: 'English' }]));
  const { result } = await renderHook(() => usePronunciation());
  await waitFor(() => expect(result.current.voiceStatus).toBe('missing'));
  expect(result.current.canPlay(noRecording)).toBe(false);
  expect(result.current.canPlay(recording)).toBe(true);
  await act(async () => result.current.play(noRecording));
  expect(Speech.speak).not.toHaveBeenCalled();
  expect(result.current.voiceStatus).toBe('missing');
});

it('allows Listen while voices are still loading', async () => {
  getVoices.mockImplementation(() => new Promise(() => undefined));
  const { result } = await renderHook(() => usePronunciation());
  expect(result.current.voiceStatus).toBe('checking');
  expect(result.current.canPlay(noRecording)).toBe(true);
});

it('does not speak a word the learner has already moved past', async () => {
  const { result } = await renderHook(() => usePronunciation());
  await act(async () => {
    result.current.play(noRecording);
    result.current.stop();
  });
  expect(Speech.speak).not.toHaveBeenCalled();
});

it('plays a recording, and replays it from the start', async () => {
  const { result } = await renderHook(() => usePronunciation());
  await act(async () => result.current.play(recording));
  expect(player.replace).toHaveBeenCalledWith(42);
  expect(player.play).toHaveBeenCalledTimes(1);
  expect(Speech.speak).not.toHaveBeenCalled();

  await act(async () => result.current.play(recording));
  expect(player.replace).toHaveBeenCalledTimes(1);
  expect(player.seekTo).toHaveBeenCalledWith(0);
  expect(player.play).toHaveBeenCalledTimes(2);
});

it('never throws when audio fails', async () => {
  player.play.mockImplementation(() => {
    throw new Error('no audio device');
  });
  player.pause.mockImplementation(() => {
    throw new Error('not ready');
  });
  player.seekTo.mockImplementation(() => Promise.reject(new Error('seek')));
  (Speech.stop as jest.Mock).mockImplementation(() => Promise.reject(new Error('tts')));
  (Speech.speak as jest.Mock).mockImplementation(() => {
    throw new Error('tts broken');
  });
  const { result } = await renderHook(() => usePronunciation());
  await act(async () => {
    result.current.play(recording);
    result.current.play(recording);
  });
  await act(async () => result.current.play(noRecording));
  await waitFor(() => expect(Speech.speak).toHaveBeenCalled());
  expect(player.play).toHaveBeenCalled();
});

it('stops sound when the screen closes', async () => {
  const { unmount } = await renderHook(() => usePronunciation());
  (Speech.stop as jest.Mock).mockClear();
  await unmount();
  expect(Speech.stop).toHaveBeenCalled();
});
