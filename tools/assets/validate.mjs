import path from 'node:path';
import fs from 'node:fs';
import sharp from 'sharp';
import { OUT_DIR, readJson, sha256, extractRgba, opaqueBounds } from './common.mjs';

const errors = [];
const atlas = readJson(path.join(OUT_DIR, 'atlas.json'));
const animations = readJson(path.join(OUT_DIR, 'animations.json'));
const manifest = readJson(path.join(OUT_DIR, 'manifest.json'));
const png = path.join(OUT_DIR, 'atlas.png');
const meta = await sharp(png).metadata();

if (meta.width !== atlas.meta.size.w || meta.height !== atlas.meta.size.h) {
  errors.push('Atlas PNG size does not match atlas.json meta.size');
}

for (const [name, f] of Object.entries(atlas.frames)) {
  const { x, y, w, h } = f.frame;
  if (x < 0 || y < 0 || x + w > meta.width || y + h > meta.height) errors.push(`Frame out of bounds: ${name}`);
  if (w <= 0 || h <= 0) errors.push(`Invalid frame size: ${name}`);
  if (f.pivot && (f.pivot.x < 0 || f.pivot.x > 1 || f.pivot.y < 0 || f.pivot.y > 1)) errors.push(`Invalid pivot: ${name}`);
  const rgba = await extractRgba(png, { left: x, top: y, width: w, height: h }, []);
  if (!opaqueBounds(rgba)) errors.push(`Frame has no opaque pixels: ${name}`);
}

for (const anim of animations.animations) {
  for (const frame of anim.frames) {
    if (!atlas.frames[frame]) errors.push(`Animation ${anim.key} references missing frame ${frame}`);
  }
  if (anim.frameRate <= 0) errors.push(`Invalid frameRate: ${anim.key}`);
}

for (const [file, hash] of Object.entries(manifest.checksums)) {
  const full = path.join(OUT_DIR, file);
  if (!fs.existsSync(full)) errors.push(`Missing checksum file: ${file}`);
  else if (sha256(full) !== hash) errors.push(`Checksum mismatch: ${file}`);
}

if (errors.length) {
  console.error(errors.join('\n'));
  process.exit(1);
}
console.log(`Validated ${Object.keys(atlas.frames).length} frames, ${animations.animations.length} animations, ${Object.keys(manifest.checksums).length} checksums.`);
