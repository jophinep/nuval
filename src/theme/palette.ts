/** Nuval brand colours. */
export const brand = {
  deepTeal: '#0B5D5E',
  dutchOrange: '#F26A1B',
  warmCream: '#FFF6E6',
} as const;

export type ColorScheme = 'light' | 'dark';
export type ThemePreference = ColorScheme | 'system';
export const THEME_PREFERENCES: readonly ThemePreference[] = ['light', 'dark', 'system'];

export interface Palette {
  background: string;
  surface: string;
  surfaceAlt: string;
  text: string;
  textMuted: string;
  primary: string;
  onPrimary: string;
  accent: string;
  onAccent: string;
  border: string;
  success: string;
  /** Tile behind illustrations; stays light so pictures read the same in dark mode. */
  imageTile: string;
  shadow: string;
}

/**
 * Both palettes are checked in tests: body text reaches WCAG AAA (7:1)
 * against backgrounds, and buttons reach at least AA (4.5:1).
 */
export const palettes: Record<ColorScheme, Palette> = {
  light: {
    background: brand.warmCream,
    surface: '#FFFFFF',
    surfaceAlt: '#F6E9D0',
    text: '#14262A',
    textMuted: '#3D4F53',
    primary: brand.deepTeal,
    onPrimary: '#FFFFFF',
    accent: brand.dutchOrange,
    onAccent: '#1A1A1A',
    border: '#D8C7A6',
    success: '#1D6B35',
    imageTile: '#FFFFFF',
    shadow: '#5A4A2A',
  },
  dark: {
    background: '#0D1B1E',
    surface: '#15292C',
    surfaceAlt: '#1E3A3D',
    text: brand.warmCream,
    textMuted: '#C9D8D4',
    primary: '#5CC8BA',
    onPrimary: '#0D1B1E',
    accent: '#FF8A3D',
    onAccent: '#1A1A1A',
    border: '#2F4F52',
    success: '#7DDB97',
    imageTile: brand.warmCream,
    shadow: '#000000',
  },
};

export function resolveScheme(
  preference: ThemePreference,
  system: ColorScheme | null | undefined,
): ColorScheme {
  if (preference === 'system') return system === 'dark' ? 'dark' : 'light';
  return preference;
}

/** Relative luminance per WCAG 2.x, for a #RRGGBB colour. */
export function luminance(hex: string): number {
  const match = /^#([0-9a-f]{6})$/i.exec(hex);
  if (!match) throw new Error(`Expected a #RRGGBB colour, got "${hex}"`);
  const value = parseInt(match[1], 16);
  const channels = [(value >> 16) & 255, (value >> 8) & 255, value & 255].map((c) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2];
}

export function contrastRatio(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}
