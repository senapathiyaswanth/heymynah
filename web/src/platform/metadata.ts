import type { PlatformMetadata } from '@/platform/types';

export const webMetadata: PlatformMetadata = {
  async getVersion(): Promise<string> {
    // Injected from web/package.json by vite.config.ts.
    return import.meta.env.VITE_APP_VERSION || '1.0.0';
  },
  isTauri: false,
};
