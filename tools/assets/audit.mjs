import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
import { ROOT, SOURCE_DIR, SOURCES, ensureDir, writeJson } from './common.mjs';

const report = {
  schemaVersion: 1,
  generatedAt: new Date().toISOString(),
  sourceDir: SOURCE_DIR,
  status: 'visual-review-only',
  assets: [],
  missing: [
    'animation-metadata',
    'exact-character-variant-identification',
    'mission-2-6-backgrounds',
    'validated-bosses',
    'licensed-audio',
    'balance-tables',
    'redistribution-permissions'
  ]
};

for (const [role, file] of Object.entries(SOURCES)) {
  const full = path.join(SOURCE_DIR, file);
  if (!fs.existsSync(full)) {
    report.assets.push({ role, file, exists: false });
    continue;
  }
  const meta = await sharp(full).metadata();
  report.assets.push({
    role,
    file,
    exists: true,
    width: meta.width,
    height: meta.height,
    format: meta.format,
    bytes: fs.statSync(full).size,
    license: 'unknown',
    notes: 'User-provided sheet. Requires frame-level validation before gameplay use.'
  });
}

const out = path.join(ROOT, 'docs/asset-audit.json');
ensureDir(path.dirname(out));
writeJson(out, report);
console.log(`Asset audit written: ${out}`);
