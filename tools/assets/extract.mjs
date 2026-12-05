import path from 'node:path';
import sharp from 'sharp';
import {
  ROOT, SOURCE_DIR, OUT_DIR, SOURCES, CHROMA,
  ensureDir, extractRgba, opaqueBounds, rgbaToPng, packFrames, writeJson, sha256
} from './common.mjs';

const warnings = [];
const assets = [];
const frames = [];

function sourceFile(name) {
  const full = path.join(SOURCE_DIR, SOURCES[name]);
  return full;
}

async function addFrame(id, source, rect, chromaKeys, opts = {}) {
  const file = sourceFile(source);
  const rgba = await extractRgba(file, rect, chromaKeys, opts.tolerance ?? 60);
  const bounds = opaqueBounds(rgba);
  if (!bounds) {
    warnings.push(`Empty frame after chroma key: ${id}`);
    return;
  }
  // Keep the authored cell size for stable animation alignment; trim only fully empty cells.
  const png = await rgbaToPng(rgba);
  frames.push({
    id,
    png,
    width: rgba.width,
    height: rgba.height,
    pivot: opts.pivot ?? { x: 0.5, y: 1 },
    source,
    rect,
    opaquePixels: bounds.count,
    license: 'user-provided',
    notes: opts.notes ?? 'F1 preview asset; not yet validated against original game frame data.'
  });
}

// Character: first column of the large sprite sheet. These cells are a conservative F1 subset.
const idleRects = [
  { left: 8, top: 692, width: 34, height: 40 },
  { left: 44, top: 692, width: 34, height: 40 },
  { left: 78, top: 692, width: 34, height: 40 },
  { left: 112, top: 692, width: 34, height: 40 }
];
const runRects = [
  { left: 8, top: 776, width: 38, height: 42 },
  { left: 46, top: 776, width: 38, height: 42 },
  { left: 84, top: 776, width: 38, height: 42 },
  { left: 122, top: 776, width: 38, height: 42 }
];

for (let i = 0; i < idleRects.length; i++) {
  await addFrame(`player.idle.${i}`, 'sprites', idleRects[i], [CHROMA.cyan], {
    pivot: { x: 0.5, y: 1 },
    notes: 'Idle candidate from first sprite column. Variant not yet identified.'
  });
}
for (let i = 0; i < runRects.length; i++) {
  await addFrame(`player.run.${i}`, 'sprites', runRects[i], [CHROMA.cyan], {
    pivot: { x: 0.5, y: 1 },
    notes: 'Run candidate from first sprite column. Variant not yet identified.'
  });
}

// Desert dunes strip from background sheet. Magenta/green are treated as transparency keys.
await addFrame('bg.dunes', 'backgrounds', { left: 0, top: 515, width: 1010, height: 80 }, [CHROMA.magenta, CHROMA.green], {
  pivot: { x: 0.5, y: 1 },
  tolerance: 90,
  notes: 'Desert dunes strip. Seams and parallax scale not yet validated.'
});

if (frames.length === 0) {
  console.error('No frames extracted. Check source sheets and rectangles.');
  process.exit(1);
}

const { placed, width, height } = packFrames(frames, 2, 2048);
const atlasImage = sharp({
  create: { width, height, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } }
}).composite(placed.map(f => ({ input: f.png, left: f.x, top: f.y })));

ensureDir(OUT_DIR);
const atlasPng = path.join(OUT_DIR, 'atlas.png');
await atlasImage.png().toFile(atlasPng);

const atlas = {
  frames: Object.fromEntries(placed.map(f => [f.id, {
    frame: { x: f.x, y: f.y, w: f.width, h: f.height },
    rotated: false,
    trimmed: false,
    spriteSourceSize: { x: 0, y: 0, w: f.width, h: f.height },
    sourceSize: { w: f.width, h: f.height },
    pivot: f.pivot
  }])),
  meta: { image: 'atlas.png', size: { w: width, h: height }, scale: '1', format: 'RGBA8888' }
};
writeJson(path.join(OUT_DIR, 'atlas.json'), atlas);

const animations = {
  animations: [
    { key: 'player.idle', frames: idleRects.map((_, i) => `player.idle.${i}`), frameRate: 6, repeat: -1, pivot: { x: 0.5, y: 1 } },
    { key: 'player.run', frames: runRects.map((_, i) => `player.run.${i}`), frameRate: 12, repeat: -1, pivot: { x: 0.5, y: 1 } }
  ]
};
writeJson(path.join(OUT_DIR, 'animations.json'), animations);

for (const f of placed) {
  assets.push({
    id: f.id,
    source: `uploads/${SOURCES[f.source]}`,
    sourceRect: { x: f.rect.left, y: f.rect.top, w: f.rect.width, h: f.rect.height },
    license: f.license,
    notes: f.notes
  });
}

const manifest = {
  schemaVersion: 1,
  id: 'msx.f1.preview',
  generatedAt: new Date().toISOString(),
  engineVersion: '0.1.0',
  atlas: 'atlas.json',
  animations: 'animations.json',
  assets,
  checksums: {
    'atlas.png': sha256(atlasPng),
    'atlas.json': sha256(path.join(OUT_DIR, 'atlas.json')),
    'animations.json': sha256(path.join(OUT_DIR, 'animations.json'))
  },
  warnings
};
writeJson(path.join(OUT_DIR, 'manifest.json'), manifest);
writeJson(path.join(ROOT, 'docs/f1-extraction-report.json'), {
  generatedAt: manifest.generatedAt,
  frames: placed.map(f => ({ id: f.id, x: f.x, y: f.y, w: f.width, h: f.height, opaquePixels: f.opaquePixels })),
  atlas: { width, height },
  warnings
});
console.log(`Extracted ${placed.length} frames to ${OUT_DIR}`);
if (warnings.length) console.warn(warnings.join('\n'));
