import { Phaser } from '../phaser';

export class BootScene extends Phaser.Scene {
  constructor() { super('Boot'); }
  create() {
    this.add.text(16, 16, 'MSX Browser F1\nBoot OK', { fontFamily: 'monospace', fontSize: '16px', color: '#0d1117' });
    this.scene.start('Preload');
  }
}
