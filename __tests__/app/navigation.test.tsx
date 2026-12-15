import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Speech from 'expo-speech';
import { fireEvent, renderRouter, screen, testRouter, waitFor } from 'expo-router/testing-library';
import { StyleSheet } from 'react-native';

import { resetDutchVoiceLookup } from '../../src/audio/dutchVoice';
import { getCourses } from '../../src/content';
import { typeScale } from '../../src/theme/tokens';
import { PROGRESS_KEY, SETTINGS_KEY } from '../../src/state/storage';

const { __VOICES: VOICES } = jest.requireMock('expo-speech') as { __VOICES: unknown[] };

const LESSON = 'a1-01-greetings';
const LESSON_COUNT = getCourses()[0].lessons.length;
const ITEMS = [
  'hallo',
  'goedemorgen',
  'goedemiddag',
  'goedenavond',
  'hoe-gaat-het',
  'goed-dank-je',
  'dank-je-wel',
  'tot-ziens',
];

const seedSettings = (language: 'ta' | 'en', theme = 'system') =>
  AsyncStorage.setItem(SETTINGS_KEY, JSON.stringify({ language, theme }));
const storedJson = async (key: string) => JSON.parse((await AsyncStorage.getItem(key)) ?? 'null');
const press = async (testID: string) => fireEvent.press(await screen.findByTestId(testID));

beforeEach(async () => {
  jest.clearAllMocks();
  jest.restoreAllMocks();
  resetDutchVoiceLookup();
  (Speech.getAvailableVoicesAsync as jest.Mock).mockImplementation(() => Promise.resolve(VOICES));
  await AsyncStorage.clear();
});

it('shows the logo while saved data loads', async () => {
  const never = () => new Promise<string | null>(() => undefined);
  jest.spyOn(AsyncStorage, 'getItem').mockImplementationOnce(never).mockImplementationOnce(never);
  await renderRouter('src/app', { initialUrl: '/' });
  expect(await screen.findByTestId('loading-screen')).toBeTruthy();
  expect(screen.getByLabelText('நுவல் Nuval')).toBeTruthy();
});

it('first launch in Tamil: pick a language, finish lesson 1, see it marked done', async () => {
  await renderRouter('src/app', { initialUrl: '/' });

  // Language picker is bilingual.
  expect(await screen.findByTestId('language-screen')).toBeTruthy();
  expect(screen.getByText('Choose your language')).toBeTruthy();
  await press('choose-ta');

  // Home, in Tamil.
  expect(await screen.findByTestId('home-screen')).toBeTruthy();
  expect(await storedJson(SETTINGS_KEY)).toEqual({ language: 'ta', theme: 'system', textSize: 17 });
  expect(screen.getAllByText(`${LESSON_COUNT} பாடங்களில் 0 முடிந்தது`).length).toBeGreaterThan(0);
  expect(screen.getByText('இங்கே தொடங்குங்கள்')).toBeTruthy();
  await press('start-next');

  // First item: Dutch, Tamil pronunciation, Tamil meaning, picture alt text in Tamil.
  expect(await screen.findByTestId('lesson-item-hallo')).toBeTruthy();
  expect(screen.getByText('Hallo')).toBeTruthy();
  expect(screen.getByText('ஹ-லோ')).toBeTruthy();
  expect(screen.queryByText('HAH-loh')).toBeNull();
  expect(screen.getByText('வணக்கம்')).toBeTruthy();
  expect(screen.getByLabelText(/சேலை அணிந்த ஒரு பெண்ணும்/)).toBeTruthy();
  expect(screen.getByText('8-இல் 1')).toBeTruthy();
  expect(screen.queryByTestId('lesson-previous')).toBeNull();
  await waitFor(() =>
    expect(Speech.speak).toHaveBeenCalledWith('Hallo', expect.objectContaining({ voice: 'nl-voice' })),
  );

  await press('lesson-listen');
  await waitFor(() => expect(Speech.speak).toHaveBeenCalledTimes(2));

  // Forward, back, then through to the end.
  await press('lesson-next');
  expect(await screen.findByTestId('lesson-item-goedemorgen')).toBeTruthy();
  await press('lesson-previous');
  expect(await screen.findByTestId('lesson-item-hallo')).toBeTruthy();
  for (const id of ITEMS.slice(1)) {
    await press('lesson-next');
    expect(await screen.findByTestId(`lesson-item-${id}`)).toBeTruthy();
  }
  expect(screen.getByText('முடிக்கவும்')).toBeTruthy();
  await press('lesson-next');

  expect(await screen.findByTestId('lesson-complete')).toBeTruthy();
  expect(screen.getByText('அருமை! பாடம் முடிந்தது.')).toBeTruthy();
  expect(Object.keys(await storedJson(PROGRESS_KEY))).toEqual([LESSON]);

  // Lesson 1 leads straight on to lesson 2.
  expect(screen.queryByTestId('lesson-to-list')).toBeNull();
  await press('lesson-next-lesson');
  expect(await screen.findByTestId('lesson-item-hoe-heet-je')).toBeTruthy();

  await press('lesson-back');
  expect(await screen.findByTestId('home-screen')).toBeTruthy();
  expect(screen.getByText('முடிந்தது')).toBeTruthy();
  expect(screen.getAllByText(`${LESSON_COUNT} பாடங்களில் 1 முடிந்தது`).length).toBeGreaterThan(0);
  expect(screen.getByTestId('start-next')).toBeTruthy();
});

it('settings: switch colours and language, then go back', async () => {
  await seedSettings('en', 'light');
  await renderRouter('src/app', { initialUrl: '/' });
  expect(await screen.findByText('Beginner (A1)')).toBeTruthy();

  await press('open-settings');
  expect(await screen.findByTestId('settings-screen')).toBeTruthy();
  expect(screen.getByRole('radio', { name: 'Light' }).props.accessibilityState.selected).toBe(true);

  await press('settings-theme-dark');
  await waitFor(() =>
    expect(screen.getByRole('radio', { name: 'Dark' }).props.accessibilityState.selected).toBe(true),
  );
  expect((await storedJson(SETTINGS_KEY)).theme).toBe('dark');
  await press('settings-theme-system');
  await press('settings-language-en');
  await press('settings-language-ta');
  expect(await screen.findByText('அமைப்புகள்')).toBeTruthy();
  expect(screen.getByText('இரவு வண்ணம்')).toBeTruthy();
  expect(await storedJson(SETTINGS_KEY)).toEqual({ language: 'ta', theme: 'system', textSize: 17 });

  await press('settings-back');
  expect(await screen.findByTestId('home-screen')).toBeTruthy();
  expect(screen.getByText('தொடக்க நிலை (A1)')).toBeTruthy();
});

it('settings: the text size slider previews while dragging and applies on release', async () => {
  await seedSettings('en');
  await renderRouter('src/app', { initialUrl: '/settings' });
  const sizeOf = (text: string) => StyleSheet.flatten(screen.getByText(text).props.style).fontSize;
  const sample = 'Hallo! Lessons will look like this.';

  expect(await screen.findByTestId('settings-screen')).toBeTruthy();
  const slider = screen.getByTestId('text-size-slider');
  expect(slider.props.accessibilityValue).toEqual({ min: 14, max: 26, now: 17 });
  expect(sizeOf('Settings')).toBe(typeScale(17).title.fontSize);
  expect(sizeOf(sample)).toBe(17);

  // Dragging changes only the preview.
  await fireEvent(slider, 'valueChange', 23.4);
  expect(sizeOf(sample)).toBe(23);
  expect(sizeOf('Settings')).toBe(typeScale(17).title.fontSize);

  // Releasing applies and saves it.
  await fireEvent(slider, 'slidingComplete', 23.4);
  await waitFor(() => expect(sizeOf('Settings')).toBe(typeScale(23).title.fontSize));
  expect((await storedJson(SETTINGS_KEY)).textSize).toBe(23);

  await press('settings-back');
  const courseTitle = await screen.findByText('Beginner (A1)');
  expect(StyleSheet.flatten(courseTitle.props.style).fontSize).toBe(typeScale(23).title.fontSize);
});

it('settings: Smaller and Larger buttons change text size without dragging', async () => {
  await seedSettings('ta');
  await renderRouter('src/app', { initialUrl: '/settings' });
  const sampleSize = () =>
    StyleSheet.flatten(screen.getByText('Hallo! பாடங்கள் இப்படித் தெரியும்.').props.style).fontSize;

  expect(await screen.findByText('எழுத்து அளவு')).toBeTruthy();
  await press('text-size-smaller');
  await waitFor(() => expect(sampleSize()).toBe(16));
  await press('text-size-larger');
  await press('text-size-larger');
  await waitFor(() => expect(sampleSize()).toBe(18));
  expect((await storedJson(SETTINGS_KEY)).textSize).toBe(18);
});

it('settings: text size stops at the ends of the range', async () => {
  await AsyncStorage.setItem(SETTINGS_KEY, JSON.stringify({ language: 'en', theme: 'light', textSize: 26 }));
  await renderRouter('src/app', { initialUrl: '/settings' });
  expect(await screen.findByTestId('settings-screen')).toBeTruthy();
  const writes = (AsyncStorage.setItem as jest.Mock).mock.calls.length;
  await press('text-size-larger');
  expect(screen.getByTestId('text-size-slider').props.accessibilityValue.now).toBe(26);
  expect((AsyncStorage.setItem as jest.Mock).mock.calls.length).toBe(writes);
});

it('settings opened directly goes back home', async () => {
  await seedSettings('en');
  await renderRouter('src/app', { initialUrl: '/settings' });
  await press('settings-back');
  expect(await screen.findByTestId('home-screen')).toBeTruthy();
});

it('the language screen returns to where it was opened from', async () => {
  await seedSettings('ta');
  await renderRouter('src/app', { initialUrl: '/' });
  expect(await screen.findByTestId('home-screen')).toBeTruthy();
  await testRouter.push('/language');
  expect(screen.getByRole('radio', { name: 'தமிழ், Tamil' }).props.accessibilityState.selected).toBe(true);
  await press('choose-en');
  expect(await screen.findByText('Beginner (A1)')).toBeTruthy();
});

it('English lesson shows the Latin guide and tips, and can be repeated', async () => {
  await seedSettings('en');
  await renderRouter('src/app', { initialUrl: `/lesson/${LESSON}` });

  expect(await screen.findByTestId('lesson-item-hallo')).toBeTruthy();
  expect(screen.getByText('HAH-loh')).toBeTruthy();
  expect(screen.getByText('ஹ-லோ')).toBeTruthy();
  expect(screen.getByText('Hello')).toBeTruthy();
  // The tip stays folded until asked for, and folds again on the next word.
  expect(screen.queryByTestId('lesson-tip')).toBeNull();
  await press('lesson-show-tip');
  expect(screen.getByText('You can say this to anyone, at any time of day.')).toBeTruthy();

  await press('lesson-next');
  expect(await screen.findByTestId('lesson-item-goedemorgen')).toBeTruthy();
  expect(screen.queryByTestId('lesson-tip')).toBeNull();
  expect(screen.getByTestId('lesson-show-tip')).toBeTruthy();
  for (let i = 1; i < ITEMS.length; i++) await press('lesson-next');
  expect(await screen.findByTestId('lesson-complete')).toBeTruthy();
  expect(screen.getByText('You learned 8 new Dutch words and phrases.')).toBeTruthy();

  await press('lesson-repeat');
  expect(await screen.findByTestId('lesson-item-hallo')).toBeTruthy();

  // Opened directly, "Lessons" goes home.
  await press('lesson-back');
  expect(await screen.findByTestId('home-screen')).toBeTruthy();
  expect(screen.getByText('Done')).toBeTruthy();
});

it('the lessons button goes back when there is history', async () => {
  await seedSettings('en');
  await renderRouter('src/app', { initialUrl: '/' });
  // Home shows the next lesson's intro on its card.
  expect(await screen.findByText('Learn to say hello, ask how someone is, and say goodbye in Dutch.')).toBeTruthy();
  expect(screen.getAllByText('8 words').length).toBeGreaterThan(0);
  await press(`lesson-card-${LESSON}`);
  expect(await screen.findByTestId('lesson-screen')).toBeTruthy();
  await press('lesson-back');
  expect(await screen.findByTestId('home-screen')).toBeTruthy();
});

it('explains, in Tamil, when the device has no Dutch voice', async () => {
  resetDutchVoiceLookup();
  (Speech.getAvailableVoicesAsync as jest.Mock).mockImplementation(() =>
    Promise.resolve([{ identifier: 'en', language: 'en-US', name: 'English', quality: 'Default' }]),
  );
  await seedSettings('ta');
  await renderRouter('src/app', { initialUrl: `/lesson/${LESSON}` });
  expect(await screen.findByTestId('no-dutch-voice')).toBeTruthy();
  expect(screen.getByText('ஒலி கிடைக்கவில்லை')).toBeTruthy();
  expect(screen.queryByTestId('lesson-listen')).toBeNull();
  expect(Speech.speak).not.toHaveBeenCalled();
  resetDutchVoiceLookup();
});

it('fits the picture to short phone screens', async () => {
  const rn = jest.requireActual('react-native');
  jest.spyOn(rn, 'useWindowDimensions').mockReturnValue({ width: 360, height: 640, scale: 2, fontScale: 1 });
  await seedSettings('en');
  await renderRouter('src/app', { initialUrl: `/lesson/${LESSON}` });
  const picture = await screen.findByTestId('illustration');
  // 24% of a 640px-tall screen, so the word, Listen and meaning fit below it.
  expect(StyleSheet.flatten(picture.props.style)).toEqual(expect.objectContaining({ width: 154, height: 154 }));
});

it('an unknown lesson shows a friendly message', async () => {
  await seedSettings('en');
  await renderRouter('src/app', { initialUrl: '/lesson/does-not-exist' });
  expect(await screen.findByText('Sorry, this lesson could not be found.')).toBeTruthy();
  await fireEvent.press(screen.getByRole('button', { name: 'Back to lessons' }));
  expect(await screen.findByTestId('home-screen')).toBeTruthy();
});

it('follows the phone in dark mode', async () => {
  const rn = jest.requireActual('react-native');
  jest.spyOn(rn, 'useColorScheme').mockReturnValue('dark');
  await seedSettings('en', 'system');
  await renderRouter('src/app', { initialUrl: '/' });
  const home = await screen.findByTestId('home-screen');
  expect(home.props.style).toEqual(expect.arrayContaining([expect.objectContaining({ backgroundColor: '#0D1B1E' })]));
});
