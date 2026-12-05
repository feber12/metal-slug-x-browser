import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import sharp from 'sharp';

export const ROOT = path.resolve(import.meta.dirname, '../..');
export const SOURCE_DIR = process.env.MSX_SOURCE_DIR
  ? path.resolve(process.env.MSX_SOURCE_DIR)
  : path.resolve(ROOT, '../uploads');
export const OUT_DIR = path.join(ROOT, 'apps/web/public/assets/f1');

export const SOURCES = {
  sprites: 'image.png',
  backgrounds: '1_image.png',
  systemUi: '2_image.png',
  hud: '3_image.png',
  logos: '4_image.png'
};

export const CHROMA = {
  cyan: [153, 217, 234],
  magenta: [255, 0, 255],
  green: [0, 248, 0]
};

export function ensureDir(dir) {
  fs.mkdirSync(dir, { recursive: true });
}

export function readJson(file) {
  return JSON.parse(fs.readFileSync(file, 'utf8'));
}

export function writeJson(file, data) {
  ensureDir(path.dirname(file));
  fs.writeFileSync(file, JSON.stringify(data, null, 2) + '\n');
}

export function sha256(file) {
  return crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex');
}

export function colorDistance(a, b) {
  return Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) + Math.abs(a[2] - b[2]);
}

export async function extractRgba(file, rect, chromaKeys = [], tolerance = 60) {
  const { data, info } = await sharp(file)
    .extract({ left: rect.left, top: rect.top, width: rect.width, height: rect.height })
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  const out = Buffer.from(data);
  for (let i = 0; i < out.length; i += info.channels) {
    const rgb = [out[i], out[i + 1], out[i + 2]];
    if (chromaKeys.some(key => colorDistance(rgb, key) <= tolerance)) {
      out[i + 3] = 0;
    }
  }
  return { data: out, width: info.width, height: info.height };
}

export function opaqueBounds(rgba) {
  const { data, width, height } = rgba;
  let minX = width, minY = height, maxX = -1, maxY = -1, count = 0;
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      if (data[(y * width + x) * 4 + 3] > 16) {
        count++;
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }
  if (count === 0) return null;
  return { x: minX, y: minY, w: maxX - minX + 1, h: maxY - minY + 1, count };
}

export async function rgbaToPng(rgba) {
  return sharp(rgba.data, { raw: { width: rgba.width, height: rgba.height, channels: 4 } }).png().toBuffer();
}

/** Very small shelf packer; enough for F1. */
export function packFrames(frames, padding = 2, maxWidth = 2048) {
  let x = padding, y = padding, rowH = 0, width = 0, height = 0;
  const placed = [];
  for (const frame of frames) {
    if (x + frame.width + padding > maxWidth) {
      x = padding;
      y += rowH + padding;
      rowH = 0;
    }
    placed.push({ ...frame, x, y });
    x += frame.width + padding;
    rowH = Math.max(rowH, frame.height);
    width = Math.max(width, x);
    height = Math.max(height, y + rowH + padding);
  }
  return { placed, width: Math.max(1, width), height: Math.max(1, height) };
}
