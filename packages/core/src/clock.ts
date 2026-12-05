export interface FixedStepOptions {
  hz?: number;
  maxSubSteps?: number;
}

/** Deterministic fixed-step accumulator. Render interpolation alpha is returned. */
export class FixedStepClock {
  readonly stepMs: number;
  private accumulator = 0;
  private readonly maxSubSteps: number;

  constructor(opts: FixedStepOptions = {}) {
    const hz = opts.hz ?? 60;
    if (hz <= 0) throw new Error('hz must be > 0');
    this.stepMs = 1000 / hz;
    this.maxSubSteps = opts.maxSubSteps ?? 5;
  }

  advance(deltaMs: number, step: (stepMs: number) => void): number {
    if (!Number.isFinite(deltaMs) || deltaMs < 0) return this.accumulator / this.stepMs;
    this.accumulator += deltaMs;
    let steps = 0;
    while (this.accumulator >= this.stepMs && steps < this.maxSubSteps) {
      step(this.stepMs);
      this.accumulator -= this.stepMs;
      steps++;
    }
    if (steps === this.maxSubSteps) this.accumulator = 0;
    return this.accumulator / this.stepMs;
  }
}
