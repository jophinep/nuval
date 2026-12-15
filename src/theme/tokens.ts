/** Sizes tuned for older learners: body text is never below 20px. */
export const fontSize = {
  small: 20,
  body: 22,
  bodyLarge: 26,
  title: 30,
  hero: 36,
  dutch: 44,
} as const;

export const lineHeight = (size: number): number => Math.round(size * 1.4);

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

/** Minimum height for anything tappable (larger than the 48dp guideline). */
export const TAP_TARGET = 64;

/** Content column width on tablets and desktop browsers. */
export const MAX_CONTENT_WIDTH = 640;
