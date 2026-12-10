import { z } from 'zod';

export const SECTION_KEY_PATTERN = /^[a-z][a-z0-9_]{0,49}$/;
export const HEADING_MAX = 80;
export const TEXT_MAX = 1000;
export const HEIGHT_MIN_MM = 1;
export const HEIGHT_MAX_MM = 200;

export const alignSchema = z.enum(['left', 'center', 'right']);
export const targetSchema = z.enum(['ui', 'print']);
export const sectionTypeSchema = z.enum(['dynamic', 'static']);

export const targetSettingsSchema = z.object({
  show: z.boolean(),
  order: z.number().int().min(1),
  align: alignSchema,
});

export const printSettingsSchema = targetSettingsSchema.extend({
  heightMm: z.number().int().min(HEIGHT_MIN_MM).max(HEIGHT_MAX_MM).nullable(),
});

export const layoutSectionSchema = z.object({
  key: z.string().regex(SECTION_KEY_PATTERN, 'Use lowercase letters, digits and underscores'),
  heading: z.string().max(HEADING_MAX),
  type: sectionTypeSchema,
  text: z.string().max(TEXT_MAX),
  ui: targetSettingsSchema,
  print: printSettingsSchema,
});

export const layoutSectionDefinitionSchema = z.object({
  key: z.string().regex(SECTION_KEY_PATTERN),
  label: z.string().min(1),
  locked: z.string().nullable(),
  paediatricOnly: z.boolean(),
});

export const layoutSchema = z.array(layoutSectionSchema);
