import type { BackendModule, ResourceKey } from 'i18next';
import i18n from 'i18next';
import LanguageDetector from 'i18next-browser-languagedetector';
import { initReactI18next } from 'react-i18next';
import en from './locales/en/translation.json';

export const SUPPORTED_LANGUAGES = [
  { code: 'en', label: 'English' },
  { code: 'es', label: 'Español' },
  { code: 'pt-BR', label: 'Português (Brasil)' },
  { code: 'ja', label: '日本語' },
  { code: 'ko', label: '한국어' },
  { code: 'zh-CN', label: '简体中文' },
  { code: 'zh-TW', label: '繁體中文' },
  { code: 'fr', label: 'Français' },
  { code: 'it', label: 'Italiano' },
] as const;

export type LanguageCode = (typeof SUPPORTED_LANGUAGES)[number]['code'];

// English ships in the main bundle (it is also the fallback for any missing
// key); every other language is its own chunk, fetched when it is selected.
const LOADERS: Record<Exclude<LanguageCode, 'en'>, () => Promise<{ default: ResourceKey }>> = {
  es: () => import('./locales/es/translation.json'),
  fr: () => import('./locales/fr/translation.json'),
  it: () => import('./locales/it/translation.json'),
  ja: () => import('./locales/ja/translation.json'),
  ko: () => import('./locales/ko/translation.json'),
  'pt-BR': () => import('./locales/pt-BR/translation.json'),
  'zh-CN': () => import('./locales/zh-CN/translation.json'),
  'zh-TW': () => import('./locales/zh-TW/translation.json'),
};

const lazyLocales: BackendModule = {
  type: 'backend',
  init: () => {},
  read: (language, _namespace, callback) => {
    const load = LOADERS[language as keyof typeof LOADERS];
    if (!load) {
      callback(null, {});
      return;
    }
    load().then(
      (module) => callback(null, module.default),
      (error: Error) => callback(error, null),
    );
  },
};

// Screen readers pick pronunciation from <html lang>, so keep it in step.
i18n.on('languageChanged', (lng) => {
  if (typeof document !== 'undefined') document.documentElement.lang = lng;
});

const initialized = i18n
  .use(lazyLocales)
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources: { en: { translation: en } },
    // Use the bundled English and ask the backend only for the other languages.
    partialBundledLanguages: true,
    fallbackLng: 'en',
    supportedLngs: SUPPORTED_LANGUAGES.map((l) => l.code),
    load: 'currentOnly',
    interpolation: { escapeValue: false },
    // Re-render when a language chunk arrives, not only on language change.
    react: { useSuspense: false, bindI18n: 'languageChanged loaded' },
    detection: {
      order: ['localStorage', 'navigator'],
      lookupLocalStorage: 'heymynah:lang',
      caches: ['localStorage'],
    },
  });

/**
 * Resolves once the saved language is loaded (immediately for English), or
 * after a short timeout so a failed chunk download never blocks the app.
 * Entry points await it before the first render to avoid a flash of English.
 */
export const i18nReady: Promise<void> = Promise.race([
  initialized.then(
    () => undefined,
    () => undefined,
  ),
  new Promise<void>((resolve) => setTimeout(resolve, 3000)),
]);

export default i18n;
