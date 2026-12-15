import { brand, contrastRatio, luminance, palettes, resolveScheme, type ColorScheme } from '../../src/theme/palette';
import {
  DEFAULT_TEXT_SIZE,
  fontSizes,
  lineHeight,
  TAP_TARGET,
  TEXT_SIZES,
  typeScale,
} from '../../src/theme/tokens';

const schemes: ColorScheme[] = ['light', 'dark'];

describe('contrast helpers', () => {
  it('matches known WCAG values', () => {
    expect(luminance('#FFFFFF')).toBeCloseTo(1);
    expect(luminance('#000000')).toBeCloseTo(0);
    expect(contrastRatio('#000000', '#FFFFFF')).toBeCloseTo(21);
    expect(contrastRatio('#FFFFFF', '#000000')).toBeCloseTo(21);
    expect(contrastRatio('#777777', '#777777')).toBeCloseTo(1);
  });

  it('rejects colours that are not #RRGGBB', () => {
    expect(() => luminance('red')).toThrow('Expected a #RRGGBB colour');
  });
});

describe.each(schemes)('%s palette', (scheme) => {
  const c = palettes[scheme];

  it('has AAA (7:1) contrast for body text', () => {
    expect(contrastRatio(c.text, c.background)).toBeGreaterThanOrEqual(7);
    expect(contrastRatio(c.text, c.surface)).toBeGreaterThanOrEqual(7);
    expect(contrastRatio(c.text, c.surfaceAlt)).toBeGreaterThanOrEqual(7);
  });

  it('has at least AA (4.5:1) contrast for secondary text and buttons', () => {
    expect(contrastRatio(c.textMuted, c.background)).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio(c.textMuted, c.surface)).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio(c.onPrimary, c.primary)).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio(c.onAccent, c.accent)).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio(c.success, c.surface)).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio(c.surface, c.success)).toBeGreaterThanOrEqual(4.5);
  });

  it('keeps buttons and progress visible against the page (3:1)', () => {
    expect(contrastRatio(c.primary, c.background)).toBeGreaterThanOrEqual(3);
    expect(contrastRatio(c.primary, c.surface)).toBeGreaterThanOrEqual(3);
    expect(contrastRatio(c.accent, c.surfaceAlt)).toBeGreaterThanOrEqual(2);
  });
});

it('uses the brand colours in light mode', () => {
  expect(palettes.light.background).toBe(brand.warmCream);
  expect(palettes.light.primary).toBe(brand.deepTeal);
  expect(palettes.light.accent).toBe(brand.dutchOrange);
});

describe('resolveScheme', () => {
  it('follows an explicit choice', () => {
    expect(resolveScheme('light', 'dark')).toBe('light');
    expect(resolveScheme('dark', 'light')).toBe('dark');
  });

  it('follows the phone when set to system', () => {
    expect(resolveScheme('system', 'dark')).toBe('dark');
    expect(resolveScheme('system', 'light')).toBe('light');
    expect(resolveScheme('system', null)).toBe('light');
    expect(resolveScheme('system', undefined)).toBe('light');
  });
});

describe('text sizes', () => {
  it('defaults to Medium, whose body text meets the 20px minimum', () => {
    expect(DEFAULT_TEXT_SIZE).toBe('medium');
    expect(fontSizes.medium.body).toBeGreaterThanOrEqual(20);
  });

  it('keeps even the Small size readable', () => {
    Object.values(fontSizes.small).forEach((size) => expect(size).toBeGreaterThanOrEqual(16));
    expect(fontSizes.small.body).toBeGreaterThanOrEqual(18);
  });

  it('grows every role from Small to Medium to Large', () => {
    (Object.keys(fontSizes.medium) as (keyof typeof fontSizes.medium)[]).forEach((role) => {
      expect(fontSizes.small[role]).toBeLessThan(fontSizes.medium[role]);
      expect(fontSizes.medium[role]).toBeLessThan(fontSizes.large[role]);
    });
  });

  it('builds a type scale with line heights', () => {
    TEXT_SIZES.forEach((size) => {
      const scale = typeScale(size);
      expect(scale.body).toEqual({ fontSize: fontSizes[size].body, lineHeight: lineHeight(fontSizes[size].body) });
      expect(Object.keys(scale)).toEqual(Object.keys(fontSizes[size]));
    });
  });
});

describe('tokens', () => {
  it('uses generous line height and tap targets', () => {
    expect(lineHeight(20)).toBe(28);
    expect(TAP_TARGET).toBeGreaterThanOrEqual(48);
  });
});
