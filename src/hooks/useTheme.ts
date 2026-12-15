import { useMemo } from 'react';
import { useColorScheme } from 'react-native';

import { useAppState } from '../state/AppState';
import { palettes, resolveScheme, type ColorScheme, type Palette } from '../theme/palette';
import { typeScale, type TextSize, type TypeScale } from '../theme/tokens';

export interface Theme {
  scheme: ColorScheme;
  colors: Palette;
  textSize: TextSize;
  /** Font size and line height for each text role, at the chosen text size. */
  text: TypeScale;
}

export function useTheme(): Theme {
  const { settings } = useAppState();
  const system = useColorScheme();
  const scheme = resolveScheme(settings.theme, system === 'dark' ? 'dark' : 'light');
  const text = useMemo(() => typeScale(settings.textSize), [settings.textSize]);
  return { scheme, colors: palettes[scheme], textSize: settings.textSize, text };
}

/** Builds a component's styles from the current type scale, rebuilt only when the text size changes. */
export function useThemedStyles<T>(factory: (text: TypeScale) => T): T {
  const { text } = useTheme();
  return useMemo(() => factory(text), [factory, text]);
}
