import { z } from 'zod';

export const RectSchema = z.object({
  x: z.number().int().nonnegative(),
  y: z.number().int().nonnegative(),
  w: z.number().int().positive(),
  h: z.number().int().positive()
});

export const PivotSchema = z.object({
  x: z.number().min(0).max(1),
  y: z.number().min(0).max(1)
});

export const AtlasFrameSchema = z.object({
  frame: RectSchema,
  rotated: z.literal(false),
  trimmed: z.boolean(),
  spriteSourceSize: RectSchema.extend({ x: z.number().int().nonnegative(), y: z.number().int().nonnegative() }),
  sourceSize: z.object({ w: z.number().int().positive(), h: z.number().int().positive() }),
  pivot: PivotSchema.optional()
});

export const AtlasSchema = z.object({
  frames: z.record(z.string(), AtlasFrameSchema),
  meta: z.object({
    image: z.string(),
    size: z.object({ w: z.number().int().positive(), h: z.number().int().positive() }),
    scale: z.literal('1'),
    format: z.literal('RGBA8888')
  })
});

export const AnimationSchema = z.object({
  key: z.string().min(1),
  frames: z.array(z.string().min(1)).min(1),
  frameRate: z.number().positive(),
  repeat: z.number().int().min(-1),
  pivot: PivotSchema.optional()
});

export const AnimationsSchema = z.object({
  animations: z.array(AnimationSchema)
});

export const AssetEntrySchema = z.object({
  id: z.string().min(1),
  source: z.string().min(1),
  sourceRect: RectSchema.optional(),
  license: z.enum(['unknown', 'user-provided', 'original', 'licensed']),
  notes: z.string().optional()
});

export const ManifestSchema = z.object({
  schemaVersion: z.literal(1),
  id: z.string().min(1),
  generatedAt: z.string(),
  engineVersion: z.string(),
  atlas: z.string(),
  animations: z.string(),
  assets: z.array(AssetEntrySchema),
  checksums: z.record(z.string(), z.string()),
  warnings: z.array(z.string())
});

export type Atlas = z.infer<typeof AtlasSchema>;
export type Animations = z.infer<typeof AnimationsSchema>;
export type Manifest = z.infer<typeof ManifestSchema>;
