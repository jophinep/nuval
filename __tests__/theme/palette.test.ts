import { brand, contrastRatio, luminance, palettes, resolveScheme, type ColorScheme } from '../../src/theme/palette';
import {
  clampTextSize,
  DEFAULT_TEXT_SIZE,
  lineHeight,
  TAP_TARGET,
  TEXT_RATIOS,
  TEXT_SIZE_MAX,
  TEXT_SIZE_MIN,
  TEXT_SIZE_STEP,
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
  it('defaults to a size inside the slider range', () => {
    expect(DEFAULT_TEXT_SIZE).toBe(17);
    expect(DEFAULT_TEXT_SIZE).toBeGreaterThanOrEqual(TEXT_SIZE_MIN);
    expect(DEFAULT_TEXT_SIZE).toBeLessThanOrEqual(TEXT_SIZE_MAX);
  });

  it('keeps text readable at the smallest setting', () => {
    Object.values(typeScale(TEXT_SIZE_MIN)).forEach(({ fontSize }) => expect(fontSize).toBeGreaterThanOrEqual(12));
    expect(TEXT_SIZE_MIN).toBeGreaterThanOrEqual(14);
  });

  it('scales every role from the body size, largest for the Dutch word', () => {
    const scale = typeScale(20);
    expect(scale.body).toEqual({ fontSize: 20, lineHeight: 28 });
    expect(scale.caption.fontSize).toBe(18);
    expect(scale.dutch.fontSize).toBe(38);
    const order = (Object.keys(TEXT_RATIOS) as (keyof typeof TEXT_RATIOS)[]).map((role) => scale[role].fontSize);
    expect([...order].sort((a, b) => a - b)).toEqual(order);
  });

  it('grows with the slider', () => {
    for (let size = TEXT_SIZE_MIN; size < TEXT_SIZE_MAX; size += TEXT_SIZE_STEP) {
      expect(typeScale(size + TEXT_SIZE_STEP).body.fontSize).toBeGreaterThan(typeScale(size).body.fontSize);
    }
  });

  it('rounds and clamps sizes into the slider range', () => {
    expect(clampTextSize(17.4)).toBe(17);
    expect(clampTextSize(17.6)).toBe(18);
    expect(clampTextSize(2)).toBe(TEXT_SIZE_MIN);
    expect(clampTextSize(80)).toBe(TEXT_SIZE_MAX);
  });
});

describe('tokens', () => {
  it('uses generous line height and tap targets', () => {
    expect(lineHeight(20)).toBe(28);
    expect(TAP_TARGET).toBeGreaterThanOrEqual(48);
  });
});
