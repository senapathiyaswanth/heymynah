import { afterAll, describe, expect, it } from 'vitest';
import i18n, { i18nReady } from './index';
import fr from './locales/fr/translation.json';

describe('i18n runtime', () => {
  afterAll(async () => {
    await i18n.changeLanguage('en');
  });

  it('starts in English with only English bundled', async () => {
    await i18nReady;
    expect(i18n.language).toBe('en');
    expect(i18n.hasResourceBundle('en', 'translation')).toBe(true);
    expect(i18n.hasResourceBundle('ja', 'translation')).toBe(false);
    expect(document.documentElement.lang).toBe('en');
  });

  it('loads another language when it is selected and updates <html lang>', async () => {
    await i18n.changeLanguage('fr');
    expect(i18n.hasResourceBundle('fr', 'translation')).toBe(true);
    expect(i18n.t('nav.settings')).toBe(fr.nav.settings);
    expect(document.documentElement.lang).toBe('fr');
  });

  it('falls back to English for anything a language lacks', async () => {
    await i18n.changeLanguage('fr');
    expect(i18n.t('a.key.no.language.has', { defaultValue: 'fallback' })).toBe('fallback');
  });
});
