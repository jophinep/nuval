/** Text size the learner picks in Settings. */
export type TextSize = 'small' | 'medium' | 'large';
export const TEXT_SIZES: readonly TextSize[] = ['small', 'medium', 'large'];
export const DEFAULT_TEXT_SIZE: TextSize = 'medium';

/** Where text is used, from smallest to largest. */
export type TextRole = 'caption' | 'body' | 'bodyLarge' | 'title' | 'hero' | 'dutch';

/**
 * Font sizes per text size. Medium keeps body text at 20px, the minimum in the
 * design brief; Small is an explicit learner choice for denser screens.
 */
export const fontSizes: Record<TextSize, Record<TextRole, number>> = {
  small: { caption: 16, body: 18, bodyLarge: 20, title: 24, hero: 28, dutch: 34 },
  medium: { caption: 18, body: 20, bodyLarge: 22, title: 26, hero: 30, dutch: 38 },
  large: { caption: 20, body: 24, bodyLarge: 28, title: 32, hero: 38, dutch: 46 },
};

export const lineHeight = (size: number): number => Math.round(size * 1.4);

export interface TextToken {
  fontSize: number;
  lineHeight: number;
}

export type TypeScale = Record<TextRole, TextToken>;

export function typeScale(size: TextSize): TypeScale {
  const sizes = fontSizes[size];
  const scale = {} as TypeScale;
  for (const role of Object.keys(sizes) as TextRole[]) {
    scale[role] = { fontSize: sizes[role], lineHeight: lineHeight(sizes[role]) };
  }
  return scale;
}

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
} as const;

export const radius = {
  md: 16,
  lg: 24,
  pill: 999,
} as const;

/** Minimum height for anything tappable, at every text size (larger than the 48dp guideline). */
export const TAP_TARGET = 64;

/** Content column width on tablets and desktop browsers. */
export const MAX_CONTENT_WIDTH = 640;
