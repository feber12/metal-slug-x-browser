/** Runtime Phaser is loaded from /vendor/phaser.min.js to keep the F1 bundle small. */
type PhaserGlobal = typeof import('phaser');

declare global {
  interface Window {
    Phaser: PhaserGlobal;
  }
}

if (!window.Phaser) {
  throw new Error('Phaser global not found. Ensure /vendor/phaser.min.js is loaded before main.ts.');
}

export const Phaser = window.Phaser;
