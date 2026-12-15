import * as Speech from 'expo-speech';

export type VoiceInfo = Pick<Speech.Voice, 'identifier' | 'language' | 'name' | 'quality'>;

/** How long to wait for the browser or phone to list its voices. */
export const VOICE_LOOKUP_TIMEOUT_MS = 3000;

const normalize = (language: string) => language.replace('_', '-').toLowerCase();

const isDutch = (voice: VoiceInfo) => {
  const lang = normalize(voice.language);
  return lang === 'nl' || lang.startsWith('nl-');
};

/**
 * Picks the best Dutch voice, or undefined if there is none.
 *
 * Choosing a voice explicitly matters: without one, browsers speak with their
 * default (often English) voice even when the language is set to nl-NL, so
 * "je" is read as the letters "J E" instead of "yuh".
 */
export function pickDutchVoice(voices: VoiceInfo[]): VoiceInfo | undefined {
  const score = (voice: VoiceInfo) =>
    (normalize(voice.language) === 'nl-nl' ? 4 : 0) +
    (voice.quality === Speech.VoiceQuality.Enhanced ? 2 : 0) +
    (/natural|online|google/i.test(voice.name) ? 1 : 0);
  return voices.filter(isDutch).sort((a, b) => score(b) - score(a))[0];
}

let lookup: Promise<string | null> | null = null;

function withTimeout<T>(promise: Promise<T>, fallback: T): Promise<T> {
  return new Promise((resolve) => {
    const timer = setTimeout(() => resolve(fallback), VOICE_LOOKUP_TIMEOUT_MS);
    promise.then(
      (value) => {
        clearTimeout(timer);
        resolve(value);
      },
      () => {
        clearTimeout(timer);
        resolve(fallback);
      },
    );
  });
}

/**
 * The identifier of the device's Dutch voice, or null if it has none.
 * A found voice is remembered; "none" is not, so a voice the learner installs
 * later is picked up on the next try.
 */
export function findDutchVoice(): Promise<string | null> {
  if (!lookup) {
    lookup = withTimeout(Speech.getAvailableVoicesAsync(), [] as Speech.Voice[]).then((voices) => {
      const id = pickDutchVoice(voices)?.identifier ?? null;
      if (id === null) lookup = null;
      return id;
    });
  }
  return lookup;
}

/** For tests. */
export function resetDutchVoiceLookup(): void {
  lookup = null;
}
