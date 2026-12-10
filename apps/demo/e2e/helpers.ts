import { expect, type Page } from '@playwright/test';

export const rowOrder = (page: Page) =>
  page
    .locator('.rld-root ol > li [data-section-key]')
    .evaluateAll((rows) => rows.map((row) => row.getAttribute('data-section-key')));

export const previewOrder = (page: Page) =>
  page
    .locator('[data-preview-key]')
    .evaluateAll((sections) => sections.map((section) => section.getAttribute('data-preview-key')));

export const initialOrder = [
  'letterhead',
  'patient',
  'allergies',
  'vitals',
  'growth',
  'diagnosis',
  'medicines',
  'advice',
  'follow_up',
  'prescriber',
  'pharmacy_note',
];

/** Growth is hidden on paper, so the A4 preview never shows it. */
export const onPaper = (order: string[]) => order.filter((key) => key !== 'growth');

export async function openDemo(page: Page, query = '') {
  await page.goto(`/${query}`);
  // Language-neutral, so it also works with the Urdu labels.
  await expect(page.locator('.rld-root ol').first()).toBeVisible();
}
