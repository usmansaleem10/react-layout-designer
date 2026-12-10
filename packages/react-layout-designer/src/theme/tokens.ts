/*
 * Theme tokens: the single source of truth for every visual value.
 *
 * Each token is a CSS custom property with the `--rld-` prefix. In the default
 * ("inherit") scheme a token first reads the matching shadcn/ui variable from the host
 * page (`--primary`, `--border`, ...) and only falls back to the built-in value, so the
 * designer matches a shadcn-based app with zero configuration.
 *
 * `src/tokens.css` is generated from this file (`pnpm tokens`) and a unit test fails if
 * the two drift apart. Keep this module free of imports so Node can run it directly.
 */

export interface TokenSpec {
  /** CSS custom property set on the designer root. */
  cssVar: `--rld-${string}`;
  /** shadcn/ui variable read first, when the host defines it. */
  shadcn?: `--${string}`;
  description: string;
}

export const tokenSpecs = {
  colorBackground: {
    cssVar: '--rld-color-background',
    shadcn: '--background',
    description: 'Page background behind panels',
  },
  colorForeground: {
    cssVar: '--rld-color-foreground',
    shadcn: '--foreground',
    description: 'Default text',
  },
  colorCard: {
    cssVar: '--rld-color-card',
    shadcn: '--card',
    description: 'Panel and row background',
  },
  colorCardForeground: {
    cssVar: '--rld-color-card-foreground',
    shadcn: '--card-foreground',
    description: 'Text on panels',
  },
  colorPopover: {
    cssVar: '--rld-color-popover',
    shadcn: '--popover',
    description: 'Menu background',
  },
  colorPopoverForeground: {
    cssVar: '--rld-color-popover-foreground',
    shadcn: '--popover-foreground',
    description: 'Menu text',
  },
  colorMuted: {
    cssVar: '--rld-color-muted',
    shadcn: '--muted',
    description: 'Subtle fills: segmented controls, hidden rows',
  },
  colorMutedForeground: {
    cssVar: '--rld-color-muted-foreground',
    shadcn: '--muted-foreground',
    description: 'Secondary text and icons',
  },
  colorAccent: {
    cssVar: '--rld-color-accent',
    shadcn: '--accent',
    description: 'Hover background',
  },
  colorAccentForeground: {
    cssVar: '--rld-color-accent-foreground',
    shadcn: '--accent-foreground',
    description: 'Text on hover background',
  },
  colorPrimary: {
    cssVar: '--rld-color-primary',
    shadcn: '--primary',
    description: 'Brand colour: switches, drop indicator, highlights',
  },
  colorPrimaryForeground: {
    cssVar: '--rld-color-primary-foreground',
    shadcn: '--primary-foreground',
    description: 'Text on the brand colour',
  },
  colorBorder: {
    cssVar: '--rld-color-border',
    shadcn: '--border',
    description: 'Hairline dividers and panel borders',
  },
  colorInput: {
    cssVar: '--rld-color-input',
    shadcn: '--input',
    description: 'Input borders and the off state of switches',
  },
  colorRing: { cssVar: '--rld-color-ring', shadcn: '--ring', description: 'Focus ring' },
  colorDestructive: {
    cssVar: '--rld-color-destructive',
    shadcn: '--destructive',
    description: 'Errors and destructive actions',
  },
  colorWarning: { cssVar: '--rld-color-warning', description: 'Validation warnings' },
  colorCanvas: { cssVar: '--rld-color-canvas', description: 'Backdrop behind the preview page' },
  colorPaper: {
    cssVar: '--rld-color-paper',
    description: 'Paper in the print preview (stays white in dark mode)',
  },
  colorPaperForeground: { cssVar: '--rld-color-paper-foreground', description: 'Text on paper' },
  colorPaperMuted: {
    cssVar: '--rld-color-paper-muted',
    description: 'Headings and labels on paper',
  },
  colorPaperRule: {
    cssVar: '--rld-color-paper-rule',
    description: 'Ruled lines marking reserved space on paper',
  },
  radius: {
    cssVar: '--rld-radius',
    shadcn: '--radius',
    description: 'Base corner radius (controls); cards use radius + 4px',
  },
  fontSans: {
    cssVar: '--rld-font-sans',
    shadcn: '--font-sans',
    description: 'Interface font stack',
  },
  fontSize: { cssVar: '--rld-font-size', description: 'Base interface font size' },
  shadowCard: {
    cssVar: '--rld-shadow-card',
    description: 'Resting elevation for cards and the paper',
  },
  shadowPop: {
    cssVar: '--rld-shadow-pop',
    description: 'Elevation for menus, tooltips and the drag overlay',
  },
  motionDuration: {
    cssVar: '--rld-motion-duration',
    description: 'Duration of hover and state transitions',
  },
  rowHeight: {
    cssVar: '--rld-row-height',
    description: 'Minimum height of a section row (density)',
  },
  rowPaddingX: {
    cssVar: '--rld-row-padding-x',
    description: 'Horizontal padding inside a row (density)',
  },
  rowGap: { cssVar: '--rld-row-gap', description: 'Gap between controls in a row (density)' },
  controlSize: { cssVar: '--rld-control-size', description: 'Size of icon buttons (density)' },
  panelPadding: {
    cssVar: '--rld-panel-padding',
    description: 'Padding inside panels and the toolbar (density)',
  },
} as const satisfies Record<string, TokenSpec>;

export type ThemeToken = keyof typeof tokenSpecs;

/** A complete set of token values. */
export type ThemeValues = Record<ThemeToken, string>;

/** Partial overrides accepted by the `theme` prop. */
export type LayoutDesignerTheme = Partial<ThemeValues>;

export type Density = 'comfortable' | 'compact';

/** Tokens that change with density. */
export type DensityToken = 'rowHeight' | 'rowPaddingX' | 'rowGap' | 'controlSize' | 'panelPadding';

export const densityPresets: Record<Density, Record<DensityToken, string>> = {
  comfortable: {
    rowHeight: '3.25rem',
    rowPaddingX: '0.75rem',
    rowGap: '0.5rem',
    controlSize: '2rem',
    panelPadding: '1rem',
  },
  compact: {
    rowHeight: '2.5rem',
    rowPaddingX: '0.5rem',
    rowGap: '0.375rem',
    controlSize: '1.75rem',
    panelPadding: '0.75rem',
  },
};

const shared = {
  colorCanvas: 'var(--rld-color-muted)',
  colorPaper: 'oklch(1 0 0)',
  colorPaperForeground: 'oklch(0.2 0.01 260)',
  colorPaperMuted: 'oklch(0.48 0.012 260)',
  colorPaperRule: 'oklch(0.9 0.005 260)',
  radius: '0.5rem',
  fontSans: "Inter, ui-sans-serif, system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif",
  fontSize: '0.875rem',
  motionDuration: '150ms',
  ...densityPresets.comfortable,
} satisfies Partial<ThemeValues>;

/** Built-in light palette. Calm neutrals with a blue accent. */
export const lightTheme: ThemeValues = {
  ...shared,
  colorBackground: 'oklch(0.985 0.002 260)',
  colorForeground: 'oklch(0.22 0.01 260)',
  colorCard: 'oklch(1 0 0)',
  colorCardForeground: 'oklch(0.22 0.01 260)',
  colorPopover: 'oklch(1 0 0)',
  colorPopoverForeground: 'oklch(0.22 0.01 260)',
  colorMuted: 'oklch(0.965 0.003 260)',
  colorMutedForeground: 'oklch(0.5 0.015 260)',
  colorAccent: 'oklch(0.955 0.006 260)',
  colorAccentForeground: 'oklch(0.22 0.01 260)',
  colorPrimary: 'oklch(0.52 0.17 258)',
  colorPrimaryForeground: 'oklch(0.99 0 0)',
  colorBorder: 'oklch(0.91 0.005 260)',
  colorInput: 'oklch(0.86 0.007 260)',
  colorRing: 'oklch(0.6 0.16 258)',
  colorDestructive: 'oklch(0.55 0.2 27)',
  colorWarning: 'oklch(0.55 0.12 70)',
  shadowCard: '0 1px 2px oklch(0.2 0.01 260 / 0.05), 0 1px 3px oklch(0.2 0.01 260 / 0.06)',
  shadowPop: '0 10px 30px -8px oklch(0.2 0.02 260 / 0.25), 0 2px 6px oklch(0.2 0.02 260 / 0.08)',
};

/** Built-in dark palette. The paper preview stays white, like real paper. */
export const darkTheme: ThemeValues = {
  ...shared,
  colorBackground: 'oklch(0.16 0.005 260)',
  colorForeground: 'oklch(0.94 0.004 260)',
  colorCard: 'oklch(0.2 0.006 260)',
  colorCardForeground: 'oklch(0.94 0.004 260)',
  colorPopover: 'oklch(0.22 0.007 260)',
  colorPopoverForeground: 'oklch(0.94 0.004 260)',
  colorMuted: 'oklch(0.24 0.007 260)',
  colorMutedForeground: 'oklch(0.7 0.012 260)',
  colorAccent: 'oklch(0.27 0.009 260)',
  colorAccentForeground: 'oklch(0.94 0.004 260)',
  colorPrimary: 'oklch(0.7 0.15 258)',
  colorPrimaryForeground: 'oklch(0.16 0.01 260)',
  colorBorder: 'oklch(0.29 0.008 260)',
  colorInput: 'oklch(0.36 0.01 260)',
  colorRing: 'oklch(0.72 0.14 258)',
  colorDestructive: 'oklch(0.7 0.18 25)',
  colorWarning: 'oklch(0.8 0.13 80)',
  shadowCard: '0 1px 2px oklch(0 0 0 / 0.4)',
  shadowPop: '0 12px 32px -8px oklch(0 0 0 / 0.6), 0 2px 6px oklch(0 0 0 / 0.3)',
};

const tokenNames = Object.keys(tokenSpecs) as ThemeToken[];
const densityNames = Object.keys(densityPresets.comfortable) as DensityToken[];

/** Converts theme values to inline CSS custom properties. Unknown keys are ignored. */
export function themeToCssVars(theme: LayoutDesignerTheme): Record<string, string> {
  const vars: Record<string, string> = {};
  for (const name of tokenNames) {
    const value = theme[name];
    if (value !== undefined) vars[tokenSpecs[name].cssVar] = value;
  }
  return vars;
}

function declarations(values: ThemeValues, withShadcn: boolean, only?: readonly ThemeToken[]) {
  return (only ?? tokenNames)
    .map((name) => {
      const spec: TokenSpec = tokenSpecs[name];
      const value = values[name];
      const resolved = withShadcn && spec.shadcn ? `var(${spec.shadcn}, ${value})` : value;
      return `  ${spec.cssVar}: ${resolved};`;
    })
    .join('\n');
}

/**
 * The stylesheet that defines token defaults. Rendered into `src/tokens.css`.
 * Built-in palettes for explicit `colorScheme` values are applied the same way.
 */
export function renderTokenCss(): string {
  const colorTokens = tokenNames.filter(
    (name) => name.startsWith('color') || name.startsWith('shadow'),
  );
  return [
    '/* Generated from src/theme/tokens.ts by `pnpm tokens`. Do not edit by hand. */',
    '',
    '/* Inherit: read shadcn/ui variables from the host when present. */',
    `.rld-root {\n${declarations(lightTheme, true)}\n}`,
    '',
    '/* Explicit light scheme: built-in palette, ignores host variables. */',
    `.rld-root[data-rld-scheme='light'] {\n${declarations(lightTheme, false, colorTokens)}\n}`,
    '',
    '/* Dark: explicit, or inherited from a .dark ancestor (host variables still win). */',
    `:where(.dark, [data-theme='dark']) .rld-root:not([data-rld-scheme]) {\n${declarations(darkTheme, true, colorTokens)}\n}`,
    `.rld-root[data-rld-scheme='dark'] {\n${declarations(darkTheme, false, colorTokens)}\n}`,
    '',
    '@media (prefers-color-scheme: dark) {',
    `  .rld-root[data-rld-scheme='system'] {\n${declarations(darkTheme, false, colorTokens).replace(/^/gm, '  ')}\n  }`,
    '}',
    '',
    `.rld-root[data-rld-density='compact'] {\n${densityNames
      .map((name) => `  ${tokenSpecs[name].cssVar}: ${densityPresets.compact[name]};`)
      .join('\n')}\n}`,
    '',
  ].join('\n');
}
