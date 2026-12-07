import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

type Tree = { [key: string]: string | Tree };

const LOCALES_DIR = path.resolve(__dirname, 'locales');
const load = (locale: string): Tree =>
  JSON.parse(readFileSync(path.join(LOCALES_DIR, locale, 'translation.json'), 'utf-8'));

function flatten(tree: Tree, prefix = ''): Record<string, string> {
  const out: Record<string, string> = {};
  for (const [key, value] of Object.entries(tree)) {
    const full = prefix ? `${prefix}.${key}` : key;
    if (typeof value === 'string') out[full] = value;
    else Object.assign(out, flatten(value, full));
  }
  return out;
}

const placeholders = (text: string) =>
  [...text.matchAll(/{{\s*(\w+)\s*}}/g)].map((m) => m[1]).sort();
const baseKey = (key: string) => key.replace(/_(zero|one|two|few|many|other)$/, '');

const en = flatten(load('en'));
const locales = readdirSync(LOCALES_DIR).filter((l) => l !== 'en');

describe('translations', () => {
  it('never names a <Trans> tag after an HTML void element', () => {
    // <link>, <br>, <img>… are parsed as self-closing, so their content would
    // render outside the component (this once left the About page's license
    // link empty).
    const voidTag = /<(area|base|br|col|embed|hr|img|input|link|meta|source|track|wbr)>/;
    const offenders = ['en', ...locales].flatMap((locale) =>
      Object.entries(flatten(load(locale)))
        .filter(([, text]) => voidTag.test(text))
        .map(([key]) => `${locale}:${key}`),
    );
    expect(offenders).toEqual([]);
  });

  it('ships the nine supported languages', () => {
    expect(['en', ...locales].sort()).toEqual(
      ['en', 'es', 'fr', 'it', 'ja', 'ko', 'pt-BR', 'zh-CN', 'zh-TW'].sort(),
    );
  });

  describe.each(locales)('%s', (locale) => {
    const strings = flatten(load(locale));
    const plural = new Set(Object.keys(strings).map(baseKey));

    it('has every English key (plural forms may differ by language)', () => {
      const missing = Object.keys(en).filter((k) => !(k in strings) && !plural.has(baseKey(k)));
      expect(missing).toEqual([]);
    });

    it('has no keys English does not', () => {
      const enBases = new Set(Object.keys(en).map(baseKey));
      const extra = Object.keys(strings).filter((k) => !(k in en) && !enBases.has(baseKey(k)));
      expect(extra).toEqual([]);
    });

    it('keeps every {{placeholder}} the English string uses', () => {
      const broken = Object.keys(en)
        .filter((k) => k in strings)
        .filter((k) => placeholders(en[k]).join() !== placeholders(strings[k]).join());
      expect(broken).toEqual([]);
    });

    it('has no empty strings', () => {
      expect(Object.entries(strings).filter(([, v]) => v.trim() === '')).toEqual([]);
    });
  });
});
