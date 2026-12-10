import type { LayoutDesignerTheme } from '@usmansaleem10/react-layout-designer';

export interface Brand {
  id: string;
  name: string;
  /** Swatch shown in the brand picker. */
  swatch: string;
  light: LayoutDesignerTheme;
  dark: LayoutDesignerTheme;
}

/**
 * Three white-label brands. Each only overrides a handful of tokens through the
 * `theme` prop; everything else comes from the host's variables.
 */
export const brands: Brand[] = [
  {
    id: 'blue',
    name: 'Blue',
    swatch: 'oklch(0.52 0.17 258)',
    light: {},
    dark: {},
  },
  {
    id: 'teal',
    name: 'Teal',
    swatch: 'oklch(0.55 0.1 185)',
    light: {
      colorPrimary: 'oklch(0.55 0.1 185)',
      colorRing: 'oklch(0.62 0.1 185)',
      radius: '0.375rem',
    },
    dark: {
      colorPrimary: 'oklch(0.74 0.11 182)',
      colorPrimaryForeground: 'oklch(0.18 0.02 185)',
      colorRing: 'oklch(0.74 0.11 182)',
      radius: '0.375rem',
    },
  },
  {
    id: 'plum',
    name: 'Plum',
    swatch: 'oklch(0.5 0.16 330)',
    light: {
      colorPrimary: 'oklch(0.5 0.16 330)',
      colorRing: 'oklch(0.58 0.15 330)',
      colorAccent: 'oklch(0.96 0.015 330)',
      radius: '0.75rem',
    },
    dark: {
      colorPrimary: 'oklch(0.74 0.13 330)',
      colorPrimaryForeground: 'oklch(0.2 0.03 330)',
      colorRing: 'oklch(0.74 0.13 330)',
      colorAccent: 'oklch(0.29 0.03 330)',
      radius: '0.75rem',
    },
  },
];
