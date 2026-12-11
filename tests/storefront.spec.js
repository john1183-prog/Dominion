import { test, expect } from '@playwright/test';

const viewports = [
  { name: 'mobile-375', width: 375, height: 812 },
  { name: 'mobile-430', width: 430, height: 932 },
  { name: 'tablet-768', width: 768, height: 1024 },
  { name: 'desktop-1440', width: 1440, height: 900 },
  { name: 'wide-1920', width: 1920, height: 1080 }
];

async function prepareFullPageScreenshot(page) {
  // Full-page captures do not trigger viewport observers consistently in Chromium.
  // Reveal targets explicitly for deterministic visual snapshots, then verify key sections render.
  await page.evaluate(async () => {
    document.querySelectorAll('.reveal').forEach(el => el.classList.add('visible'));
    [...document.images].forEach(img => { img.loading = 'eager'; });
    await Promise.allSettled([...document.images].map(img => img.decode()));
    window.scrollTo({ top: 0, behavior: 'instant' });
  });
  await expect(page.locator('.reveal:not(.visible)')).toHaveCount(0);
  await expect(page.locator('#gallery .section-heading')).toHaveCSS('opacity', '1');
  await expect(page.locator('#contact .contact-left')).toHaveCSS('opacity', '1');
  await page.waitForTimeout(300);
}

test('core page renders and keeps the required brand opening', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  await expect(page).toHaveTitle(/Dominion Tasty/i);
  await expect(page.getByRole('heading', { level: 1 })).toContainText("THERE'S A");
  await expect(page.locator('#product-grid .product-card')).toHaveCount(6);
  await expect(page.locator('#contact')).toBeVisible();
});

for (const viewport of viewports) {
  test(`responsive baseline: ${viewport.name}`, async ({ page }) => {
    await page.setViewportSize({ width: viewport.width, height: viewport.height });
    await page.goto('/');
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await expect(page.locator('#product-grid .product-card').first()).toBeVisible();
    const dimensions = await page.evaluate(() => ({
      viewport: document.documentElement.clientWidth,
      content: document.documentElement.scrollWidth
    }));
    expect(dimensions.content, `Horizontal overflow at ${viewport.name}: ${JSON.stringify(dimensions)}`)
      .toBeLessThanOrEqual(dimensions.viewport + 1);
    await prepareFullPageScreenshot(page);
    await page.screenshot({
      path: `test-results/screenshots/${viewport.name}.png`,
      fullPage: true,
      animations: 'disabled'
    });
  });
}

test('menu category filters and search narrow the catalogue', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Meals', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Meals', exact: true })).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByRole('button', { name: 'Everything' })).toHaveAttribute('aria-pressed', 'false');
  await expect(page.locator('#product-grid .product-card')).toHaveCount(3);
  await page.getByRole('button', { name: 'Bakery', exact: true }).click();
  await expect(page.locator('#product-grid .product-card')).toHaveCount(2);
  await page.locator('#menu-search').fill('seeded');
  await expect(page.locator('#product-grid .product-card')).toHaveCount(1);
  await expect(page.locator('#product-grid')).toContainText('Fresh bread rolls');
});

test('product detail dialog supports quantity and notes before adding to basket', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'View Rice & chicken meal' }).click();
  const dialog = page.getByRole('dialog');
  await expect(dialog).toBeVisible();
  await expect(dialog.getByRole('heading', { name: 'Rice & chicken meal' })).toBeVisible();
  await expect(dialog.locator('img')).toHaveAttribute('src', 'assets/IMG_0764.png');
  await expect(dialog.getByRole('spinbutton', { name: 'Quantity' })).toHaveValue('1');
  await expect(dialog.getByLabel('Portion or preparation notes (optional)')).toBeVisible();
  await dialog.getByRole('button', { name: 'Close product details' }).click();
  await expect(dialog).not.toBeVisible();
});

test('basket accumulates quantities, edits lines and builds a WhatsApp order enquiry', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'View Rice & chicken meal' }).click();
  await page.getByRole('spinbutton', { name: 'Quantity' }).fill('2');
  await page.getByLabel('Portion or preparation notes (optional)').fill('Medium spice');
  await page.getByRole('button', { name: /add to basket/i }).click();
  await expect(page.locator('#basket-count')).toHaveText('2');
  await expect(page.locator('#basket-items')).toContainText('Rice & chicken meal');
  await expect(page.locator('#basket-items')).toContainText('Medium spice');
  await page.locator('#basket-items').getByRole('button', { name: 'Add one Rice & chicken meal' }).click();
  await expect(page.locator('#basket-count')).toHaveText('3');
  await page.locator('#basket-items').getByRole('button', { name: 'Remove Rice & chicken meal from basket' }).click();
  await expect(page.locator('#basket-count')).toHaveText('0');
  await expect(page.getByRole('button', { name: /send order enquiry via whatsapp/i })).toBeDisabled();
  await page.getByRole('button', { name: 'View Rice & chicken meal' }).click();
  await page.getByRole('spinbutton', { name: 'Quantity' }).fill('2');
  await page.getByRole('button', { name: /add to basket/i }).click();
  const popupPromise = page.waitForEvent('popup');
  await page.getByRole('button', { name: /send order enquiry via whatsapp/i }).click();
  const popup = await popupPromise;
  expect(popup.url()).toContain('api.whatsapp.com/send/?phone=2349037815325');
  expect(popup.url()).toContain('Rice+%26+chicken+meal');
  expect(popup.url()).toContain('quantity%3A+2');
});

test('mobile navigation opens and closes after choosing a section', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto('/');
  const toggle = page.locator('.menu-toggle');
  await toggle.click();
  await expect(toggle).toHaveAttribute('aria-expanded', 'true');
  await page.locator('#primary-nav').getByRole('link', { name: 'The menu' }).click();
  await expect(page).toHaveURL(/#food$/);
  await expect(page.getByRole('button', { name: 'Open navigation' })).toHaveAttribute('aria-expanded', 'false');
  await page.getByRole('button', { name: 'Open navigation' }).click();
  await expect(page.locator('#primary-nav')).toHaveClass(/open/);
  await page.keyboard.press('Escape');
  await expect(page.locator('#primary-nav')).not.toHaveClass(/open/);
  await expect(page.getByRole('button', { name: 'Open navigation' })).toBeFocused();
});

test('catering enquiry builds a WhatsApp message without submitting a payment', async ({ page }) => {
  await page.goto('/');
  await page.locator('#enquiry-form input[name="name"]').fill('Playwright Test');
  await page.locator('#enquiry-form select[name="type"]').selectOption({ label: 'Event or wedding catering' });
  await page.locator('#enquiry-form input[name="guests"]').fill('80');
  await page.locator('#enquiry-form textarea[name="message"]').fill('Test event enquiry');
  const popupPromise = page.waitForEvent('popup');
  await page.getByRole('button', { name: /send via whatsapp/i }).click();
  const popup = await popupPromise;
  await expect(popup).toHaveURL(/api\.whatsapp\.com\/send\/\?phone=2349037815325/);
  await expect(popup).toHaveURL(/Playwright%20Test|Playwright\+Test/);
});

test('all menu and gallery photos load without broken image references', async ({ page }) => {
  await page.goto('/');
  await page.evaluate(async () => { const images = [...document.images]; images.forEach(img => { img.loading = 'eager'; }); await Promise.allSettled(images.map(img => img.decode())); });
  const broken = await page.locator('img[src]').evaluateAll(images => images.filter(img => !img.complete || img.naturalWidth === 0).map(img => img.getAttribute('src')));
  expect(broken).toEqual([]);
  await expect(page.locator('#product-grid .product-card')).toHaveCount(6);
  await expect(page.locator('#gallery .gallery-open')).toHaveCount(43);
});

test('gallery photo viewer opens, describes the image and closes with Escape', async ({ page }) => {
  await page.goto('/');
  const trigger = page.getByRole('button', { name: 'View photo: The catering team' });
  await expect(trigger).toHaveAttribute('data-full', 'assets/IMG_0981.png');
  await trigger.click();
  const viewer = page.getByRole('dialog', { name: 'Photo viewer' });
  await expect(viewer).toBeVisible();
  await expect(viewer.locator('img')).toHaveAttribute('alt', 'A Dominion Tasty team member presenting a tray of roasted chicken.');
  await expect(viewer.locator('img')).toHaveAttribute('src', 'assets/IMG_0981.png');
  await expect(viewer).toContainText('THE CATERING TEAM');
  await page.keyboard.press('Escape');
  await expect(viewer).not.toBeVisible();
  await expect(trigger).toBeFocused();
});

test('scrolling reveals lower-page content for visitors', async ({ page }) => {
  await page.goto('/');
  const contact = page.locator('#contact .contact-left');
  await contact.scrollIntoViewIfNeeded();
  await expect(contact).toHaveClass(/visible/);
  await expect(contact).toHaveCSS('opacity', '1');
});

test('decorative flower stem sits behind the petals and centre', async ({ page }) => {
  await page.goto('/');
  const stemLayer = Number(await page.locator('.flower-stem').evaluate(el => getComputedStyle(el).zIndex));
  const petalLayers = await page.locator('.petal').evaluateAll(els => els.map(el => Number(getComputedStyle(el).zIndex)));
  const centreLayer = Number(await page.locator('.flower-core').evaluate(el => getComputedStyle(el).zIndex));

  expect(petalLayers.length).toBeGreaterThan(0);
  expect(stemLayer).toBeLessThan(Math.min(...petalLayers));
  expect(centreLayer).toBeGreaterThan(Math.max(...petalLayers));
});

test('reduced motion preference disables reveal animation states', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  const reveal = page.locator('.section-heading').first();
  await expect(reveal).toHaveClass(/visible/);
});


test('page metadata and key interactive controls expose accessible names and state', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', /Dominion Tasty/);
  await expect(page.locator('meta[property="og:title"]')).toHaveAttribute('content', /Dominion Tasty/);
  await expect(page.getByRole('button', { name: 'Everything' })).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('#gallery-dialog')).toHaveAttribute('aria-label', 'Photo viewer');
  await expect(page.locator('#product-dialog')).toHaveAttribute('aria-labelledby', 'product-dialog-title');
  const imagesWithoutAlt = await page.locator('img:not([alt])').count();
  expect(imagesWithoutAlt).toBe(0);
  const duplicateIds = await page.evaluate(() => {
    const ids = [...document.querySelectorAll('[id]')].map(el => el.id);
    return ids.filter((id, index) => ids.indexOf(id) !== index);
  });
  expect(duplicateIds).toEqual([]);
});
