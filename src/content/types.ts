/** Languages the learner can choose for instructions and meanings. */
export type Language = 'ta' | 'en';

export const LANGUAGES: readonly Language[] = ['ta', 'en'];

/** Text written in every instruction language. */
export type Localized = Record<Language, string>;

export type CefrLevel = 'A1' | 'A2' | 'B1' | 'B2';

export type ItemKind = 'word' | 'phrase' | 'sentence';

export interface LessonItem {
  id: string;
  kind: ItemKind;
  /** The Dutch word or sentence being taught. */
  dutch: string;
  meaning: Localized;
  /** How to say it: Tamil script for everyone, plus a Latin respelling. */
  pronunciation: { ta: string; latin: string };
  tip?: Localized;
  /** The illustration, inlined as SVG markup so it works offline. */
  image: { svg: string; alt: Localized };
  /**
   * A bundled recording. `source` is null until a recording is added, in
   * which case the app falls back to the phone's Dutch text-to-speech voice.
   */
  audio: { file: string; source: number | null };
}

export interface Lesson {
  id: string;
  /** Position within its course, starting at 1. */
  order: number;
  title: Localized;
  intro: Localized;
  items: LessonItem[];
}

export interface Course {
  id: string;
  level: CefrLevel;
  title: Localized;
  description: Localized;
  lessons: Lesson[];
}
