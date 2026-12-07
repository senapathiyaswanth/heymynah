import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { useServerStore } from '@/stores/serverStore';
import { withToken } from './engineAuth';

const ENGINE = 'http://127.0.0.1:17493';

describe('withToken', () => {
  beforeEach(() => {
    useServerStore.setState({ serverUrl: ENGINE, accessToken: '' });
  });
  afterEach(() => {
    useServerStore.setState({ accessToken: '' });
  });

  it('leaves URLs alone when no token is set', () => {
    expect(withToken(`${ENGINE}/audio/abc`)).toBe(`${ENGINE}/audio/abc`);
  });

  it('adds the token to engine URLs, keeping existing query parameters', () => {
    useServerStore.setState({ accessToken: 's3cret' });
    expect(withToken(`${ENGINE}/audio/abc`)).toBe(`${ENGINE}/audio/abc?token=s3cret`);
    expect(withToken(`${ENGINE}/history?limit=20`)).toBe(`${ENGINE}/history?limit=20&token=s3cret`);
  });

  it('never sends the token to another origin', () => {
    useServerStore.setState({ accessToken: 's3cret' });
    expect(withToken('https://example.com/image.png')).toBe('https://example.com/image.png');
    expect(withToken('http://127.0.0.1:9999/audio/abc')).toBe('http://127.0.0.1:9999/audio/abc');
  });

  it('encodes tokens safely', () => {
    useServerStore.setState({ accessToken: 'a b&c=d' });
    const url = new URL(withToken(`${ENGINE}/audio/x`));
    expect(url.searchParams.get('token')).toBe('a b&c=d');
  });
});
