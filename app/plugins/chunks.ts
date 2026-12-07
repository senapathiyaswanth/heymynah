/**
 * Rollup `manualChunks` shared by the web and desktop builds.
 *
 * Rarely-changing vendor code is split out of the app bundle so browsers keep
 * it cached across deploys. React stays in the catch-all `vendor` chunk: the
 * named groups depend on React, never the reverse, so no two chunks import
 * each other (which would break evaluation order). App pages and non-English
 * translations are already separate chunks through dynamic imports.
 */
const GROUPS: Array<[string, RegExp]> = [
  ['router', /@tanstack[/]/],
  ['ui', /@radix-ui[/]|lucide-react/],
  ['motion', /framer-motion|motion-dom|motion-utils/],
  ['audio', /wavesurfer/],
  ['i18n', /i18next/],
];

export function vendorChunks(id: string): string | undefined {
  if (!id.includes('node_modules')) return undefined;
  for (const [name, pattern] of GROUPS) if (pattern.test(id)) return name;
  return 'vendor';
}
