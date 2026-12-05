import { describe, expect, it } from 'vitest';
import { DEFAULT_KEYBOARD_MAP, emptyInput } from '@msx/core';

describe('input mapping', () => {
  it('maps default keyboard actions', () => {
    expect(DEFAULT_KEYBOARD_MAP.ArrowLeft).toBe('left');
    expect(DEFAULT_KEYBOARD_MAP.KeyJ).toBe('fire');
    expect(DEFAULT_KEYBOARD_MAP.KeyK).toBe('grenade');
  });

  it('creates an empty snapshot with all actions', () => {
    const input = emptyInput();
    expect(input.left.pressed).toBe(false);
    expect(input.fire.justPressed).toBe(false);
    expect(Object.keys(input)).toHaveLength(10);
  });
});
