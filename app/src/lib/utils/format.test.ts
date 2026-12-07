import { describe, expect, it } from 'vitest';
import { formatDuration, formatEngineName, formatFileSize } from './format';

describe('formatDuration', () => {
  it.each([
    [0, '0:00'],
    [4.18, '0:04'],
    [59.9, '0:59'],
    [61, '1:01'],
    [3600, '60:00'],
  ])('%s s -> %s', (seconds, label) => {
    expect(formatDuration(seconds)).toBe(label);
  });
});

describe('formatEngineName', () => {
  it('names every engine, with the Qwen size when given', () => {
    expect(formatEngineName('qwen', '0.6B')).toBe('Qwen 0.6B');
    expect(formatEngineName('kokoro')).toBe('Kokoro 82M');
    expect(formatEngineName('omnivoice')).toBe('OmniVoice');
    expect(formatEngineName(undefined)).toBe('Qwen');
  });
});

describe('formatFileSize', () => {
  it.each([
    [0, '0 Bytes'],
    [512, '512 Bytes'],
    [1536, '1.5 KB'],
    [970 * 1024 * 1024, '970 MB'],
  ])('%s -> %s', (bytes, label) => {
    expect(formatFileSize(bytes)).toBe(label);
  });
});
