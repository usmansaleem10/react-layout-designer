import { expect, test } from '@playwright/test';
import { initialOrder, onPaper, openDemo, previewOrder, rowOrder } from './helpers';

test.beforeEach(async ({ page }) => {
  await openDemo(page);
});

test('drags a section with the mouse and updates the list and the A4 preview', async ({ page }) => {
  const handle = page.getByRole('button', { name: 'Drag to reorder Advice' });
  const target = page.getByRole('button', { name: 'Drag to reorder Vitals' });
  const from = await handle.boundingBox();
  const to = await target.boundingBox();
  if (!from || !to) throw new Error('Handles are not visible');

  await page.mouse.move(from.x + from.width / 2, from.y + from.height / 2);
  await page.mouse.down();
  await page.mouse.move(from.x + from.width / 2, from.y + from.height / 2 - 10, { steps: 4 });
  await page.mouse.move(to.x + to.width / 2, to.y + to.height / 2 - 4, { steps: 24 });

  const expected = [
    'letterhead',
    'patient',
    'allergies',
    'advice',
    'vitals',
    'growth',
    'diagnosis',
    'medicines',
    'follow_up',
    'prescriber',
    'pharmacy_note',
  ];
  // The preview follows the projected order while the section is still in the air.
  await expect.poll(() => previewOrder(page)).toEqual(onPaper(expected));

  await page.mouse.up();

  await expect.poll(() => rowOrder(page)).toEqual(expected);
  await expect.poll(() => previewOrder(page)).toEqual(onPaper(expected));
  await expect(page.getByText('Unsaved changes')).toBeVisible();

  // Ordering is per target: the on-screen layout is untouched.
  await page.getByRole('radio', { name: 'On screen' }).click();
  await expect.poll(() => rowOrder(page)).not.toEqual(expected);
});

test('reorders with the keyboard using the drag handle', async ({ page }) => {
  const handle = page.getByRole('button', { name: 'Drag to reorder Follow-up' });
  await handle.focus();
  await page.keyboard.press('Space');
  await expect(handle).toHaveAttribute('aria-pressed', 'true');
  await page.keyboard.press('ArrowUp');
  await page.keyboard.press('ArrowUp');
  await page.keyboard.press('Space');

  const expected = [
    'letterhead',
    'patient',
    'allergies',
    'vitals',
    'growth',
    'diagnosis',
    'follow_up',
    'medicines',
    'advice',
    'prescriber',
    'pharmacy_note',
  ];
  await expect.poll(() => rowOrder(page)).toEqual(expected);
  await expect.poll(() => previewOrder(page)).toEqual(onPaper(expected));
  await expect(page.getByText('Follow-up dropped in position 7 of 11.')).toBeAttached();
  await expect(handle).toBeFocused();
});

test('cancels a keyboard drag with Escape', async ({ page }) => {
  await page.getByRole('button', { name: 'Drag to reorder Advice' }).focus();
  await page.keyboard.press('Space');
  await page.keyboard.press('ArrowUp');
  await expect.poll(() => previewOrder(page)).not.toEqual(onPaper(initialOrder));
  await page.keyboard.press('Escape');
  await expect.poll(() => rowOrder(page)).toEqual(initialOrder);
  await expect.poll(() => previewOrder(page)).toEqual(onPaper(initialOrder));
  await expect(
    page.getByText('Reordering cancelled. Advice returned to its place.'),
  ).toBeAttached();
});

test('moves a focused row with Alt+Arrow and undoes with the keyboard', async ({ page }) => {
  await page.getByRole('switch', { name: 'Show Diagnosis' }).focus();
  await page.keyboard.press('Alt+ArrowUp');
  await page.keyboard.press('Alt+ArrowUp');
  await expect.poll(async () => (await rowOrder(page)).indexOf('diagnosis')).toBe(3);
  await expect(page.getByRole('switch', { name: 'Show Diagnosis' })).toBeFocused();

  await page.keyboard.press('ControlOrMeta+z');
  await expect.poll(async () => (await rowOrder(page)).indexOf('diagnosis')).toBe(4);
  await page.keyboard.press('ControlOrMeta+Shift+z');
  await expect.poll(async () => (await rowOrder(page)).indexOf('diagnosis')).toBe(3);
});

test('keeps locked sections visible and explains why', async ({ page }) => {
  const toggle = page.getByRole('switch', { name: 'Show Medicines' });
  await expect(toggle).toBeDisabled();
  await expect(toggle).toHaveAccessibleDescription(/A prescription must list its medicines/);
  await page.getByRole('img', { name: /Always shown: A prescription must list/ }).hover();
  await expect(page.getByRole('tooltip')).toContainText('A prescription must list its medicines.');
});
