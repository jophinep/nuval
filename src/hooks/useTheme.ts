import { useColorScheme } from 'react-native';

import { useAppState } from '../state/AppState';
import { palettes, resolveScheme, type ColorScheme, type Palette } from '../theme/palette';

export interface Theme {
  scheme: ColorScheme;
  colors: Palette;
}

export function useTheme(): Theme {
  const { settings } = useAppState();
  const system = useColorScheme();
  const scheme = resolveScheme(settings.theme, system === 'dark' ? 'dark' : 'light');
  return { scheme, colors: palettes[scheme] };
}
