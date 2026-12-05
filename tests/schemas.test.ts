import { describe, expect, it } from 'vitest';
import { AtlasSchema, AnimationsSchema, ManifestSchema } from '@msx/schemas';

describe('asset schemas', () => {
  it('accepts a minimal atlas', () => {
    const atlas = {
      frames: {
        'player.idle.0': {
          frame: { x: 0, y: 0, w: 34, h: 40 },
          rotated: false,
          trimmed: false,
          spriteSourceSize: { x: 0, y: 0, w: 34, h: 40 },
          sourceSize: { w: 34, h: 40 },
          pivot: { x: 0.5, y: 1 }
        }
      },
      meta: { image: 'atlas.png', size: { w: 64, h: 64 }, scale: '1', format: 'RGBA8888' }
    };
    expect(AtlasSchema.safeParse(atlas).success).toBe(true);
  });

  it('rejects empty animations', () => {
    expect(AnimationsSchema.safeParse({ animations: [{ key: 'x', frames: [], frameRate: 6, repeat: -1 }] }).success).toBe(false);
  });

  it('requires manifest schema version 1', () => {
    const manifest = {
      schemaVersion: 1,
      id: 'test',
      generatedAt: new Date().toISOString(),
      engineVersion: '0.1.0',
      atlas: 'atlas.json',
      animations: 'animations.json',
      assets: [],
      checksums: {},
      warnings: []
    };
    expect(ManifestSchema.safeParse(manifest).success).toBe(true);
    expect(ManifestSchema.safeParse({ ...manifest, schemaVersion: 2 }).success).toBe(false);
  });
});
