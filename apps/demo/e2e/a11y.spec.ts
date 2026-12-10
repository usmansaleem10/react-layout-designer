import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { openDemo } from './helpers';

for (const scheme of ['light', 'dark'] as const) {
  test(`has no WCAG A/AA violations in the designer (${scheme})`, async ({ page }) => {
    await page.addInitScript((value) => {
      localStorage.setItem('rld-demo-theme', value);
    }, scheme);
    await openDemo(page);
    const results = await new AxeBuilder({ page })
      .include('.rld-root')
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
      .analyze();
    expect(results.violations.map((v) => `${v.id}: ${v.nodes.length} nodes`)).toEqual([]);
  });
}
