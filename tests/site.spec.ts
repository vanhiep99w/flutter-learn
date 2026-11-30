import { expect, test } from '@playwright/test';

const firstLesson = '/docs/nen-tang/flutter-va-dart/';

test('root redirects to the first lesson and the roadmap links to all groups', async ({ page }) => {
  await page.goto('/');
  await expect(page).toHaveURL(new RegExp(`${firstLesson}$`));
  await expect(page.getByRole('heading', { name: 'Flutter SDK và Dart là gì?' })).toBeVisible();
  await expect(page.getByText('Đây là trang khung. Bài hướng dẫn chi tiết sẽ được bổ sung sau.')).toBeVisible();

  await page.goto('/docs/');
  const article = page.locator('#nd-page .prose');
  await article.getByRole('listitem').getByRole('link', { name: 'Lộ trình học', exact: true }).click();
  await expect.poll(() => decodeURIComponent(new URL(page.url()).hash)).toBe('#lộ-trình-học');
  expect(await page.evaluate(() => document.getElementById(decodeURIComponent(location.hash.slice(1)))?.textContent))
    .toContain('Lộ trình học');
  const groups = article.locator('a[href^="/docs/"]');
  await expect(groups).toHaveCount(10); // Nine groups and the first lesson link.
  await article.getByRole('link', { name: 'Ngôn ngữ Dart', exact: true }).click();
  await article.getByRole('link', { name: 'Kiểu dữ liệu và null safety', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Kiểu dữ liệu và null safety' })).toBeVisible();
});

test('static search finds a placeholder and navigates to it', async ({ page }) => {
  await page.goto('/docs/');
  const index = page.waitForResponse((response) => response.url().endsWith('/api/search.json') && response.ok());
  await page.locator('[data-search-full]').first().click();
  const dialog = page.getByRole('dialog');
  await dialog.getByPlaceholder('Search').fill('flutter doctor');
  expect((await index).headers()['content-type']).toContain('application/json');
  const result = dialog.getByText('Cài Flutter SDK và chạy flutter doctor', { exact: true }).first();
  await expect(result).toBeVisible();
  await result.click();
  await expect(page.getByRole('heading', { name: 'Cài Flutter SDK và chạy flutter doctor' })).toBeVisible();
});

test('wide article grows into the collapsed sidebar track', async ({ page }, testInfo) => {
  await page.setViewportSize({ width: 1920, height: 1080 });
  await page.goto('/docs/');
  const layout = page.locator('#nd-docs-layout');
  const article = page.locator('#nd-page');
  const sidebar = page.getByRole('button', { name: 'Collapse Sidebar' });
  const before = await article.boundingBox();
  expect(before).not.toBeNull();
  expect(before!.width).toBeGreaterThan(1100);
  const layoutBox = await layout.boundingBox();
  expect(layoutBox?.width).toBe(1920);
  await testInfo.attach('expanded', { body: await page.screenshot(), contentType: 'image/png' });

  await sidebar.first().click();
  await page.mouse.move(700, 300); // Avoid the collapsed sidebar's hover state.
  await expect(layout).toHaveAttribute('data-sidebar-collapsed', 'true');
  await expect.poll(async () => (await article.boundingBox())!.width).toBeGreaterThan(before!.width + 200);
  await expect.poll(async () => (await article.boundingBox())!.x).toBeLessThan(40);
  await expect(page.locator('#nd-toc')).toBeVisible();
  await testInfo.attach('collapsed', { body: await page.screenshot(), contentType: 'image/png' });
});

test('mobile layout stays within the viewport and opens its navigation drawer', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/docs/');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
  await page.getByRole('button', { name: 'Open Sidebar' }).click();
  await expect(page.locator('#nd-sidebar-mobile')).toBeVisible();
});
