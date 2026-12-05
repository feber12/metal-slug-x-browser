import { describe, expect, it } from 'vitest';
import { FixedStepClock } from '@msx/core';

describe('FixedStepClock', () => {
  it('runs fixed steps at 60 Hz', () => {
    const clock = new FixedStepClock({ hz: 60 });
    let steps = 0;
    clock.advance(1000 / 60, () => steps++);
    expect(steps).toBe(1);
  });

  it('caps catch-up substeps', () => {
    const clock = new FixedStepClock({ hz: 60, maxSubSteps: 3 });
    let steps = 0;
    clock.advance(1000, () => steps++);
    expect(steps).toBe(3);
  });

  it('ignores invalid delta', () => {
    const clock = new FixedStepClock();
    let steps = 0;
    clock.advance(-5, () => steps++);
    clock.advance(Number.NaN, () => steps++);
    expect(steps).toBe(0);
  });
});
