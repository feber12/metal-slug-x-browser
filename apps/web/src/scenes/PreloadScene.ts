import { Phaser } from '../phaser';

export class PreloadScene extends Phaser.Scene {
  constructor() { super('Preload'); }

  preload() {
    const label = this.add.text(16, 16, 'Cargando assets F1…', { fontFamily: 'monospace', fontSize: '14px', color: '#0d1117' });
    this.load.on('progress', (v: number) => label.setText(`Cargando assets F1… ${Math.round(v * 100)}%`));
    this.load.atlas('f1', 'assets/f1/atlas.png', 'assets/f1/atlas.json');
    this.load.json('f1-anims', 'assets/f1/animations.json');
    this.load.json('f1-manifest', 'assets/f1/manifest.json');
    this.load.on('loaderror', (file: Phaser.Loader.File) => {
      label.setText(`Error cargando ${file.key}. Revisa assets:all.`);
    });
  }

  create() {
    const anims = this.cache.json.get('f1-anims') as { animations: Array<{ key: string; frames: string[]; frameRate: number; repeat: number }> };
    for (const anim of anims.animations) {
      this.anims.create({
        key: anim.key,
        frames: anim.frames.map(f => ({ key: 'f1', frame: f })),
        frameRate: anim.frameRate,
        repeat: anim.repeat
      });
    }
    const manifest = this.cache.json.get('f1-manifest');
    window.dispatchEvent(new CustomEvent('msx:status', { detail: {
      stage: 'preload-complete',
      atlasFrames: Object.keys(this.textures.get('f1').frames).length,
      animations: anims.animations.map(a => a.key),
      warnings: manifest?.warnings ?? []
    }}));
    this.scene.start('AssetPreview');
  }
}
