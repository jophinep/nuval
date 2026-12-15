import { useAudioPlayer, type AudioSource } from 'expo-audio';
import * as Speech from 'expo-speech';
import { useCallback, useEffect, useRef } from 'react';

import type { LessonItem } from '../content/types';

/** Phone voice settings used when a lesson item has no recording yet. */
export const SPEECH_OPTIONS = { language: 'nl-NL', rate: 0.8 } as const;

export type Speakable = Pick<LessonItem, 'dutch' | 'audio'>;

export interface Pronunciation {
  play: (item: Speakable) => void;
  stop: () => void;
}

/**
 * Plays a lesson item's Dutch pronunciation: the bundled recording when there
 * is one, otherwise the phone's Dutch text-to-speech voice, a little slower.
 * Audio problems are swallowed so they can never break a lesson.
 */
export function usePronunciation(): Pronunciation {
  const player = useAudioPlayer(null);
  const loaded = useRef<AudioSource | null>(null);

  const stop = useCallback(() => {
    try {
      player.pause();
    } catch {
      // player not ready
    }
    void Speech.stop().catch(() => undefined);
  }, [player]);

  const play = useCallback(
    (item: Speakable) => {
      stop();
      try {
        const source = item.audio.source;
        if (source === null) {
          Speech.speak(item.dutch, SPEECH_OPTIONS);
          return;
        }
        if (loaded.current === source) {
          void player.seekTo(0).catch(() => undefined);
        } else {
          player.replace(source);
          loaded.current = source;
        }
        player.play();
      } catch {
        // no audio device or unsupported format: stay silent
      }
    },
    [player, stop],
  );

  useEffect(() => stop, [stop]);

  return { play, stop };
}
