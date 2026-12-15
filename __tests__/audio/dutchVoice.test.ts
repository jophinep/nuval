import * as Speech from 'expo-speech';

import {
  VOICE_LOOKUP_TIMEOUT_MS,
  findDutchVoice,
  pickDutchVoice,
  resetDutchVoiceLookup,
  type VoiceInfo,
} from '../../src/audio/dutchVoice';

const voice = (identifier: string, language: string, name = identifier, quality = 'Default'): VoiceInfo =>
  ({ identifier, language, name, quality }) as VoiceInfo;

const getVoices = Speech.getAvailableVoicesAsync as jest.Mock;

beforeEach(() => {
  resetDutchVoiceLookup();
  getVoices.mockReset();
});

afterEach(() => {
  jest.useRealTimers();
});

describe('pickDutchVoice', () => {
  it('never picks a non-Dutch voice', () => {
    expect(pickDutchVoice([voice('en', 'en-US'), voice('ta', 'ta-IN')])).toBeUndefined();
    expect(pickDutchVoice([])).toBeUndefined();
  });

  it('finds Dutch voices in any notation', () => {
    expect(pickDutchVoice([voice('en', 'en-US'), voice('nl', 'nl')])?.identifier).toBe('nl');
    expect(pickDutchVoice([voice('android', 'nl_NL')])?.identifier).toBe('android');
    expect(pickDutchVoice([voice('belgian', 'nl-BE')])?.identifier).toBe('belgian');
  });

  it('prefers Netherlands Dutch, then enhanced, then natural/online voices', () => {
    expect(pickDutchVoice([voice('be', 'nl-BE'), voice('nl', 'nl-NL')])?.identifier).toBe('nl');
    expect(
      pickDutchVoice([voice('plain', 'nl-NL'), voice('good', 'nl-NL', 'x', 'Enhanced')])?.identifier,
    ).toBe('good');
    expect(
      pickDutchVoice([voice('plain', 'nl-NL', 'Frank'), voice('g', 'nl-NL', 'Google Nederlands')])?.identifier,
    ).toBe('g');
  });
});

describe('findDutchVoice', () => {
  it('returns the Dutch voice and remembers it', async () => {
    getVoices.mockResolvedValue([voice('en', 'en-US'), voice('nl-voice', 'nl-NL')]);
    expect(await findDutchVoice()).toBe('nl-voice');
    expect(await findDutchVoice()).toBe('nl-voice');
    expect(getVoices).toHaveBeenCalledTimes(1);
  });

  it('asks again later when no Dutch voice was found', async () => {
    getVoices.mockResolvedValueOnce([voice('en', 'en-US')]).mockResolvedValueOnce([voice('nl', 'nl-NL')]);
    expect(await findDutchVoice()).toBeNull();
    expect(await findDutchVoice()).toBe('nl');
  });

  it('treats a failed lookup as no voice', async () => {
    getVoices.mockRejectedValueOnce(new Error('no speech engine'));
    expect(await findDutchVoice()).toBeNull();
  });

  it('gives up if the voice list never arrives', async () => {
    jest.useFakeTimers();
    getVoices.mockReturnValueOnce(new Promise(() => undefined));
    const result = findDutchVoice();
    jest.advanceTimersByTime(VOICE_LOOKUP_TIMEOUT_MS);
    expect(await result).toBeNull();
  });
});
