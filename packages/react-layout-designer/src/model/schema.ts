import { z } from 'zod';

import {
  HEADING_MAX,
  HEIGHT_MAX_MM,
  HEIGHT_MIN_MM,
  SECTION_KEY_PATTERN,
  TEXT_MAX,
} from './constants.js';

export { HEADING_MAX, HEIGHT_MAX_MM, HEIGHT_MIN_MM, SECTION_KEY_PATTERN, TEXT_MAX };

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
