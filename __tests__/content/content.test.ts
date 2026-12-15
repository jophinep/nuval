import { findLesson, getCourses, localize, type Course } from '../../src/content';

const TAMIL = /[஀-௿]/;

const fixture: Course[] = [
  {
    id: 'x',
    level: 'A1',
    title: { ta: 'அ', en: 'a' },
    description: { ta: 'அ', en: 'a' },
    lessons: [
      { id: 'one', order: 1, title: { ta: 'ஒன்று', en: 'One' }, intro: { ta: 'அ', en: 'a' }, items: [] },
      { id: 'two', order: 2, title: { ta: 'இரண்டு', en: 'Two' }, intro: { ta: 'அ', en: 'a' }, items: [] },
    ],
  },
];

describe('content repository', () => {
  it('finds a lesson and the one after it', () => {
    const found = findLesson('one', fixture);
    expect(found?.lesson.id).toBe('one');
    expect(found?.course.id).toBe('x');
    expect(found?.next?.id).toBe('two');
    expect(findLesson('two', fixture)?.next).toBeUndefined();
  });

  it('returns undefined for unknown or missing ids', () => {
    expect(findLesson('nope', fixture)).toBeUndefined();
    expect(findLesson(undefined, fixture)).toBeUndefined();
  });

  it('picks text in the chosen language', () => {
    expect(localize({ ta: 'வணக்கம்', en: 'Hello' }, 'ta')).toBe('வணக்கம்');
    expect(localize({ ta: 'வணக்கம்', en: 'Hello' }, 'en')).toBe('Hello');
  });
});

describe('bundled A1 content', () => {
  const courses = getCourses();
  const lessons = courses.flatMap((course) => course.lessons);
  const items = lessons.flatMap((lesson) => lesson.items);

  it('starts with the greetings lesson', () => {
    expect(courses[0].level).toBe('A1');
    expect(findLesson('a1-01-greetings')?.lesson.order).toBe(1);
  });

  it('covers many everyday topics, in order', () => {
    const a1 = courses[0].lessons;
    expect(a1.length).toBeGreaterThanOrEqual(25);
    expect(a1.map((lesson) => lesson.order)).toEqual(a1.map((_, i) => i + 1));
    a1.forEach((lesson) => {
      expect(lesson.title.ta).toMatch(TAMIL);
      expect(lesson.intro.ta).toMatch(TAMIL);
      expect(lesson.items.length).toBeGreaterThanOrEqual(5);
    });
  });

  it('never repeats an item id, so each recording has one home', () => {
    const ids = items.map((item) => item.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('keeps lessons short', () => {
    lessons.forEach((lesson) => expect(lesson.items.length).toBeLessThanOrEqual(12));
  });

  it.each(items.map((item) => [item.id, item]))('%s has a picture, Tamil guide and both languages', (_, item) => {
    expect(item.image.svg.startsWith('<svg')).toBe(true);
    expect(item.image.alt.ta).toMatch(TAMIL);
    expect(item.image.alt.en.length).toBeGreaterThan(0);
    expect(item.meaning.ta).toMatch(TAMIL);
    expect(item.pronunciation.ta).toMatch(TAMIL);
    expect(item.pronunciation.latin.length).toBeGreaterThan(0);
    expect(item.audio.file).toMatch(/\.mp3$/);
  });
});
