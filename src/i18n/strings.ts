import type { Language } from '../content/types';

const en = {
  appName: 'நுவல் Nuval',
  tagline: 'Learn Dutch, one step at a time',
  loading: 'Loading…',
  settings: 'Settings',
  language: 'Language',
  appearance: 'Colours',
  textSize: 'Text size',
  textSmaller: 'Smaller',
  textLarger: 'Larger',
  textSizeSample: 'Hallo! Lessons will look like this.',
  themeLight: 'Light',
  themeDark: 'Dark',
  themeSystem: 'Same as phone',
  selected: 'Selected',
  back: 'Back',
  lessons: 'Lessons',
  lessonNumber: 'Lesson {n}',
  itemCount: '{n} words and phrases',
  progressSummary: '{done} of {total} lessons done',
  startHere: 'Start here',
  start: 'Start',
  done: 'Done',
  practiseAgain: 'Practise again',
  listen: 'Listen',
  listenHint: 'Plays the Dutch pronunciation',
  noDutchVoiceTitle: 'Sound not available',
  noDutchVoiceBody:
    'This device has no Dutch voice. Ask a family member to add the "Nederlands" voice in the speech settings, then open the lesson again.',
  next: 'Next',
  previous: 'Previous',
  finish: 'Finish',
  meaning: 'Meaning',
  pronunciation: 'Say it like this',
  tip: 'Tip',
  stepOf: '{current} of {total}',
  lessonComplete: 'Well done! Lesson complete.',
  lessonCompleteBody: 'You learned {n} new Dutch words and phrases.',
  nextLesson: 'Next lesson',
  backToLessons: 'Back to lessons',
  repeatLesson: 'Repeat this lesson',
  lessonNotFound: 'Sorry, this lesson could not be found.',
};

export type StringKey = keyof typeof en;

const ta: Record<StringKey, string> = {
  appName: 'நுவல் Nuval',
  tagline: 'டச்சு மொழியை படிப்படியாகக் கற்போம்',
  loading: 'ஏற்றுகிறது…',
  settings: 'அமைப்புகள்',
  language: 'மொழி',
  appearance: 'வண்ணங்கள்',
  textSize: 'எழுத்து அளவு',
  textSmaller: 'சிறிதாக்கு',
  textLarger: 'பெரிதாக்கு',
  textSizeSample: 'Hallo! பாடங்கள் இப்படித் தெரியும்.',
  themeLight: 'பகல் வண்ணம்',
  themeDark: 'இரவு வண்ணம்',
  themeSystem: 'கைபேசி போலவே',
  selected: 'தேர்ந்தெடுக்கப்பட்டது',
  back: 'பின்செல்',
  lessons: 'பாடங்கள்',
  lessonNumber: 'பாடம் {n}',
  itemCount: '{n} சொற்களும் வாக்கியங்களும்',
  progressSummary: '{total} பாடங்களில் {done} முடிந்தது',
  startHere: 'இங்கே தொடங்குங்கள்',
  start: 'தொடங்கு',
  done: 'முடிந்தது',
  practiseAgain: 'மீண்டும் பயிற்சி',
  listen: 'கேளுங்கள்',
  listenHint: 'டச்சு உச்சரிப்பை ஒலிக்கச் செய்யும்',
  noDutchVoiceTitle: 'ஒலி கிடைக்கவில்லை',
  noDutchVoiceBody:
    'இந்தச் சாதனத்தில் டச்சு குரல் இல்லை. பேச்சு அமைப்புகளில் "Nederlands" குரலைச் சேர்க்க குடும்பத்தினரின் உதவியைக் கேளுங்கள், பிறகு பாடத்தை மீண்டும் திறக்கவும்.',
  next: 'அடுத்து',
  previous: 'முந்தையது',
  finish: 'முடிக்கவும்',
  meaning: 'பொருள்',
  pronunciation: 'இப்படிச் சொல்லுங்கள்',
  tip: 'குறிப்பு',
  stepOf: '{total}-இல் {current}',
  lessonComplete: 'அருமை! பாடம் முடிந்தது.',
  lessonCompleteBody: 'நீங்கள் {n} புதிய டச்சுச் சொற்களைக் கற்றீர்கள்.',
  nextLesson: 'அடுத்த பாடம்',
  backToLessons: 'பாடங்களுக்குத் திரும்பு',
  repeatLesson: 'இந்தப் பாடத்தை மீண்டும் படி',
  lessonNotFound: 'மன்னிக்கவும், இந்தப் பாடம் கிடைக்கவில்லை.',
};

export const strings: Record<Language, Record<StringKey, string>> = { en, ta };

export type TranslateParams = Record<string, string | number>;

export function translate(language: Language, key: StringKey, params: TranslateParams = {}): string {
  return strings[language][key].replace(/\{(\w+)\}/g, (match, name: string) =>
    name in params ? String(params[name]) : match,
  );
}
