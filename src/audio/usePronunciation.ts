import { useAudioPlayer, type AudioSource } from 'expo-audio';
import * as Speech from 'expo-speech';
import { useCallback, useEffect, useRef, useState } from 'react';

import type { LessonItem } from '../content/types';
import { findDutchVoice } from './dutchVoice';

/** Phone voice settings used when a lesson item has no recording yet. */
export const SPEECH_OPTIONS = { language: 'nl-NL', rate: 0.8 } as const;

export type Speakable = Pick<LessonItem, 'dutch' | 'audio'>;

/** 'checking' while voices load, then whether a Dutch voice exists. */
export type DutchVoiceStatus = 'checking' | 'available' | 'missing';

export interface Pronunciation {
  play: (item: Speakable) => void;
  stop: () => void;
  voiceStatus: DutchVoiceStatus;
  /** False when the item has no recording and the device has no Dutch voice. */
  canPlay: (item: Speakable) => boolean;
}

/**
 * Plays a lesson item's Dutch pronunciation: the bundled recording when there
 * is one, otherwise the device's Dutch text-to-speech voice, a little slower.
 * It never falls back to a non-Dutch voice, which would teach the wrong sounds.
 * Audio problems are swallowed so they can never break a lesson.
 */
export function usePronunciation(): Pronunciation {
  const player = useAudioPlayer(null);
  const loaded = useRef<AudioSource | null>(null);
  // Bumped on every play/stop so a slow voice lookup cannot speak a stale word.
  const request = useRef(0);
  const [voiceStatus, setVoiceStatus] = useState<DutchVoiceStatus>('checking');

  useEffect(() => {
    let active = true;
    void findDutchVoice().then((id) => {
      if (active) setVoiceStatus(id ? 'available' : 'missing');
    });
    return () => {
      active = false;
    };
  }, []);

  const stop = useCallback(() => {
    request.current += 1;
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
      const source = item.audio.source;
      if (source === null) {
        const mine = request.current;
        void findDutchVoice().then((voice) => {
          if (voice === null) {
            setVoiceStatus('missing');
            return;
          }
          setVoiceStatus('available');
          if (mine !== request.current) return;
          try {
            Speech.speak(item.dutch, { ...SPEECH_OPTIONS, voice });
          } catch {
            // speech engine unavailable: stay silent
          }
        });
        return;
      }
      try {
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

  const canPlay = useCallback(
    (item: Speakable) => item.audio.source !== null || voiceStatus !== 'missing',
    [voiceStatus],
  );

  useEffect(() => stop, [stop]);

  return { play, stop, voiceStatus, canPlay };
}
