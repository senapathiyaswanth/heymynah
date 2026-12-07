import { readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { parseChangelog } from './parseChangelog';

describe('parseChangelog', () => {
  it('splits Keep-a-Changelog sections with versions and dates', () => {
    const raw = [
      '# Changelog',
      '',
      '## [Unreleased]',
      '',
      '### Added',
      '- Something new',
      '',
      '## [1.0.0] - 2026-10-07',
      '',
      'First release.',
      '',
      '[1.0.0]: https://example.com/releases/1.0.0',
    ].join('\n');

    const entries = parseChangelog(raw);
    expect(entries).toHaveLength(2);
    expect(entries[0]).toEqual({
      version: 'Unreleased',
      date: null,
      body: '### Added\n- Something new',
    });
    expect(entries[1].version).toBe('1.0.0');
    expect(entries[1].date).toBe('2026-10-07');
    // Trailing link references are stripped from the last body.
    expect(entries[1].body).toBe('First release.');
  });

  it('returns no entries for text without version headings', () => {
    expect(parseChangelog('# Changelog\n\nNothing yet.')).toEqual([]);
  });

  it('parses the repository CHANGELOG.md, newest section first', () => {
    const raw = readFileSync(path.resolve(__dirname, '../../../../CHANGELOG.md'), 'utf-8');
    const entries = parseChangelog(raw);
    expect(entries.length).toBeGreaterThan(0);
    expect(entries.at(-1)?.version).toBe('1.0.0');
    for (const entry of entries.filter((e) => e.version !== 'Unreleased')) {
      expect(entry.version).toMatch(/^\d+\.\d+\.\d+$/);
      expect(entry.date).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    }
  });
});
