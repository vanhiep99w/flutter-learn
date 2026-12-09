import { expect, test } from '@playwright/test';

const firstLesson = '/docs/nen-tang/flutter-va-dart/';
const setupLesson = '/docs/nen-tang/cai-dat-va-chay-ung-dung/';
const setupTitle = 'Cài Flutter SDK và chạy ứng dụng đầu tiên';

test('root redirects to the first lesson and the roadmap links to all groups', async ({ page }) => {
  await page.goto('/');
  await expect(page).toHaveURL(new RegExp(`${firstLesson}$`));
  await expect(page.getByRole('heading', { name: 'Flutter SDK và Dart là gì?' })).toBeVisible();
  const lesson = page.locator('#nd-page .prose');
  await expect(lesson.locator('h2[id="mục-lục"]')).toBeVisible();
  await expect(lesson.getByText(/Đây là trang khung/)).toHaveCount(0);

  await page.goto('/docs/');
  const article = page.locator('#nd-page .prose');
  await article.getByRole('listitem').getByRole('link', { name: 'Lộ trình học', exact: true }).click();
  await expect.poll(() => decodeURIComponent(new URL(page.url()).hash)).toBe('#lộ-trình-học');
  expect(await page.evaluate(() => document.getElementById(decodeURIComponent(location.hash.slice(1)))?.textContent))
    .toContain('Lộ trình học');
  const groups = article.locator('a[href^="/docs/"]');
  await expect(groups).toHaveCount(9); // Eight groups and the first lesson link.
  await expect(page.getByRole('button', { name: 'Bắt đầu', exact: true })).toHaveCount(0);
  await article.getByRole('link', { name: 'Ngôn ngữ Dart', exact: true }).click();
  const dartLessons = article.locator('h3[id="các-bài-trong-nhóm"] + ol');
  await dartLessons.getByRole('link', { name: 'Kiểu dữ liệu và null safety', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Kiểu dữ liệu và null safety' })).toBeVisible();
});

test('foundations links to the merged setup guide and project structure', async ({ page }) => {
  await page.goto('/docs/nen-tang/');
  const article = page.locator('#nd-page .prose');
  const foundationLessons = article.locator('h3[id="các-bài-trong-nhóm"] + ol');
  await expect(foundationLessons.getByRole('link', { name: 'Cấu trúc dự án và pubspec.yaml', exact: true }))
    .toHaveAttribute('href', '/docs/nen-tang/cau-truc-du-an/');
  await foundationLessons.getByRole('link', { name: setupTitle, exact: true }).click();
  await expect(page).toHaveURL(new RegExp(`${setupLesson}$`));
  await article.getByRole('listitem').getByRole('link', { name: 'Chạy ứng dụng đầu tiên', exact: true }).click();
  await expect.poll(() => decodeURIComponent(new URL(page.url()).hash)).toBe('#chạy-ứng-dụng-đầu-tiên');
  await expect(article.locator('[id="chạy-ứng-dụng-đầu-tiên"]')).toBeVisible();
});

test('Cloudflare preview redirects old getting started URLs', async ({ request }) => {
  test.skip(process.env.TEST_DEV === '1', 'Next dev does not use Cloudflare Pages redirects');
  for (const [from, to] of [
    ['/docs/bat-dau/', '/docs/nen-tang/'],
    ['/docs/bat-dau/cai-dat-sdk/', setupLesson],
    ['/docs/bat-dau/ung-dung-dau-tien/', setupLesson],
    ['/docs/bat-dau/cau-truc-du-an/', '/docs/nen-tang/cau-truc-du-an/'],
  ]) {
    const response = await request.get(from, { maxRedirects: 0 });
    expect(response.status(), from).toBe(301);
    expect(new URL(response.headers().location, response.url()).pathname).toBe(to);
  }
});

test('static search finds the merged setup guide and navigates to it', async ({ page }) => {
  await page.goto('/docs/');
  const index = page.waitForResponse((response) => response.url().endsWith('/api/search.json') && response.ok());
  await page.locator('[data-search-full]').first().click();
  const dialog = page.getByRole('dialog');
  await dialog.getByPlaceholder('Search').fill('flutter doctor');
  const searchResponse = await index;
  expect(searchResponse.headers()['content-type']).toContain('application/json');
  expect(await searchResponse.text()).not.toContain('/docs/bat-dau');
  const result = dialog.getByText(setupTitle, { exact: true }).first();
  await expect(result).toBeVisible();
  await result.click();
  await expect(page.getByRole('heading', { name: setupTitle, exact: true })).toBeVisible();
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

test('navigator and go_router screen stack visualizers work and TOC anchors match headings', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/docs/trang-thai-va-dieu-huong/navigator-va-go-router/');

  // Verify every manual TOC anchor resolves to an element in the article.
  const missingAnchors = await page.evaluate(() => {
    const tocHeading = document.getElementById('mục-lục');
    const tocList = tocHeading?.nextElementSibling;
    if (!tocList) return ['<missing toc list>'];
    const links = Array.from(tocList.querySelectorAll('a[href^="#"]'));
    return links
      .map((a) => decodeURIComponent((a.getAttribute('href') || '').slice(1)))
      .filter((id) => !document.getElementById(id));
  });
  expect(missingAnchors).toEqual([]);

  // Navigator visualizer
  const navFigure = page.locator('figure', {
    hasText: 'Mô phỏng Screen Stack của Navigator',
  });
  await expect(navFigure).toBeVisible();
  await expect(navFigure.getByText('Screen Stack (2)')).toBeVisible();

  await navFigure.getByRole('button', { name: /showDialog\(ConfirmDialog\)/ }).click();
  await expect(navFigure.getByText('Screen Stack (3)')).toBeVisible();
  await expect(navFigure.getByText('Thấy 1 phần')).toBeVisible();

  await navFigure.getByRole('button', { name: /^pop\(\)/ }).click();
  await expect(navFigure.getByText('Screen Stack (2)')).toBeVisible();
  await expect(navFigure.getByText('ConfirmDialog', { exact: true })).toBeVisible(); // shown in dispose()

  // GoRouter visualizer
  const routerFigure = page.locator('figure', {
    hasText: 'Mô phỏng go_router điều khiển Screen Stack',
  });
  await expect(routerFigure).toBeVisible();
  await expect(routerFigure.getByText('Screen Stack (2)')).toBeVisible();

  await routerFigure.getByRole('button', { name: /context\.push/ }).click();
  await expect(routerFigure.getByText('Screen Stack (3)')).toBeVisible();
  await expect(routerFigure.getByText('URL giữ nguyên')).toBeVisible();

  await routerFigure.getByRole('button', { name: 'Top-level (thử bẫy)' }).click();
  await expect(routerFigure.getByText('Screen Stack (1)')).toBeVisible();
  await routerFigure.getByRole('button', { name: /^context\.pop\(\)/ }).click();
  await expect(routerFigure.getByRole('alert')).toContainText('GoError: There is nothing to pop');

  // Mobile viewport overflow check on the updated lesson
  await page.setViewportSize({ width: 390, height: 844 });
  await expect
    .poll(() => page.evaluate(() => document.documentElement.scrollWidth))
    .toBe(390);
});
