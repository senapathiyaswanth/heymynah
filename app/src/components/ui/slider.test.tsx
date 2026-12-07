import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { axeViolations } from '@/test/render';
import { Slider } from './slider';

describe('Slider', () => {
  it('names the thumb, which is the element with role="slider"', async () => {
    const { container } = render(
      <Slider aria-label="Volume" aria-valuetext="50%" value={[50]} max={100} />,
    );
    const thumb = screen.getByRole('slider', { name: 'Volume' });
    expect(thumb.getAttribute('aria-valuetext')).toBe('50%');
    expect(thumb.getAttribute('aria-valuenow')).toBe('50');
    expect(container.firstElementChild?.hasAttribute('aria-label')).toBe(false);
    expect(await axeViolations(container)).toEqual([]);
  });

  it('supports a visible label through aria-labelledby', () => {
    render(
      <>
        <span id="crossfade-label">Crossfade</span>
        <Slider aria-labelledby="crossfade-label" value={[30]} max={200} />
      </>,
    );
    expect(screen.getByRole('slider', { name: 'Crossfade' }).getAttribute('aria-valuenow')).toBe(
      '30',
    );
  });
});
