import { test, expect } from '@playwright/test';

const viewports = [
  { name: 'mobile-375', width: 375, height: 812 },
  { name: 'mobile-430', width: 430, height: 932 },
  { name: 'tablet-768', width: 768, height: 1024 },
  { name: 'desktop-1440', width: 1440, height: 900 },
  { name: 'wide-1920', width: 1920, height: 1080 }
];

async function prepareFullPageScreenshot(page) {
  await page.evaluate(async () => {
    document.querySelectorAll('.reveal').forEach(el => el.classList.add('visible'));
    [...document.images].forEach(img => { img.loading = 'eager'; });
    await Promise.allSettled([...document.images].map(img => img.decode()));
    window.scrollTo({ top: 0, behavior: 'instant' });
  });
  await expect(page.locator('.reveal:not(.visible)')).toHaveCount(0);
  await page.waitForTimeout(250);
}

test('catalogue homepage renders the brand opening and all 12 selections without prices', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  await expect(page).toHaveTitle(/Dominion Tasty/i);
  await expect(page.getByRole('heading', { level: 1 })).toContainText("THERE'S A");
  await expect(page.locator('#product-grid .product-card')).toHaveCount(12);
  await expect(page.locator('.product-price')).toHaveCount(0);
  await expect(page.locator('#basket')).toHaveCount(0);
  await expect(page.getByRole('link', { name: 'Catalogue', exact: true })).toHaveAttribute('href', '#food');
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

test('category filters and search narrow the food catalogue', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Meals', exact: true }).click();
  await expect(page.locator('#product-grid .product-card')).toHaveCount(5);
  await page.getByRole('button', { name: 'Bakery', exact: true }).click();
  await expect(page.locator('#product-grid .product-card')).toHaveCount(2);
  await page.locator('#menu-search').fill('seeded');
  await expect(page.locator('#product-grid .product-card')).toHaveCount(1);
  await expect(page.locator('#product-grid')).toContainText('Seeded bread rolls');
  await page.locator('#menu-search').fill('');
  await page.getByRole('button', { name: 'Catering', exact: true }).click();
  await expect(page.locator('#product-grid .product-card')).toHaveCount(2);
});

test('product detail shows the supplied full-resolution photograph and contextual enquiry', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'View Jollof rice & chicken' }).click();
  const dialog = page.getByRole('dialog');
  await expect(dialog).toBeVisible();
  await expect(dialog.getByRole('heading', { name: 'Jollof rice & chicken' })).toBeVisible();
  await expect(dialog.locator('img')).toHaveAttribute('src', 'assets/IMG_0764.png');
  await expect(dialog.getByRole('link', { name: /enquire about this/i })).toHaveAttribute('href', /wa\.me\/2349037815325/);
  await expect(dialog).not.toContainText(/₦|\$|price/i);
  await dialog.getByRole('button', { name: 'Close product details' }).click();
  await expect(dialog).not.toBeVisible();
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

test('all catalogue and gallery photographs load from repository assets', async ({ page }) => {
  await page.goto('/');
  while (await page.locator('#gallery-more').isVisible()) {
    await page.locator('#gallery-more').click();
  }
  await expect(page.locator('#gallery .gallery-open')).toHaveCount(43);
  await page.evaluate(async () => {
    const images = [...document.images];
    images.forEach(img => { img.loading = 'eager'; });
    await Promise.allSettled(images.map(img => img.decode()));
  });
  const broken = await page.locator('img[src]').evaluateAll(images =>
    images.filter(img => !img.classList.contains('flower-photo-stock') && (!img.complete || img.naturalWidth === 0)).map(img => img.getAttribute('src'))
  );
  expect(broken).toEqual([]);
  await expect(page.locator('#product-grid .product-card')).toHaveCount(12);
});

test('service rows are real links to useful menu destinations', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('.service-row')).toHaveCount(4);
  await expect(page.getByRole('link', { name: /Everyday food menu and rice bowls/i })).toHaveAttribute('href', 'menu.html#rice');
  await expect(page.getByRole('link', { name: /Celebration and wedding catering/i })).toHaveAttribute('href', 'menu.html#catering');
  await expect(page.getByRole('link', { name: /Corporate and group catering/i })).toHaveAttribute('href', 'menu.html#catering');
  await expect(page.getByRole('link', { name: /Bakery, snacks and savoury bites/i })).toHaveAttribute('href', 'menu.html#snacks');
});

test('gallery categories filter photos and progressively reveal the full collection', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#gallery .gallery-open')).toHaveCount(12);
  await page.getByRole('button', { name: 'Bakery & snacks' }).click();
  await expect(page.locator('#gallery .gallery-open')).toHaveCount(12);
  await expect(page.locator('#gallery-count')).toContainText('bakery and snack photographs');
  await expect(page.locator('#gallery-grid figure').first()).toHaveAttribute('data-gallery-category', 'bakery');
  while (await page.locator('#gallery-more').isVisible()) await page.locator('#gallery-more').click();
  await expect(page.locator('#gallery .gallery-open')).toHaveCount(24);
  await page.getByRole('button', { name: 'All photos' }).click();
  await expect(page.locator('#gallery .gallery-open')).toHaveCount(12);
  while (await page.locator('#gallery-more').isVisible()) await page.locator('#gallery-more').click();
  await expect(page.locator('#gallery .gallery-open')).toHaveCount(43);
});

test('gallery photo viewer opens and closes with Escape', async ({ page }) => {
  await page.goto('/');
  const trigger = page.getByRole('button', { name: 'View photo: The catering team' });
  await expect(trigger).toHaveAttribute('data-full', 'assets/IMG_0981.png');
  await trigger.click();
  const viewer = page.getByRole('dialog', { name: 'Photo viewer' });
  await expect(viewer).toBeVisible();
  await expect(viewer.locator('img')).toHaveAttribute('src', 'assets/IMG_0981.png');
  await page.keyboard.press('Escape');
  await expect(viewer).not.toBeVisible();
  await expect(trigger).toBeFocused();
});

test('mobile navigation opens and closes after choosing a section', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto('/');
  const toggle = page.locator('.menu-toggle');
  await toggle.click();
  await expect(toggle).toHaveAttribute('aria-expanded', 'true');
  await page.locator('#primary-nav').getByRole('link', { name: 'Catalogue' }).click();
  await expect(page).toHaveURL(/#food$/);
  await expect(page.getByRole('button', { name: 'Open navigation' })).toHaveAttribute('aria-expanded', 'false');
  await page.getByRole('button', { name: 'Open navigation' }).click();
  await page.keyboard.press('Escape');
  await expect(page.locator('#primary-nav')).not.toHaveClass(/open/);
  await expect(page.getByRole('button', { name: 'Open navigation' })).toBeFocused();
});

test('food photography replaces the decorative flower feature', async ({ page }) => {
  await page.goto('/');
  const feature = page.locator('.flower-photo-wrap');
  await expect(feature).toBeVisible();
  const fallback = feature.locator('.flower-photo-fallback');
  const stock = feature.locator('.flower-photo-stock');
  await expect(fallback).toHaveAttribute('src', 'assets/previews/IMG_0764.png');
  await expect(fallback).toHaveAttribute('alt', /Dominion Tasty meal/i);
  await expect(stock).toHaveAttribute('data-stock-src', /pexels\.com\/photo\/jollof-rice-and-chicken-meal-in-abuja-cafe-setting-37538487/);
  await expect.poll(() => fallback.evaluate(img => img.naturalWidth)).toBeGreaterThan(0);
});

test('reduced motion and key controls remain accessible', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await expect(page.locator('.section-heading').first()).toHaveClass(/visible/);
  await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', /Dominion Tasty/);
  await expect(page.getByRole('button', { name: 'Everything' })).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('#gallery-dialog')).toHaveAttribute('aria-label', 'Photo viewer');
  await expect(page.locator('#product-dialog')).toHaveAttribute('aria-labelledby', 'product-dialog-title');
  expect(await page.locator('img:not([alt])').count()).toBe(0);
});


test('natural reveals apply to initial and dynamically filtered content', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  const firstCard = page.locator('#product-grid .product-card').first();
  await expect(firstCard).toHaveClass(/reveal/);
  await firstCard.scrollIntoViewIfNeeded();
  await expect(firstCard).toHaveClass(/visible/);

  await page.getByRole('button', { name: 'Bakery', exact: true }).click();
  const filteredCard = page.locator('#product-grid .product-card').first();
  await expect(filteredCard).toHaveClass(/reveal/);
  await filteredCard.scrollIntoViewIfNeeded();
  await expect(filteredCard).toHaveClass(/visible/);

  const galleryFigure = page.locator('#gallery-grid figure').first();
  await expect(galleryFigure).toHaveClass(/reveal/);
  await galleryFigure.scrollIntoViewIfNeeded();
  await expect(galleryFigure).toHaveClass(/visible/);
});

test('dialog and mobile navigation use short transitions', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto('/');
  await page.getByRole('button', { name: 'View Jollof rice & chicken' }).click();
  const dialog = page.locator('#product-dialog');
  await expect(dialog).toBeVisible();
  expect(await dialog.evaluate(el => getComputedStyle(el).animationName)).toContain('dialog-arrive');
  await dialog.getByRole('button', { name: 'Close product details' }).click();

  const toggle = page.getByRole('button', { name: 'Open navigation' });
  await toggle.click();
  const nav = page.locator('#primary-nav');
  await expect(nav).toHaveClass(/open/);
  expect(await nav.evaluate(el => getComputedStyle(el).transitionDuration)).toContain('0.36s');
});

test('reduced motion removes decorative movement', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  const reveal = page.locator('.section-heading').first();
  await expect(reveal).toHaveClass(/visible/);
  expect(await reveal.evaluate(el => getComputedStyle(el).transitionDuration)).toBe('0s');
  expect(await page.locator('.hero-copy h1').evaluate(el => getComputedStyle(el).animationName)).toBe('none');
});

test('food-led motion is present, intentional and removed for reduced-motion visitors', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  const heroImage = page.locator('.hero-image-wrap img');
  await expect(heroImage).toBeVisible();
  expect(await heroImage.evaluate(el => getComputedStyle(el).animationName)).toBe('food-arrive');
  expect(await page.locator('.image-stamp').evaluate(el => getComputedStyle(el).animationName)).toBe('stamp-arrive');

  const foodFeature = page.locator('.flower-photo-wrap');
  await foodFeature.scrollIntoViewIfNeeded();
  await expect(foodFeature).toHaveClass(/visible/);
  expect(await foodFeature.locator('.flower-photo-fallback').evaluate(el => getComputedStyle(el).animationName)).toBe('food-arrive');

  const cardImage = page.locator('.product-card .product-image').first();
  await cardImage.hover();
  expect(await cardImage.evaluate(el => getComputedStyle(el).transitionDuration)).toContain('0.36s');

  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.reload();
  expect(await page.locator('.hero-image-wrap img').evaluate(el => getComputedStyle(el).animationName)).toBe('none');
  expect(await page.locator('.image-stamp').evaluate(el => getComputedStyle(el).animationName)).toBe('none');
  expect(await page.locator('.cta-flower').evaluate(el => getComputedStyle(el).animationName)).toBe('none');
});
