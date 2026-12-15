import { act, renderHook } from '@testing-library/react-native';
import * as Speech from 'expo-speech';

import { SPEECH_OPTIONS, usePronunciation } from '../../src/audio/usePronunciation';

// The mock player from jest.setup.js.
const player = (jest.requireMock('expo-audio') as { __player: Record<string, jest.Mock> }).__player;

const noRecording = { dutch: 'Hallo', audio: { file: 'hallo.mp3', source: null } };
const recording = { dutch: 'Hallo', audio: { file: 'hallo.mp3', source: 42 } };

beforeEach(() => {
  jest.clearAllMocks();
  player.play.mockImplementation(() => undefined);
  player.pause.mockImplementation(() => undefined);
  player.seekTo.mockImplementation(() => Promise.resolve());
  (Speech.stop as jest.Mock).mockImplementation(() => Promise.resolve());
});

it('uses the phone voice, slowly, when there is no recording', async () => {
  const { result } = await renderHook(() => usePronunciation());
  await act(async () => result.current.play(noRecording));
  expect(Speech.stop).toHaveBeenCalled();
  expect(player.pause).toHaveBeenCalled();
  expect(Speech.speak).toHaveBeenCalledWith('Hallo', SPEECH_OPTIONS);
  expect(SPEECH_OPTIONS).toEqual({ language: 'nl-NL', rate: 0.8 });
  expect(player.play).not.toHaveBeenCalled();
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
  const { result } = await renderHook(() => usePronunciation());
  await act(async () => {
    result.current.play(recording);
    result.current.play(recording);
  });
  expect(player.play).toHaveBeenCalled();
});

it('stops sound when the screen closes', async () => {
  const { unmount } = await renderHook(() => usePronunciation());
  (Speech.stop as jest.Mock).mockClear();
  await unmount();
  expect(Speech.stop).toHaveBeenCalled();
});
