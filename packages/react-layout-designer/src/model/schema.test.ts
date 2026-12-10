import { describe, expect, it } from 'vitest';
import { definitions, makeLayout } from '../test/fixtures.js';
import { layoutSchema, layoutSectionDefinitionSchema, layoutSectionSchema } from './schema.js';

describe('zod schemas', () => {
  it('parse a valid layout and definitions', () => {
    expect(layoutSchema.parse(makeLayout())).toEqual(makeLayout());
    for (const definition of definitions) {
      expect(layoutSectionDefinitionSchema.parse(definition)).toEqual(definition);
    }
  });

  it.each([
    ['key pattern', { key: '1abc' }],
    ['key length', { key: 'a'.repeat(51) }],
    ['heading length', { heading: 'h'.repeat(81) }],
    ['text length', { text: 't'.repeat(1001) }],
    ['type', { type: 'other' }],
  ])('reject a bad %s', (_name, patch) => {
    const section = { ...makeLayout()[0], ...patch };
    expect(layoutSectionSchema.safeParse(section).success).toBe(false);
  });

  it.each([0, 201, 1.5])('reject a print height of %s mm', (heightMm) => {
    const base = makeLayout()[0];
    const section = { ...base, print: { ...base?.print, heightMm } };
    expect(layoutSectionSchema.safeParse(section).success).toBe(false);
  });

  it('rejects a zero order and an unknown alignment', () => {
    const base = makeLayout()[0];
    expect(layoutSectionSchema.safeParse({ ...base, ui: { ...base?.ui, order: 0 } }).success).toBe(
      false,
    );
    expect(
      layoutSectionSchema.safeParse({ ...base, ui: { ...base?.ui, align: 'justify' } }).success,
    ).toBe(false);
  });
});
