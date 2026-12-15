import AsyncStorage from '@react-native-async-storage/async-storage';
import { fireEvent, renderRouter, screen } from 'expo-router/testing-library';

import { SETTINGS_KEY } from '../../src/state/storage';

// Two one-item lessons, to test moving from one lesson to the next.
jest.mock('../../src/content/generated/content', () => {
  const both = (text: string) => ({ ta: `த ${text}`, en: text });
  const lesson = (n: number) => ({
    id: `lesson-${n}`,
    order: n,
    title: both(`Lesson title ${n}`),
    intro: both('Intro'),
    items: [
      {
        id: `item-${n}`,
        kind: 'word',
        dutch: `Woord ${n}`,
        meaning: both(`Word ${n}`),
        pronunciation: { ta: 'வோர்ட்', latin: 'vort' },
        image: { svg: '<svg></svg>', alt: both('picture') },
        audio: { file: 'x.mp3', source: 7 },
      },
    ],
  });
  return {
    brandMarkSvg: '<svg></svg>',
    courses: [
      {
        id: 'a1',
        level: 'A1',
        title: both('Beginner'),
        description: both('First words'),
        lessons: [lesson(1), lesson(2)],
      },
    ],
  };
});

const press = async (testID: string) => fireEvent.press(await screen.findByTestId(testID));

beforeEach(async () => {
  await AsyncStorage.clear();
  await AsyncStorage.setItem(SETTINGS_KEY, JSON.stringify({ language: 'en', theme: 'light' }));
});

it('marks the next unfinished lesson and moves on after finishing', async () => {
  await renderRouter('src/app', { initialUrl: '/' });
  expect(await screen.findByTestId('home-screen')).toBeTruthy();
  expect(screen.getByText('Start here')).toBeTruthy();
  expect(screen.getByText('Start')).toBeTruthy();
  expect(screen.getByText('Start: Lesson title 1')).toBeTruthy();

  await press('start-next');
  expect(await screen.findByTestId('lesson-item-item-1')).toBeTruthy();
  expect(screen.queryByTestId('lesson-tip')).toBeNull();
  await press('lesson-next');
  expect(await screen.findByTestId('lesson-complete')).toBeTruthy();

  await press('lesson-next-lesson');
  expect(await screen.findByTestId('lesson-item-item-2')).toBeTruthy();
  await press('lesson-back');
  expect(await screen.findByTestId('home-screen')).toBeTruthy();
  expect(screen.getByText('Start: Lesson title 2')).toBeTruthy();
  expect(screen.getByText('Done')).toBeTruthy();
});
