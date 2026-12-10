import type { LayoutSection, LayoutSectionDefinition } from '@usmansaleem10/react-layout-designer';
import type { ReactNode } from 'react';

export interface DocumentPreset {
  id: string;
  name: string;
  description: string;
  definitions: LayoutSectionDefinition[];
  layout: LayoutSection[];
  sampleData: Record<string, ReactNode>;
}

/** Builds a section with the same settings on both targets; overrides per target follow. */
export function section(
  key: string,
  heading: string,
  order: number,
  overrides: {
    type?: LayoutSection['type'];
    text?: string;
    ui?: Partial<LayoutSection['ui']>;
    print?: Partial<LayoutSection['print']>;
  } = {},
): LayoutSection {
  return {
    key,
    heading,
    type: overrides.type ?? 'dynamic',
    text: overrides.text ?? '',
    ui: { show: true, order, align: 'left', ...overrides.ui },
    print: { show: true, order, align: 'left', heightMm: null, ...overrides.print },
  };
}
