import { expect, test } from '@playwright/test';
import { openDemo } from './helpers';

test('marks the selected alignment, and moves the mark when it changes', async ({ page }) => {
  await openDemo(page);
  const group = page.getByRole('radiogroup', { name: 'Alignment for Advice' });
  const left = group.getByRole('radio', { name: 'Align left' });
  const right = group.getByRole('radio', { name: 'Align right' });
  const transparent = 'rgba(0, 0, 0, 0)';

  await expect(left).toBeChecked();
  await expect(left).not.toHaveCSS('background-color', transparent);
  await expect(right).toHaveCSS('background-color', transparent);

  await right.click();
  await expect(right).toBeChecked();
  await expect(right).not.toHaveCSS('background-color', transparent);
  await expect(left).toHaveCSS('background-color', transparent);
});
