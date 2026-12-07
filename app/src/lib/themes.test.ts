import { describe, expect, it } from 'vitest';
import {
  DEFAULT_DARK_THEME_ID,
  DEFAULT_LIGHT_THEME_ID,
  DEFAULT_THEME_ID,
  getTheme,
  resolveLegacyThemeId,
  THEMES,
  themesByFamily,
} from './themes';

// Tokens are stored as bare HSL channels ("217 67% 37%") and used as hsl(var(--x)).
const HSL_CHANNELS = /^\d{1,3}(\.\d+)? \d{1,3}(\.\d+)?% \d{1,3}(\.\d+)?%$/;
const UNIT_INTERVAL = ['surface-alpha', 'highlight', 'glow'];

function luminance(hsl: string): number {
  const [h, s, l] = hsl.split(' ').map((v) => Number.parseFloat(v));
  const a = (s / 100) * Math.min(l / 100, 1 - l / 100);
  const f = (n: number) => {
    const k = (n + h / 30) % 12;
    return l / 100 - a * Math.max(-1, Math.min(k - 3, 9 - k, 1));
  };
  const lin = (c: number) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
  return 0.2126 * lin(f(0)) + 0.7152 * lin(f(8)) + 0.0722 * lin(f(4));
}

function contrast(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

describe('theme registry', () => {
  it('has 18 themes with unique ids', () => {
    expect(THEMES).toHaveLength(18);
    expect(new Set(THEMES.map((t) => t.id)).size).toBe(THEMES.length);
  });

  it('defaults point at real themes; Porcelain Blue is the default', () => {
    expect(DEFAULT_THEME_ID).toBe('porcelain-blue');
    for (const id of [DEFAULT_THEME_ID, DEFAULT_DARK_THEME_ID, DEFAULT_LIGHT_THEME_ID]) {
      expect(THEMES.some((t) => t.id === id)).toBe(true);
    }
    expect(getTheme(DEFAULT_DARK_THEME_ID).mode).toBe('dark');
    expect(getTheme(DEFAULT_LIGHT_THEME_ID).mode).toBe('light');
  });

  it('every family is populated and every theme belongs to one', () => {
    const grouped = themesByFamily();
    expect(grouped.flatMap(([, themes]) => themes)).toHaveLength(THEMES.length);
    for (const [, themes] of grouped) expect(themes.length).toBeGreaterThan(0);
  });

  it.each(THEMES.map((t) => [t.id, t] as const))('%s has well-formed tokens', (_id, theme) => {
    for (const [key, value] of Object.entries(theme.palette)) {
      if (UNIT_INTERVAL.includes(key)) {
        const n = Number(value);
        expect(n, key).toBeGreaterThanOrEqual(0);
        expect(n, key).toBeLessThanOrEqual(1);
      } else {
        expect(value, key).toMatch(HSL_CHANNELS);
      }
    }
    expect(theme.style.radius).toBeGreaterThanOrEqual(0);
    expect(theme.name.trim()).not.toBe('');
    expect(theme.tagline.trim()).not.toBe('');
  });

  it.each(
    THEMES.map((t) => [t.id, t] as const),
  )('%s keeps body text readable (WCAG AA)', (_id, theme) => {
    const p = theme.palette;
    expect(contrast(p.foreground, p.background)).toBeGreaterThanOrEqual(4.5);
    expect(contrast(p['card-foreground'], p.card)).toBeGreaterThanOrEqual(4.5);
    expect(contrast(p['accent-foreground'], p.accent)).toBeGreaterThanOrEqual(3);
  });

  it('maps legacy ids and falls back to the default', () => {
    expect(resolveLegacyThemeId('neon')).toBe('synthwave');
    expect(resolveLegacyThemeId('nebula')).toBe('nebula');
    expect(getTheme('obsidian').id).toBe('liquid-glass');
    expect(getTheme(undefined).id).toBe(DEFAULT_THEME_ID);
  });
});
