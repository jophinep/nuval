import { strings, translate, type StringKey } from '../../src/i18n/strings';

const TAMIL = /[஀-௿]/;

describe('strings', () => {
  it('has the same keys in Tamil and English', () => {
    expect(Object.keys(strings.ta).sort()).toEqual(Object.keys(strings.en).sort());
  });

  it('has no empty strings', () => {
    for (const lang of ['ta', 'en'] as const) {
      Object.values(strings[lang]).forEach((text) => expect(text.trim()).not.toBe(''));
    }
  });

  it('writes Tamil text in Tamil script', () => {
    (Object.keys(strings.ta) as StringKey[]).forEach((key) => expect(strings.ta[key]).toMatch(TAMIL));
  });

  it('uses the same placeholders in both languages', () => {
    const placeholders = (text: string) => (text.match(/\{\w+\}/g) ?? []).sort();
    (Object.keys(strings.en) as StringKey[]).forEach((key) =>
      expect(placeholders(strings.ta[key])).toEqual(placeholders(strings.en[key])),
    );
  });
});

describe('translate', () => {
  it('fills in placeholders', () => {
    expect(translate('en', 'stepOf', { current: 2, total: 8 })).toBe('2 of 8');
    expect(translate('ta', 'stepOf', { current: 2, total: 8 })).toBe('8-இல் 2');
  });

  it('leaves unknown placeholders visible', () => {
    expect(translate('en', 'lessonNumber')).toBe('Lesson {n}');
  });

  it('returns plain strings unchanged', () => {
    expect(translate('ta', 'listen')).toBe('கேளுங்கள்');
  });
});
