import { createContext, useContext } from 'react';
import type { Density, LayoutDesignerTheme } from './tokens.js';

/**
 * - `inherit` (default): read shadcn/ui variables from the host, follow a `.dark` ancestor.
 * - `light` / `dark`: use the built-in palette regardless of the host.
 * - `system`: built-in palette that follows `prefers-color-scheme`.
 */
export type ColorScheme = 'inherit' | 'light' | 'dark' | 'system';

export interface LayoutDesignerThemeOptions {
  theme?: LayoutDesignerTheme | undefined;
  colorScheme?: ColorScheme | undefined;
  density?: Density | undefined;
}

export const ThemeContext = createContext<LayoutDesignerThemeOptions>({});

/** Props win over the provider; `theme` objects merge token by token. */
export function mergeThemeOptions(
  base: LayoutDesignerThemeOptions,
  override: LayoutDesignerThemeOptions,
): LayoutDesignerThemeOptions {
  return {
    theme: base.theme || override.theme ? { ...base.theme, ...override.theme } : undefined,
    colorScheme: override.colorScheme ?? base.colorScheme,
    density: override.density ?? base.density,
  };
}

/** Theme options from the nearest `LayoutDesignerThemeProvider`. */
export function useLayoutDesignerTheme(): LayoutDesignerThemeOptions {
  return useContext(ThemeContext);
}
