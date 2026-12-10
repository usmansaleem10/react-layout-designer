import { resolve } from 'node:path';
import { expect, test } from '@playwright/test';
import { openDemo } from './helpers';

/*
 * Regenerates the README screenshots in docs/screenshots. Tagged so CI skips it:
 * run with `pnpm screenshots`.
 */
const outDir = resolve(import.meta.dirname, '../../../docs/screenshots');

test.use({ viewport: { width: 1440, height: 940 }, deviceScaleFactor: 2 });

const shots = [
  { name: 'light-paper', scheme: 'light', query: '' },
  { name: 'light-screen', scheme: 'light', query: '?target=ui' },
  { name: 'dark-paper', scheme: 'dark', query: '?brand=teal' },
  { name: 'dark-screen', scheme: 'dark', query: '?target=ui&brand=teal' },
  { name: 'rtl-compact-plum', scheme: 'light', query: '?dir=rtl&density=compact&brand=plum' },
  { name: 'lab-report', scheme: 'light', query: '?preset=lab-report' },
] as const;

for (const shot of shots) {
  test(`screenshot ${shot.name} @screenshots`, async ({ page }) => {
    await page.addInitScript((value) => {
      localStorage.setItem('rld-demo-theme', value);
    }, shot.scheme);
    await openDemo(page, shot.query);
    await page.mouse.move(0, 0);
    await page.screenshot({ path: `${outDir}/${shot.name}.png` });
  });
}

test('screenshot details and menu @screenshots', async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem('rld-demo-theme', 'light');
  });
  await openDemo(page);
  await page.getByRole('button', { name: 'Edit Note for the pharmacy' }).click();
  await page.getByRole('button', { name: 'More actions for Advice' }).click();
  await expect(page.getByRole('menu')).toBeVisible();
  await page.screenshot({ path: `${outDir}/details-and-menu.png` });
});

test('screenshot keyboard drag in progress @screenshots', async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem('rld-demo-theme', 'light');
  });
  await openDemo(page);
  const handle = page.getByRole('button', { name: 'Drag to reorder Advice' });
  const box = await handle.boundingBox();
  if (!box) throw new Error('Handle is not visible');
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width / 2, box.y - 150, { steps: 20 });
  await page.waitForTimeout(250);
  await page.screenshot({ path: `${outDir}/dragging.png` });
  await page.mouse.up();
});
