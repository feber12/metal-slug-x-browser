import { Phaser } from './phaser';
import { BootScene } from './scenes/BootScene';
import { PreloadScene } from './scenes/PreloadScene';
import { AssetPreviewScene } from './scenes/AssetPreviewScene';

const game = new Phaser.Game({
  type: Phaser.AUTO,
  parent: 'game',
  width: 640,
  height: 360,
  pixelArt: true,
  roundPixels: true,
  backgroundColor: '#7ec8e3',
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH
  },
  scene: [BootScene, PreloadScene, AssetPreviewScene]
});

const status = document.getElementById('status')!;
window.addEventListener('msx:status', (ev) => {
  const detail = (ev as CustomEvent).detail;
  status.textContent = JSON.stringify(detail, null, 2);
});

document.getElementById('btn-idle')!.addEventListener('click', () => window.dispatchEvent(new CustomEvent('msx:anim', { detail: 'player.idle' })));
document.getElementById('btn-run')!.addEventListener('click', () => window.dispatchEvent(new CustomEvent('msx:anim', { detail: 'player.run' })));
document.getElementById('btn-flip')!.addEventListener('click', () => window.dispatchEvent(new CustomEvent('msx:flip')));
document.getElementById('chk-pivot')!.addEventListener('change', (ev) => window.dispatchEvent(new CustomEvent('msx:pivot', { detail: (ev.target as HTMLInputElement).checked })));
document.getElementById('chk-grid')!.addEventListener('change', (ev) => window.dispatchEvent(new CustomEvent('msx:grid', { detail: (ev.target as HTMLInputElement).checked })));

export default game;
