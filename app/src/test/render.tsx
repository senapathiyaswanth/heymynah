import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { cleanup, type RenderResult, render } from '@testing-library/react';
import axe from 'axe-core';
import type { ReactElement } from 'react';
import { afterEach } from 'vitest';
import '@/i18n';
import { PlatformProvider } from '@/platform/PlatformContext';
import type { Platform } from '@/platform/types';

// Vitest runs without globals, so Testing Library cannot register this itself.
afterEach(cleanup);

/**
 * Render a component with the providers the app gives it: React Query and a
 * platform. The platform is an empty stub; a test that needs a platform
 * feature passes its own.
 */
export function renderWithProviders(
  ui: ReactElement,
  platform: Partial<Platform> = {},
): RenderResult {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={client}>
      <PlatformProvider platform={platform as Platform}>{ui}</PlatformProvider>
    </QueryClientProvider>,
  );
}

// Structural WCAG rules that hold without a layout engine. Contrast and
// anything that measures boxes is checked in the browser audit instead.
const STRUCTURAL_RULES = [
  'aria-allowed-attr',
  'aria-input-field-name',
  'aria-required-attr',
  'aria-toggle-field-name',
  'aria-valid-attr-value',
  'button-name',
  'label',
  'link-name',
  'nested-interactive',
];

/** axe-core violations for `node`, as "rule: html" strings (empty when clean). */
export async function axeViolations(node: Element): Promise<string[]> {
  const result = await axe.run(node, {
    runOnly: { type: 'rule', values: STRUCTURAL_RULES },
    resultTypes: ['violations'],
  });
  return result.violations.flatMap((v) => v.nodes.map((n) => `${v.id}: ${n.html}`));
}
