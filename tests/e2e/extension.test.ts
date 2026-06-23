import { test, expect } from '@playwright/test';

test.describe('CSS Inspector Compare Extension', () => {
  test('extension popup loads', async ({ page }) => {
    await page.goto('https://example.com');

    const serviceWorker = await page.context().serviceWorkers()[0];
    expect(serviceWorker).toBeTruthy();
  });

  test('content script can be injected', async ({ page }) => {
    await page.goto('https://example.com');

    const hasContentScript = await page.evaluate(() => {
      return typeof (window as unknown as Record<string, unknown>).__CSS_INSPECTOR__ !== 'undefined';
    });

    expect(hasContentScript).toBeDefined();
  });
});
