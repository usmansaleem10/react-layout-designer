import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { LayoutDesigner } from '../components/LayoutDesigner.js';
import { definitions, makeLayout } from '../test/fixtures.js';
import { mergeThemeOptions } from './context.js';
import { LayoutDesignerThemeProvider } from './ThemeProvider.js';
import { darkTheme, lightTheme, renderTokenCss, themeToCssVars, tokenSpecs } from './tokens.js';

describe('theme tokens', () => {
  it('keeps src/tokens.css in sync with tokens.ts (run `pnpm tokens` to regenerate)', () => {
    const css = readFileSync(resolve(import.meta.dirname, '../tokens.css'), 'utf8');
    expect(css).toBe(renderTokenCss());
  });

  it('defines every token in both presets with an --rld- prefix', () => {
    for (const [name, spec] of Object.entries(tokenSpecs)) {
      expect(spec.cssVar.startsWith('--rld-')).toBe(true);
      expect(lightTheme[name as keyof typeof lightTheme]).toBeTruthy();
      expect(darkTheme[name as keyof typeof darkTheme]).toBeTruthy();
    }
  });

  it('falls back to shadcn variables in the inherit scheme', () => {
    const css = renderTokenCss();
    expect(css).toContain(`--rld-color-primary: var(--primary, ${lightTheme.colorPrimary});`);
    expect(css).toContain(`--rld-radius: var(--radius, ${lightTheme.radius});`);
  });

  it('converts a partial theme to CSS variables', () => {
    expect(themeToCssVars({ colorPrimary: 'teal', rowHeight: '48px' })).toEqual({
      '--rld-color-primary': 'teal',
      '--rld-row-height': '48px',
    });
    expect(themeToCssVars({})).toEqual({});
  });

  it('merges provider options with props', () => {
    expect(
      mergeThemeOptions(
        { theme: { colorPrimary: 'a', radius: '1px' }, colorScheme: 'dark', density: 'compact' },
        { theme: { colorPrimary: 'b' }, colorScheme: undefined, density: 'comfortable' },
      ),
    ).toEqual({
      theme: { colorPrimary: 'b', radius: '1px' },
      colorScheme: 'dark',
      density: 'comfortable',
    });
    expect(mergeThemeOptions({}, {}).theme).toBeUndefined();
  });

  it('applies provider options to designers below it', () => {
    render(
      <LayoutDesignerThemeProvider
        theme={{ colorPrimary: 'teal' }}
        colorScheme="system"
        density="compact"
      >
        <LayoutDesigner
          definitions={definitions}
          value={makeLayout()}
          onChange={() => undefined}
          theme={{ radius: '0' }}
        />
      </LayoutDesignerThemeProvider>,
    );
    const root = screen.getByRole('region', { name: 'Layout designer' });
    expect(root.style.getPropertyValue('--rld-color-primary')).toBe('teal');
    expect(root.style.getPropertyValue('--rld-radius')).toBe('0');
    expect(root).toHaveAttribute('data-rld-scheme', 'system');
    expect(root).toHaveAttribute('data-rld-density', 'compact');
  });
});
