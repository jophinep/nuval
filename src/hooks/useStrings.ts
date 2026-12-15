import { useCallback } from 'react';

import type { Language } from '../content/types';
import { translate, type StringKey, type TranslateParams } from '../i18n/strings';
import { useAppState } from '../state/AppState';

export interface Strings {
  language: Language;
  t: (key: StringKey, params?: TranslateParams) => string;
}

/** UI text in the learner's language (English until one is chosen). */
export function useStrings(): Strings {
  const language = useAppState().settings.language ?? 'en';
  const t = useCallback(
    (key: StringKey, params?: TranslateParams) => translate(language, key, params),
    [language],
  );
  return { language, t };
}
