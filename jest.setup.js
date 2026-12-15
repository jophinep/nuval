/* global jest */
jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);

jest.mock('react-native-safe-area-context', () => require('react-native-safe-area-context/jest/mock').default);

jest.mock('expo-audio', () => {
  const player = {
    play: jest.fn(),
    pause: jest.fn(),
    replace: jest.fn(),
    seekTo: jest.fn(() => Promise.resolve()),
    remove: jest.fn(),
  };
  return { __player: player, useAudioPlayer: jest.fn(() => player) };
});

// A device with an English voice listed first and a Dutch voice after it.
jest.mock('expo-speech', () => {
  const VOICES = [
    { identifier: 'en-voice', language: 'en-US', name: 'English', quality: 'Default' },
    { identifier: 'nl-voice', language: 'nl-NL', name: 'Nederlands', quality: 'Default' },
  ];
  return {
    __VOICES: VOICES,
    VoiceQuality: { Default: 'Default', Enhanced: 'Enhanced' },
    speak: jest.fn(),
    stop: jest.fn(() => Promise.resolve()),
    getAvailableVoicesAsync: jest.fn(() => Promise.resolve(VOICES)),
  };
});
