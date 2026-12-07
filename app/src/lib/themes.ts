/**
 * Theme registry. A theme is a palette (HSL triplets written onto :root as CSS
 * custom properties) plus a style: surface material, button finish, ambient
 * effects, corner radius and typeface. Tailwind tokens like `bg-card` and
 * `text-accent` read the palette, and `data-*` attributes on <html> switch the
 * style rules in index.css, so the whole app re-skins at runtime.
 */

export type ThemeMode = 'dark' | 'light';
export type ThemeFamily = 'vibrant' | 'glossy' | 'classy' | 'professional' | 'bold';

export type ThemeId =
  | 'nebula'
  | 'sunset'
  | 'tropic'
  | 'liquid-glass'
  | 'aurora'
  | 'graphite'
  | 'ivory'
  | 'porcelain-blue'
  | 'monochrome-print'
  | 'slate'
  | 'daylight'
  | 'synthwave'
  | 'acid'
  | 'terminal'
  | 'bubblegum'
  | 'evergreen'
  | 'rose-quartz'
  | 'sandstone';

export interface ThemePalette {
  background: string;
  foreground: string;
  card: string;
  'card-foreground': string;
  popover: string;
  'popover-foreground': string;
  primary: string;
  'primary-foreground': string;
  secondary: string;
  'secondary-foreground': string;
  muted: string;
  'muted-foreground': string;
  accent: string;
  'accent-foreground': string;
  'accent-2': string;
  destructive: string;
  'destructive-foreground': string;
  border: string;
  input: string;
  ring: string;
  sidebar: string;
  'chart-1': string;
  'chart-2': string;
  'chart-3': string;
  'chart-4': string;
  'chart-5': string;
  /** Ambient light sources. */
  'orb-1': string;
  'orb-2': string;
  'orb-3': string;
  /** 0–1 opacity of surfaces (1 = solid). */
  'surface-alpha': string;
  /** 0–1 strength of the specular top highlight. */
  highlight: string;
  /** 0–1 strength of accent glows. */
  glow: string;
}

export type FontStack = 'jakarta' | 'manrope' | 'grotesk' | 'editorial' | 'mono';

export interface ThemeStyle {
  /** Frosted translucent panels, or flat opaque ones. */
  surface: 'glass' | 'solid';
  /** Lit, beveled buttons, or flat fills. */
  buttons: 'glossy' | 'flat';
  /** Background light field: orbs + grid + 3D sphere, orbs only, or nothing. */
  ambient: 'full' | 'subtle' | 'off';
  /** Base corner radius in rem; pills follow `pill`. */
  radius: number;
  /** Radius for pill-shaped controls (buttons, chips, composer). */
  pill: string;
  font: FontStack;
}

export interface ThemeDefinition {
  id: ThemeId;
  name: string;
  tagline: string;
  family: ThemeFamily;
  mode: ThemeMode;
  style: ThemeStyle;
  palette: ThemePalette;
}

export const FAMILY_LABELS: Record<ThemeFamily, string> = {
  vibrant: 'Vibrant',
  glossy: 'Glossy',
  classy: 'Classy',
  professional: 'Professional',
  bold: 'Bold',
};

const FONTS: Record<FontStack, { sans: string; display: string }> = {
  jakarta: {
    sans: '"Plus Jakarta Sans Variable", "Segoe UI", system-ui, sans-serif',
    display: '"Plus Jakarta Sans Variable", "Segoe UI", system-ui, sans-serif',
  },
  manrope: {
    sans: '"Manrope Variable", "Segoe UI", system-ui, sans-serif',
    display: '"Manrope Variable", "Segoe UI", system-ui, sans-serif',
  },
  grotesk: {
    sans: '"Space Grotesk Variable", "Segoe UI", system-ui, sans-serif',
    display: '"Space Grotesk Variable", "Segoe UI", system-ui, sans-serif',
  },
  editorial: {
    sans: '"Manrope Variable", "Segoe UI", system-ui, sans-serif',
    display: '"Fraunces Variable", Georgia, "Times New Roman", serif',
  },
  mono: {
    sans: '"JetBrains Mono Variable", ui-monospace, Consolas, monospace',
    display: '"JetBrains Mono Variable", ui-monospace, Consolas, monospace',
  },
};

const dark = {
  'primary-foreground': '0 0% 98%',
  'secondary-foreground': '0 0% 96%',
  'destructive-foreground': '0 0% 98%',
  'accent-foreground': '0 0% 100%',
} as const;

const light = {
  'destructive-foreground': '0 0% 100%',
  'accent-foreground': '0 0% 100%',
} as const;

export const THEMES: ThemeDefinition[] = [
  // ── Vibrant ────────────────────────────────────────────────────────
  {
    id: 'nebula',
    name: 'Nebula',
    tagline: 'Dark violet with cyan accents',
    family: 'vibrant',
    mode: 'dark',
    style: {
      surface: 'glass',
      buttons: 'glossy',
      ambient: 'full',
      radius: 1,
      pill: '9999px',
      font: 'jakarta',
    },
    palette: {
      ...dark,
      background: '252 50% 6%',
      foreground: '250 40% 97%',
      card: '252 42% 11%',
      'card-foreground': '250 40% 97%',
      popover: '252 45% 9%',
      'popover-foreground': '250 40% 97%',
      primary: '252 30% 20%',
      secondary: '252 35% 15%',
      muted: '252 30% 15%',
      'muted-foreground': '248 20% 70%',
      accent: '286 96% 64%',
      'accent-2': '186 100% 54%',
      destructive: '352 90% 62%',
      border: '252 35% 20%',
      input: '252 35% 18%',
      ring: '286 96% 64%',
      sidebar: '252 55% 5%',
      'chart-1': '286 96% 64%',
      'chart-2': '186 100% 54%',
      'chart-3': '22 100% 62%',
      'chart-4': '52 100% 60%',
      'chart-5': '150 85% 52%',
      'orb-1': '286 96% 55%',
      'orb-2': '186 100% 48%',
      'orb-3': '18 100% 58%',
      'surface-alpha': '0.58',
      highlight: '0.11',
      glow: '0.7',
    },
  },
  {
    id: 'sunset',
    name: 'Sunset',
    tagline: 'Dark, with orange and pink',
    family: 'vibrant',
    mode: 'dark',
    style: {
      surface: 'glass',
      buttons: 'glossy',
      ambient: 'full',
      radius: 1,
      pill: '9999px',
      font: 'jakarta',
    },
    palette: {
      ...dark,
      background: '340 40% 6%',
      foreground: '20 60% 96%',
      card: '340 32% 11%',
      'card-foreground': '20 60% 96%',
      popover: '340 36% 9%',
      'popover-foreground': '20 60% 96%',
      primary: '340 22% 20%',
      secondary: '340 26% 15%',
      muted: '340 24% 15%',
      'muted-foreground': '15 20% 70%',
      accent: '20 100% 58%',
      // Dark ink: white on this orange is under WCAG's 3:1 for button text.
      'accent-foreground': '15 75% 9%',
      'accent-2': '330 95% 62%',
      destructive: '0 90% 60%',
      border: '340 26% 19%',
      input: '340 26% 17%',
      ring: '20 100% 58%',
      sidebar: '340 45% 5%',
      'chart-1': '20 100% 58%',
      'chart-2': '330 95% 62%',
      'chart-3': '45 100% 58%',
      'chart-4': '270 80% 66%',
      'chart-5': '190 85% 52%',
      'orb-1': '20 100% 52%',
      'orb-2': '330 95% 52%',
      'orb-3': '45 100% 50%',
      'surface-alpha': '0.6',
      highlight: '0.1',
      glow: '0.7',
    },
  },
  {
    id: 'tropic',
    name: 'Tropic',
    tagline: 'Light, with teal and coral',
    family: 'vibrant',
    mode: 'light',
    style: {
      surface: 'glass',
      buttons: 'glossy',
      ambient: 'full',
      radius: 1,
      pill: '9999px',
      font: 'jakarta',
    },
    palette: {
      ...light,
      background: '45 60% 97%',
      foreground: '190 50% 12%',
      card: '0 0% 100%',
      'card-foreground': '190 50% 12%',
      popover: '0 0% 100%',
      'popover-foreground': '190 50% 12%',
      primary: '175 40% 88%',
      'primary-foreground': '190 50% 12%',
      secondary: '45 45% 92%',
      'secondary-foreground': '190 50% 14%',
      muted: '45 40% 92%',
      'muted-foreground': '190 15% 40%',
      accent: '174 90% 34%',
      'accent-2': '338 90% 58%',
      destructive: '355 80% 52%',
      border: '45 30% 86%',
      input: '45 30% 88%',
      ring: '174 90% 34%',
      sidebar: '45 50% 94%',
      'chart-1': '174 90% 34%',
      'chart-2': '338 90% 58%',
      'chart-3': '40 100% 50%',
      'chart-4': '265 70% 60%',
      'chart-5': '200 90% 45%',
      'orb-1': '174 85% 70%',
      'orb-2': '338 95% 80%',
      'orb-3': '45 100% 72%',
      'surface-alpha': '0.72',
      highlight: '0.85',
      glow: '0.4',
    },
  },

  {
    id: 'evergreen',
    name: 'Evergreen',
    tagline: 'Deep forest with warm gold',
    family: 'vibrant',
    mode: 'dark',
    style: {
      surface: 'glass',
      buttons: 'glossy',
      ambient: 'full',
      radius: 1.25,
      pill: '9999px',
      font: 'grotesk',
    },
    palette: {
      ...dark,
      background: '156 36% 5%',
      foreground: '140 22% 94%',
      card: '156 30% 8%',
      'card-foreground': '140 22% 94%',
      popover: '156 32% 7%',
      'popover-foreground': '140 22% 94%',
      primary: '155 20% 16%',
      secondary: '155 22% 12%',
      muted: '155 20% 12%',
      'muted-foreground': '145 15% 64%',
      accent: '150 60% 46%',
      // Dark ink keeps button text readable on the bright emerald.
      'accent-foreground': '155 60% 7%',
      'accent-2': '45 90% 58%',
      destructive: '355 78% 58%',
      border: '155 20% 16%',
      input: '155 20% 15%',
      ring: '150 60% 46%',
      sidebar: '158 40% 4%',
      'chart-1': '150 60% 46%',
      'chart-2': '45 90% 58%',
      'chart-3': '175 70% 48%',
      'chart-4': '95 55% 52%',
      'chart-5': '25 80% 58%',
      'orb-1': '150 60% 38%',
      'orb-2': '45 80% 45%',
      'orb-3': '175 60% 35%',
      'surface-alpha': '0.56',
      highlight: '0.12',
      glow: '0.55',
    },
  },

  // ── Glossy ─────────────────────────────────────────────────────────
  {
    id: 'liquid-glass',
    name: 'Liquid Glass',
    tagline: 'Dark frosted glass',
    family: 'glossy',
    mode: 'dark',
    style: {
      surface: 'glass',
      buttons: 'glossy',
      ambient: 'full',
      radius: 1.25,
      pill: '9999px',
      font: 'jakarta',
    },
    palette: {
      ...dark,
      background: '232 28% 5%',
      foreground: '225 30% 96%',
      card: '232 24% 9%',
      'card-foreground': '225 30% 96%',
      popover: '232 26% 8%',
      'popover-foreground': '225 30% 96%',
      primary: '232 18% 17%',
      secondary: '232 20% 13%',
      muted: '232 18% 13%',
      'muted-foreground': '228 14% 62%',
      accent: '262 85% 66%',
      'accent-2': '190 95% 56%',
      destructive: '355 78% 58%',
      border: '232 20% 16%',
      input: '232 20% 15%',
      ring: '262 85% 66%',
      sidebar: '234 30% 4%',
      'chart-1': '262 85% 66%',
      'chart-2': '190 95% 56%',
      'chart-3': '320 80% 62%',
      'chart-4': '45 95% 60%',
      'chart-5': '150 70% 50%',
      'orb-1': '262 85% 58%',
      'orb-2': '190 95% 50%',
      'orb-3': '300 70% 45%',
      'surface-alpha': '0.55',
      highlight: '0.14',
      glow: '0.6',
    },
  },
  {
    id: 'aurora',
    name: 'Aurora',
    tagline: 'Dark navy with green accents',
    family: 'glossy',
    mode: 'dark',
    style: {
      surface: 'glass',
      buttons: 'glossy',
      ambient: 'full',
      radius: 1.25,
      pill: '9999px',
      font: 'jakarta',
    },
    palette: {
      ...dark,
      background: '205 45% 5%',
      foreground: '170 30% 95%',
      card: '205 38% 9%',
      'card-foreground': '170 30% 95%',
      popover: '205 40% 8%',
      'popover-foreground': '170 30% 95%',
      primary: '200 28% 17%',
      secondary: '203 30% 13%',
      muted: '203 28% 13%',
      'muted-foreground': '190 14% 62%',
      accent: '158 82% 48%',
      // Dark ink: white on this green is under WCAG's 3:1 for button text.
      'accent-foreground': '160 70% 7%',
      'accent-2': '275 80% 68%',
      destructive: '355 78% 58%',
      border: '200 30% 16%',
      input: '200 30% 15%',
      ring: '158 82% 48%',
      sidebar: '207 50% 4%',
      'chart-1': '158 82% 48%',
      'chart-2': '275 80% 68%',
      'chart-3': '190 90% 55%',
      'chart-4': '50 90% 60%',
      'chart-5': '330 80% 62%',
      'orb-1': '158 82% 42%',
      'orb-2': '275 75% 55%',
      'orb-3': '190 85% 42%',
      'surface-alpha': '0.58',
      highlight: '0.12',
      glow: '0.6',
    },
  },

  {
    id: 'rose-quartz',
    name: 'Rose Quartz',
    tagline: 'Soft blush with frosted glass',
    family: 'glossy',
    mode: 'light',
    style: {
      surface: 'glass',
      buttons: 'glossy',
      ambient: 'subtle',
      radius: 1.0,
      pill: '9999px',
      font: 'jakarta',
    },
    palette: {
      ...light,
      background: '342 44% 98%',
      foreground: '330 28% 18%',
      card: '0 0% 100%',
      'card-foreground': '330 28% 18%',
      popover: '0 0% 100%',
      'popover-foreground': '330 28% 18%',
      primary: '340 42% 93%',
      'primary-foreground': '330 28% 18%',
      secondary: '340 36% 95%',
      'secondary-foreground': '330 28% 20%',
      muted: '340 30% 95%',
      'muted-foreground': '330 14% 40%',
      accent: '338 72% 42%',
      'accent-2': '280 62% 58%',
      destructive: '0 72% 46%',
      border: '340 26% 89%',
      input: '340 26% 89%',
      ring: '338 72% 42%',
      sidebar: '340 36% 96%',
      'chart-1': '338 72% 42%',
      'chart-2': '280 62% 58%',
      'chart-3': '320 60% 52%',
      'chart-4': '20 80% 55%',
      'chart-5': '200 55% 48%',
      'orb-1': '338 75% 88%',
      'orb-2': '280 65% 90%',
      'orb-3': '340 40% 93%',
      'surface-alpha': '0.82',
      highlight: '0.5',
      glow: '0.3',
    },
  },

  // ── Classy ─────────────────────────────────────────────────────────
  {
    id: 'graphite',
    name: 'Graphite',
    tagline: 'Charcoal with a champagne accent',
    family: 'classy',
    mode: 'dark',
    style: {
      surface: 'solid',
      buttons: 'flat',
      ambient: 'off',
      radius: 0.625,
      pill: '0.625rem',
      font: 'manrope',
    },
    palette: {
      ...dark,
      'accent-foreground': '0 0% 6%',
      background: '0 0% 6%',
      foreground: '40 10% 94%',
      card: '0 0% 9%',
      'card-foreground': '40 10% 94%',
      popover: '0 0% 10%',
      'popover-foreground': '40 10% 94%',
      primary: '0 0% 16%',
      secondary: '0 0% 12%',
      muted: '0 0% 12%',
      'muted-foreground': '40 4% 60%',
      accent: '40 12% 92%',
      'accent-2': '38 45% 68%',
      destructive: '0 65% 55%',
      border: '0 0% 15%',
      input: '0 0% 15%',
      ring: '38 45% 68%',
      sidebar: '0 0% 5%',
      'chart-1': '40 12% 92%',
      'chart-2': '38 45% 68%',
      'chart-3': '0 0% 55%',
      'chart-4': '200 15% 60%',
      'chart-5': '15 30% 55%',
      'orb-1': '38 30% 40%',
      'orb-2': '0 0% 35%',
      'orb-3': '38 20% 30%',
      'surface-alpha': '1',
      highlight: '0.04',
      glow: '0.15',
    },
  },
  {
    id: 'ivory',
    name: 'Ivory',
    tagline: 'Warm paper with dark ink',
    family: 'classy',
    mode: 'light',
    style: {
      surface: 'solid',
      buttons: 'flat',
      ambient: 'off',
      radius: 0.5,
      pill: '0.5rem',
      font: 'editorial',
    },
    palette: {
      ...light,
      background: '40 33% 96%',
      foreground: '30 15% 11%',
      card: '40 40% 99%',
      'card-foreground': '30 15% 11%',
      popover: '40 40% 99%',
      'popover-foreground': '30 15% 11%',
      primary: '35 20% 88%',
      'primary-foreground': '30 15% 11%',
      secondary: '38 25% 92%',
      'secondary-foreground': '30 15% 14%',
      muted: '38 25% 92%',
      'muted-foreground': '30 8% 40%',
      accent: '25 18% 14%',
      'accent-2': '32 62% 42%',
      destructive: '0 65% 45%',
      border: '35 20% 84%',
      input: '35 20% 86%',
      ring: '32 62% 42%',
      sidebar: '38 30% 93%',
      'chart-1': '25 18% 14%',
      'chart-2': '32 62% 42%',
      'chart-3': '160 25% 35%',
      'chart-4': '210 25% 40%',
      'chart-5': '0 40% 45%',
      'orb-1': '35 50% 80%',
      'orb-2': '30 30% 85%',
      'orb-3': '40 40% 88%',
      'surface-alpha': '1',
      highlight: '0.6',
      glow: '0.12',
    },
  },

  {
    id: 'porcelain-blue',
    name: 'Porcelain Blue',
    tagline: 'White with cobalt blue',
    family: 'classy',
    mode: 'light',
    style: {
      surface: 'solid',
      buttons: 'flat',
      ambient: 'off',
      radius: 0.625,
      pill: '0.5rem',
      font: 'editorial',
    },
    palette: {
      ...light,
      background: '220 23% 97%',
      foreground: '215 26% 15%',
      card: '0 0% 100%',
      'card-foreground': '215 26% 15%',
      popover: '0 0% 100%',
      'popover-foreground': '215 26% 15%',
      primary: '218 30% 92%',
      'primary-foreground': '215 26% 15%',
      secondary: '220 25% 94%',
      'secondary-foreground': '215 26% 17%',
      muted: '220 22% 94%',
      'muted-foreground': '215 13% 42%',
      accent: '217 67% 37%',
      'accent-2': '212 70% 52%',
      destructive: '0 70% 48%',
      border: '219 22% 88%',
      input: '219 22% 88%',
      ring: '217 67% 37%',
      sidebar: '220 25% 95%',
      'chart-1': '217 67% 37%',
      'chart-2': '212 70% 52%',
      'chart-3': '200 55% 45%',
      'chart-4': '35 80% 50%',
      'chart-5': '160 45% 40%',
      'orb-1': '217 67% 85%',
      'orb-2': '212 70% 90%',
      'orb-3': '220 30% 92%',
      'surface-alpha': '1',
      highlight: '0.6',
      glow: '0.2',
    },
  },
  {
    id: 'monochrome-print',
    name: 'Monochrome Print',
    tagline: 'Black on white',
    family: 'classy',
    mode: 'light',
    style: {
      surface: 'solid',
      buttons: 'flat',
      ambient: 'off',
      radius: 0.625,
      pill: '0.5rem',
      font: 'editorial',
    },
    palette: {
      ...light,
      background: '60 23% 97%',
      foreground: '0 0% 7%',
      card: '0 0% 100%',
      'card-foreground': '0 0% 7%',
      popover: '0 0% 100%',
      'popover-foreground': '0 0% 7%',
      primary: '0 0% 90%',
      'primary-foreground': '0 0% 7%',
      secondary: '60 10% 94%',
      'secondary-foreground': '0 0% 9%',
      muted: '60 8% 93%',
      'muted-foreground': '0 0% 35%',
      accent: '0 0% 7%',
      'accent-2': '0 0% 40%',
      destructive: '0 70% 45%',
      border: '0 0% 15%',
      input: '0 0% 15%',
      ring: '0 0% 7%',
      sidebar: '60 15% 95%',
      'chart-1': '0 0% 7%',
      'chart-2': '0 0% 40%',
      'chart-3': '0 0% 60%',
      'chart-4': '0 0% 25%',
      'chart-5': '0 0% 75%',
      'orb-1': '0 0% 85%',
      'orb-2': '0 0% 90%',
      'orb-3': '0 0% 92%',
      'surface-alpha': '1',
      highlight: '0',
      glow: '0',
    },
  },

  // ── Professional ───────────────────────────────────────────────────
  {
    id: 'slate',
    name: 'Slate',
    tagline: 'Dark navy with blue buttons',
    family: 'professional',
    mode: 'dark',
    style: {
      surface: 'solid',
      buttons: 'flat',
      ambient: 'subtle',
      radius: 0.5,
      pill: '0.5rem',
      font: 'manrope',
    },
    palette: {
      ...dark,
      background: '216 30% 8%',
      foreground: '210 25% 95%',
      card: '216 26% 11%',
      'card-foreground': '210 25% 95%',
      popover: '216 28% 12%',
      'popover-foreground': '210 25% 95%',
      primary: '216 20% 20%',
      secondary: '216 22% 15%',
      muted: '216 20% 15%',
      'muted-foreground': '214 14% 64%',
      accent: '213 94% 58%',
      'accent-2': '190 80% 50%',
      destructive: '0 75% 58%',
      border: '216 20% 18%',
      input: '216 20% 17%',
      ring: '213 94% 58%',
      sidebar: '216 32% 7%',
      'chart-1': '213 94% 58%',
      'chart-2': '190 80% 50%',
      'chart-3': '262 60% 66%',
      'chart-4': '40 90% 58%',
      'chart-5': '150 60% 48%',
      'orb-1': '213 80% 40%',
      'orb-2': '190 70% 35%',
      'orb-3': '230 50% 35%',
      'surface-alpha': '1',
      highlight: '0.05',
      glow: '0.3',
    },
  },
  {
    id: 'daylight',
    name: 'Daylight',
    tagline: 'Light grey with blue buttons',
    family: 'professional',
    mode: 'light',
    style: {
      surface: 'solid',
      buttons: 'flat',
      ambient: 'off',
      radius: 0.5,
      pill: '0.5rem',
      font: 'manrope',
    },
    palette: {
      ...light,
      background: '220 20% 97%',
      foreground: '222 30% 12%',
      card: '0 0% 100%',
      'card-foreground': '222 30% 12%',
      popover: '0 0% 100%',
      'popover-foreground': '222 30% 12%',
      primary: '220 20% 92%',
      'primary-foreground': '222 30% 12%',
      secondary: '220 18% 94%',
      'secondary-foreground': '222 30% 14%',
      muted: '220 18% 94%',
      'muted-foreground': '220 10% 42%',
      accent: '221 83% 52%',
      'accent-2': '199 89% 45%',
      destructive: '0 72% 50%',
      border: '220 15% 88%',
      input: '220 15% 88%',
      ring: '221 83% 52%',
      sidebar: '220 20% 95%',
      'chart-1': '221 83% 52%',
      'chart-2': '199 89% 45%',
      'chart-3': '262 60% 58%',
      'chart-4': '35 92% 50%',
      'chart-5': '150 60% 40%',
      'orb-1': '221 83% 85%',
      'orb-2': '199 89% 85%',
      'orb-3': '262 60% 90%',
      'surface-alpha': '1',
      highlight: '0.7',
      glow: '0.25',
    },
  },

  {
    id: 'sandstone',
    name: 'Sandstone',
    tagline: 'Warm sand, calm and flat',
    family: 'professional',
    mode: 'light',
    style: {
      surface: 'solid',
      buttons: 'flat',
      ambient: 'off',
      radius: 0.5,
      pill: '0.5rem',
      font: 'manrope',
    },
    palette: {
      ...light,
      background: '38 32% 96%',
      foreground: '28 18% 18%',
      card: '38 30% 99%',
      'card-foreground': '28 18% 18%',
      popover: '38 30% 99%',
      'popover-foreground': '28 18% 18%',
      primary: '36 28% 90%',
      'primary-foreground': '28 18% 18%',
      secondary: '36 26% 92%',
      'secondary-foreground': '28 18% 20%',
      muted: '36 24% 92%',
      'muted-foreground': '30 12% 40%',
      accent: '16 62% 40%',
      'accent-2': '38 55% 44%',
      destructive: '0 70% 46%',
      border: '36 22% 86%',
      input: '36 22% 86%',
      ring: '16 62% 40%',
      sidebar: '38 28% 94%',
      'chart-1': '16 62% 40%',
      'chart-2': '38 55% 44%',
      'chart-3': '190 45% 40%',
      'chart-4': '95 40% 42%',
      'chart-5': '260 40% 55%',
      'orb-1': '16 60% 85%',
      'orb-2': '38 60% 88%',
      'orb-3': '30 35% 90%',
      'surface-alpha': '1',
      highlight: '0.55',
      glow: '0.15',
    },
  },

  // ── Bold ───────────────────────────────────────────────────────────
  {
    id: 'synthwave',
    name: 'Synthwave',
    tagline: 'Neon pink on deep purple',
    family: 'bold',
    mode: 'dark',
    style: {
      surface: 'glass',
      buttons: 'glossy',
      ambient: 'full',
      radius: 0.75,
      pill: '9999px',
      font: 'grotesk',
    },
    palette: {
      ...dark,
      background: '265 65% 7%',
      foreground: '300 40% 96%',
      card: '265 55% 12%',
      'card-foreground': '300 40% 96%',
      popover: '265 58% 10%',
      'popover-foreground': '300 40% 96%',
      primary: '265 40% 22%',
      secondary: '265 45% 16%',
      muted: '265 40% 16%',
      'muted-foreground': '280 25% 72%',
      accent: '322 100% 60%',
      'accent-2': '48 100% 58%',
      destructive: '0 95% 62%',
      border: '268 45% 24%',
      input: '268 45% 20%',
      ring: '322 100% 60%',
      sidebar: '266 70% 6%',
      'chart-1': '322 100% 60%',
      'chart-2': '48 100% 58%',
      'chart-3': '186 100% 55%',
      'chart-4': '265 90% 70%',
      'chart-5': '140 90% 55%',
      'orb-1': '322 100% 55%',
      'orb-2': '265 90% 55%',
      'orb-3': '186 100% 50%',
      'surface-alpha': '0.6',
      highlight: '0.12',
      glow: '0.85',
    },
  },
  {
    id: 'acid',
    name: 'Acid',
    tagline: 'Black and lime, square corners',
    family: 'bold',
    mode: 'dark',
    style: {
      surface: 'solid',
      buttons: 'flat',
      ambient: 'off',
      radius: 0,
      pill: '0px',
      font: 'grotesk',
    },
    palette: {
      ...dark,
      'accent-foreground': '0 0% 4%',
      background: '0 0% 3%',
      foreground: '75 30% 94%',
      card: '0 0% 7%',
      'card-foreground': '75 30% 94%',
      popover: '0 0% 8%',
      'popover-foreground': '75 30% 94%',
      primary: '0 0% 15%',
      secondary: '0 0% 11%',
      muted: '0 0% 11%',
      'muted-foreground': '75 8% 62%',
      accent: '78 100% 55%',
      'accent-2': '305 100% 62%',
      destructive: '0 100% 60%',
      border: '78 25% 22%',
      input: '0 0% 16%',
      ring: '78 100% 55%',
      sidebar: '0 0% 2%',
      'chart-1': '78 100% 55%',
      'chart-2': '305 100% 62%',
      'chart-3': '190 100% 55%',
      'chart-4': '45 100% 55%',
      'chart-5': '0 0% 80%',
      'orb-1': '78 100% 40%',
      'orb-2': '305 100% 45%',
      'orb-3': '78 60% 30%',
      'surface-alpha': '1',
      highlight: '0',
      glow: '0.5',
    },
  },
  {
    id: 'terminal',
    name: 'Terminal',
    tagline: 'Green text on black',
    family: 'bold',
    mode: 'dark',
    style: {
      surface: 'solid',
      buttons: 'flat',
      ambient: 'subtle',
      radius: 0.25,
      pill: '0.25rem',
      font: 'mono',
    },
    palette: {
      ...dark,
      'accent-foreground': '140 40% 4%',
      background: '140 35% 4%',
      foreground: '130 75% 78%',
      card: '140 30% 7%',
      'card-foreground': '130 75% 78%',
      popover: '140 30% 8%',
      'popover-foreground': '130 75% 78%',
      primary: '140 30% 14%',
      'primary-foreground': '130 75% 85%',
      secondary: '140 30% 10%',
      'secondary-foreground': '130 75% 80%',
      muted: '140 28% 10%',
      'muted-foreground': '130 30% 52%',
      accent: '135 95% 50%',
      'accent-2': '55 100% 55%',
      destructive: '0 90% 58%',
      border: '135 40% 16%',
      input: '135 40% 13%',
      ring: '135 95% 50%',
      sidebar: '140 40% 3%',
      'chart-1': '135 95% 50%',
      'chart-2': '55 100% 55%',
      'chart-3': '180 90% 50%',
      'chart-4': '30 100% 55%',
      'chart-5': '130 40% 60%',
      'orb-1': '135 95% 30%',
      'orb-2': '55 100% 30%',
      'orb-3': '135 60% 20%',
      'surface-alpha': '1',
      highlight: '0.03',
      glow: '0.6',
    },
  },
  {
    id: 'bubblegum',
    name: 'Bubblegum',
    tagline: 'Light pink and purple',
    family: 'bold',
    mode: 'light',
    style: {
      surface: 'glass',
      buttons: 'glossy',
      ambient: 'full',
      radius: 1.5,
      pill: '9999px',
      font: 'jakarta',
    },
    palette: {
      ...light,
      background: '320 80% 97%',
      foreground: '290 40% 16%',
      card: '0 0% 100%',
      'card-foreground': '290 40% 16%',
      popover: '0 0% 100%',
      'popover-foreground': '290 40% 16%',
      primary: '320 60% 92%',
      'primary-foreground': '290 40% 16%',
      secondary: '310 60% 94%',
      'secondary-foreground': '290 40% 18%',
      muted: '310 50% 94%',
      'muted-foreground': '295 15% 45%',
      accent: '330 90% 58%',
      'accent-2': '265 85% 64%',
      destructive: '0 80% 52%',
      border: '320 45% 88%',
      input: '320 45% 90%',
      ring: '330 90% 58%',
      sidebar: '320 70% 95%',
      'chart-1': '330 90% 58%',
      'chart-2': '265 85% 64%',
      'chart-3': '190 85% 50%',
      'chart-4': '45 100% 55%',
      'chart-5': '150 70% 45%',
      'orb-1': '330 95% 80%',
      'orb-2': '265 90% 82%',
      'orb-3': '190 90% 82%',
      'surface-alpha': '0.7',
      highlight: '0.9',
      glow: '0.45',
    },
  },
];

export const DEFAULT_THEME_ID: ThemeId = 'porcelain-blue';
/** "Match system" pair: dark and light OS appearance. */
export const DEFAULT_DARK_THEME_ID: ThemeId = 'nebula';
export const DEFAULT_LIGHT_THEME_ID: ThemeId = 'daylight';

/** Ids from earlier builds, mapped to their closest current theme. */
const LEGACY_IDS: Record<string, ThemeId> = {
  obsidian: 'liquid-glass',
  neon: 'synthwave',
  ember: 'sunset',
  abyss: 'slate',
  'noir-gold': 'graphite',
  pearl: 'daylight',
  rose: 'bubblegum',
};

export function resolveLegacyThemeId(id: string): string {
  return LEGACY_IDS[id] ?? id;
}

export function getTheme(id: string | null | undefined): ThemeDefinition {
  const resolved = id ? resolveLegacyThemeId(id) : DEFAULT_THEME_ID;
  return THEMES.find((t) => t.id === resolved) ?? THEMES[0];
}

export function themesByFamily(): Array<[ThemeFamily, ThemeDefinition[]]> {
  const order: ThemeFamily[] = ['vibrant', 'glossy', 'classy', 'professional', 'bold'];
  return order.map((family) => [family, THEMES.filter((t) => t.family === family)]);
}

/** Writes a theme's palette and style onto the document root. */
export function applyThemeTokens(theme: ThemeDefinition) {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  for (const [key, value] of Object.entries(theme.palette)) {
    root.style.setProperty(`--${key}`, value);
  }
  const font = FONTS[theme.style.font];
  root.style.setProperty('--font-sans', font.sans);
  root.style.setProperty('--font-display', font.display);
  root.style.setProperty('--radius', `${theme.style.radius}rem`);
  root.style.setProperty('--radius-pill', theme.style.pill);
  root.dataset.theme = theme.id;
  root.dataset.surface = theme.style.surface;
  root.dataset.buttons = theme.style.buttons;
  root.dataset.ambient = theme.style.ambient;
  root.dataset.shape = theme.style.pill === '9999px' ? 'round' : 'square';
  root.classList.toggle('dark', theme.mode === 'dark');
  root.style.colorScheme = theme.mode;
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute('content', `hsl(${theme.palette.background})`);
}
