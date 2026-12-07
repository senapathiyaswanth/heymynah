import { describe, expect, it } from 'vitest';
import { displayLabelForKey, modifierSideHint, sortChordKeys } from './keyCodes';

describe('chord key helpers', () => {
  it('orders modifiers before the main key, in a stable order', () => {
    expect(sortChordKeys(['Space', 'ShiftRight', 'ControlRight'])).toEqual([
      'ControlRight',
      'ShiftRight',
      'Space',
    ]);
    expect(sortChordKeys(['KeyB', 'KeyA'])).toEqual(['KeyA', 'KeyB']);
  });

  it('labels letter, digit and named keys', () => {
    expect(displayLabelForKey('KeyR')).toBe('R');
    expect(displayLabelForKey('Num7')).toBe('7');
    expect(displayLabelForKey('F12')).toBe('F12');
    expect(displayLabelForKey('Escape')).toBe('Esc');
  });

  it('marks left and right modifier variants', () => {
    expect(modifierSideHint('ControlRight')).toBe('R');
    expect(modifierSideHint('ShiftLeft')).toBe('L');
    expect(modifierSideHint('Space')).toBeNull();
  });
});
