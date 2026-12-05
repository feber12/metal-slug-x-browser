import { Phaser } from '../phaser';

export class AssetPreviewScene extends Phaser.Scene {
  private player!: Phaser.GameObjects.Sprite;
  private pivotMarker!: Phaser.GameObjects.Arc;
  private grid!: Phaser.GameObjects.Graphics;
  private info!: Phaser.GameObjects.Text;
  private showPivot = false;
  private showGrid = false;

  constructor() { super('AssetPreview'); }

  create() {
    const W = this.scale.width;
    const H = this.scale.height;
    this.cameras.main.setBackgroundColor('#8fd3f4');

    // Simple sky gradient bands for F1 preview.
    const sky = this.add.graphics();
    sky.fillGradientStyle(0x8fd3f4, 0x8fd3f4, 0xf7e7b4, 0xf7e7b4, 1);
    sky.fillRect(0, 0, W, H);

    const dunes = this.add.tileSprite(0, H - 110, W, 110, 'f1', 'bg.dunes').setOrigin(0, 0);
    dunes.setTileScale(1, 1);

    const groundY = H - 48;
    this.player = this.add.sprite(W / 2, groundY, 'f1', 'player.idle.0').setOrigin(0.5, 1).setScale(2);
    this.player.play('player.idle');

    this.pivotMarker = this.add.circle(this.player.x, this.player.y, 3, 0xff3355).setVisible(false).setDepth(10);
    this.grid = this.add.graphics().setDepth(9).setVisible(false);
    this.drawGrid();

    this.info = this.add.text(8, 8, '', { fontFamily: 'monospace', fontSize: '12px', color: '#0d1117', backgroundColor: '#ffffffaa', padding: { x: 6, y: 4 } }).setDepth(20);
    this.updateInfo();

    this.input.keyboard!.on('keydown-ONE', () => this.setAnim('player.idle'));
    this.input.keyboard!.on('keydown-TWO', () => this.setAnim('player.run'));
    this.input.keyboard!.on('keydown-F', () => this.toggleFlip());
    this.input.keyboard!.on('keydown-P', () => this.setPivot(!this.showPivot));
    this.input.keyboard!.on('keydown-G', () => this.setGrid(!this.showGrid));

    window.addEventListener('msx:anim', (ev) => this.setAnim((ev as CustomEvent).detail));
    window.addEventListener('msx:flip', () => this.toggleFlip());
    window.addEventListener('msx:pivot', (ev) => this.setPivot(Boolean((ev as CustomEvent).detail)));
    window.addEventListener('msx:grid', (ev) => this.setGrid(Boolean((ev as CustomEvent).detail)));

    window.dispatchEvent(new CustomEvent('msx:status', { detail: {
      stage: 'preview-ready',
      animation: 'player.idle',
      pivot: { x: 0.5, y: 1 },
      controls: ['1 idle', '2 run', 'F flip', 'P pivot', 'G grid']
    }}));
  }

  private drawGrid() {
    this.grid.clear();
    this.grid.lineStyle(1, 0x000000, 0.12);
    for (let x = 0; x <= this.scale.width; x += 32) this.grid.lineBetween(x, 0, x, this.scale.height);
    for (let y = 0; y <= this.scale.height; y += 32) this.grid.lineBetween(0, y, this.scale.width, y);
  }

  private setAnim(key: string) {
    if (!this.anims.exists(key)) return;
    this.player.play(key);
    this.updateInfo();
  }

  private toggleFlip() {
    this.player.toggleFlipX();
    this.updateInfo();
  }

  private setPivot(v: boolean) {
    this.showPivot = v;
    this.pivotMarker.setVisible(v);
    this.updateInfo();
  }

  private setGrid(v: boolean) {
    this.showGrid = v;
    this.grid.setVisible(v);
  }

  private updateInfo() {
    const frame = this.player.frame.name;
    this.info.setText([
      `anim: ${this.player.anims.currentAnim?.key ?? '-'}`,
      `frame: ${frame}`,
      `flipX: ${this.player.flipX}`,
      `pivot: ${this.showPivot ? 'visible' : 'hidden'}`
    ]);
    window.dispatchEvent(new CustomEvent('msx:status', { detail: {
      stage: 'preview',
      animation: this.player.anims.currentAnim?.key,
      frame,
      flipX: this.player.flipX,
      showPivot: this.showPivot,
      showGrid: this.showGrid
    }}));
  }

  update() {
    if (this.showPivot) {
      this.pivotMarker.setPosition(this.player.x, this.player.y);
    }
  }
}
