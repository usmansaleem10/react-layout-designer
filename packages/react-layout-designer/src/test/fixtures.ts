import { createLayout } from '../model/layout.js';
import type { LayoutSection, LayoutSectionDefinition } from '../model/types.js';

export const definitions: LayoutSectionDefinition[] = [
  {
    key: 'patient',
    label: 'Patient details',
    locked: 'Required to identify the patient.',
    paediatricOnly: false,
  },
  { key: 'vitals', label: 'Vitals', locked: null, paediatricOnly: false },
  { key: 'growth', label: 'Growth chart', locked: null, paediatricOnly: true },
  {
    key: 'medicines',
    label: 'Medicines',
    locked: 'A prescription must list medicines.',
    paediatricOnly: false,
  },
  { key: 'advice', label: 'Advice', locked: null, paediatricOnly: false },
];

export function makeLayout(): LayoutSection[] {
  return createLayout(definitions);
}

export const keysOf = (sections: readonly LayoutSection[]) => sections.map((s) => s.key);
