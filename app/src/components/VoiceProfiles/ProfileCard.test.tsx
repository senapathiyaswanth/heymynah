import { fireEvent, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import type { VoiceProfileResponse } from '@/lib/api/types';
import { useUIStore } from '@/stores/uiStore';
import { axeViolations, renderWithProviders } from '@/test/render';
import { ProfileCard } from './ProfileCard';

const mira: VoiceProfileResponse = {
  id: 'mira',
  name: 'Mira',
  description: 'Bright British presenter',
  language: 'en',
  voice_type: 'preset',
  preset_engine: 'kokoro',
  generation_count: 3,
  sample_count: 0,
  created_at: '2026-10-01T00:00:00Z',
  updated_at: '2026-10-01T00:00:00Z',
};

describe('ProfileCard', () => {
  beforeEach(() => {
    useUIStore.setState({
      selectedProfileId: null,
      editingProfileId: null,
      profileDialogOpen: false,
    });
  });

  it('has no nested or unnamed controls', async () => {
    const { container } = renderWithProviders(<ProfileCard profile={mira} />);
    expect(await axeViolations(container)).toEqual([]);
  });

  it('selects the voice from one toggle button that reports its state', () => {
    renderWithProviders(<ProfileCard profile={mira} />);
    const select = screen.getByRole('button', { name: /Mira, en\. Select as voice/ });
    expect(select.getAttribute('aria-pressed')).toBe('false');

    fireEvent.click(select);
    expect(useUIStore.getState().selectedProfileId).toBe('mira');
    expect(
      screen.getByRole('button', { name: /Selected as voice/ }).getAttribute('aria-pressed'),
    ).toBe('true');
  });

  it('keeps the actions separate from selecting', () => {
    renderWithProviders(<ProfileCard profile={mira} />);
    fireEvent.click(screen.getByRole('button', { name: 'Edit profile' }));

    expect(useUIStore.getState().editingProfileId).toBe('mira');
    expect(useUIStore.getState().profileDialogOpen).toBe(true);
    expect(useUIStore.getState().selectedProfileId).toBeNull();
    // Each action is its own button, not something nested inside the select button.
    const select = screen.getByRole('button', { name: /Mira, en\./ });
    for (const name of ['Export profile', 'Edit profile', 'Delete profile']) {
      expect(select.contains(screen.getByRole('button', { name }))).toBe(false);
    }
  });
});
