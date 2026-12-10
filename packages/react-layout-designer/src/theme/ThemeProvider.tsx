import { useContext, useMemo, type ReactNode } from 'react';
import { mergeThemeOptions, ThemeContext, type LayoutDesignerThemeOptions } from './context.js';

interface LayoutDesignerThemeProviderProps extends LayoutDesignerThemeOptions {
  children: ReactNode;
}

/**
 * Shares theme options with every `LayoutDesigner` below it. Providers nest, and props
 * set directly on a designer win over the provider.
 */
export function LayoutDesignerThemeProvider({
  theme,
  colorScheme,
  density,
  children,
}: LayoutDesignerThemeProviderProps) {
  const parent = useContext(ThemeContext);
  const value = useMemo(
    () => mergeThemeOptions(parent, { theme, colorScheme, density }),
    [parent, theme, colorScheme, density],
  );
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}
