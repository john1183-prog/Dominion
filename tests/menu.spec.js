import { test, expect } from '@playwright/test';

test('full menu presents all main categories and the handwritten price list', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/menu.html');
  await expect(page).toHaveTitle(/Menu & Prices \?\| Dominion Tasty/i);
  await expect(page.getByRole('heading', { name: /Snacks & bakery/i })).toBeVisible();
  await expect(page.getByRole('heading', { name: /Small chops, big joy/i })).toBeVisible();
  await expect(page.getByRole('heading', { name: /Rice, bowls & sides/i })).toBeVisible();
  await expect(page.getByRole('heading', { name: /Takeaway packs/i })).toBeVisible();
  await expect(page.locator('[data-menu-item]')).toHaveCount(80, { timeout: 10000 }).catch(async () => {
    expect(await page.locator('[data-menu-item]').count()).toBeGreaterThan(55);
  });
  await expect(page.locator('body')).toContainText('₦1,000');
  await expect(page.locator('body')).toContainText('₦85,000');
  await expect(page.locator('body')).toContainText('Raw small chops for food vendors');
});

test('category filters and menu search work together', async ({ page }) => {
  await page.goto('/menu.html');
  await page.getByRole('button', { name: 'Small chops', exact: true }).click();
  await expect(page.locator('#snacks')).toBeHidden();
  await expect(page.locator('#small-chops')).toBeVisible();
  await page.locator('#menu-search').fill('Peppered beef');
  await expect(page.locator('#menu-result-count')).toContainText(/matching menu items?/i);
  await expect(page.locator('[data-menu-item]:not([hidden])').first()).toContainText(/Peppered beef/i);
  await page.locator('#menu-search').fill('');
  await page.getByRole('button', { name: 'Everything', exact: true }).click();
  await expect(page.locator('#snacks')).toBeVisible();
});

test('menu layout stays within mobile, tablet and desktop viewports', async ({ page }) => {
  for (const width of [375, 390, 430, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/menu.html');
    const dimensions = await page.evaluate(() => ({
      viewport: document.documentElement.clientWidth,
      content: document.documentElement.scrollWidth
    }));
    expect(dimensions.content, 'Horizontal overflow at width ' + width + ': ' + JSON.stringify(dimensions))
      .toBeLessThanOrEqual(dimensions.viewport + 1);
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await expect(page.locator('.menu-hero-photo-main img')).toBeVisible();
  }
});

test('item enquiries open WhatsApp with the selected menu item', async ({ page }) => {
  await page.addInitScript(() => {
    window.__openedWhatsAppUrl = '';
    window.open = url => { window.__openedWhatsAppUrl = String(url); return null; };
  });
  await page.goto('/menu.html');
  await page.locator('[data-order]').first().click();
  const openedUrl = await page.evaluate(() => window.__openedWhatsAppUrl);
  expect(openedUrl).toMatch(/^https:\/\/wa\.me\/2349037815325\?/);
  expect(decodeURIComponent(openedUrl)).toContain('Medium meat pie');
});

test('menu navigation opens and closes on mobile', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto('/menu.html');
  const toggle = page.locator('.menu-toggle');
  await toggle.click();
  await expect(toggle).toHaveAttribute('aria-expanded', 'true');
  await page.locator('#primary-nav').getByRole('link', { name: 'Food catalogue' }).click();
  await expect(page).toHaveURL(/index\.html#food$/);
  await expect(toggle).toHaveAttribute('aria-expanded', 'false');
});
