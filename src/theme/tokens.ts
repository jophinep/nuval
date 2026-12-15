/**
 * Text size the learner picks with the slider in Settings: the body text size
 * in px. Every other text role scales from it.
 */
export type TextSize = number;
export const TEXT_SIZE_MIN: TextSize = 14;
export const TEXT_SIZE_MAX: TextSize = 26;
export const TEXT_SIZE_STEP: TextSize = 1;
export const DEFAULT_TEXT_SIZE: TextSize = 17;

/** Where text is used, from smallest to largest. */
export type TextRole = 'caption' | 'body' | 'bodyLarge' | 'title' | 'hero' | 'dutch';

/** Size of each role relative to body text. */
export const TEXT_RATIOS: Record<TextRole, number> = {
  caption: 0.9,
  body: 1,
  bodyLarge: 1.1,
  title: 1.3,
  hero: 1.5,
  dutch: 1.9,
};

/** Rounds to a whole step and keeps the size within the slider's range. */
export function clampTextSize(size: number): TextSize {
  const stepped = Math.round(size / TEXT_SIZE_STEP) * TEXT_SIZE_STEP;
  return Math.min(TEXT_SIZE_MAX, Math.max(TEXT_SIZE_MIN, stepped));
}

export const lineHeight = (size: number): number => Math.round(size * 1.4);

export interface TextToken {
  fontSize: number;
  lineHeight: number;
}

export type TypeScale = Record<TextRole, TextToken>;

export function typeScale(body: TextSize): TypeScale {
  const scale = {} as TypeScale;
  for (const role of Object.keys(TEXT_RATIOS) as TextRole[]) {
    const fontSize = Math.round(body * TEXT_RATIOS[role]);
    scale[role] = { fontSize, lineHeight: lineHeight(fontSize) };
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
