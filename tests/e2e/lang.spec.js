import { test, expect, isDesktop, openPage } from './fixtures.js';

const navTexts = (page, info) => (isDesktop(info) ? page.locator('#section-nav a.nav-link') : page.locator('#tab-bar a[data-tab]'));

test('bahasa bawaan Inggris; pemilih bahasa berupa dua pilihan ID | EN', async ({ page }, info) => {
  await openPage(page);
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  const group = page.locator('#lang-toggle');
  await expect(group).toHaveAttribute('role', 'radiogroup');
  await expect(group).toHaveAccessibleName('Language');
  await expect(group.locator('[role="radio"]')).toHaveText(['ID', 'EN']);
  await expect(group.locator('[data-value="en"]')).toHaveAttribute('aria-checked', 'true');
  await expect(navTexts(page, info).nth(1)).toHaveText('About');
});

test('memilih ID mengganti teks halaman dan navigasi, dan tersimpan setelah dimuat ulang', async ({ page }, info) => {
  await openPage(page);
  await page.locator('#lang-toggle [data-value="id"]').click();
  await expect(page.locator('html')).toHaveAttribute('lang', 'id');
  await expect(navTexts(page, info).nth(1)).toHaveText('Tentang');
  await expect(page.locator('#lang-toggle [data-value="id"]')).toHaveAttribute('aria-checked', 'true');
  await expect(page.locator('#mode-toggle')).toHaveAccessibleName('Mode');
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('lang', 'id');
  await expect(navTexts(page, info).nth(1)).toHaveText('Tentang');
});

test('bahasa bertahan saat mode berganti', async ({ page }, info) => {
  await openPage(page);
  await page.locator('#lang-toggle [data-value="id"]').click();
  await page.locator('#mode-toggle [data-value="editor"]').click();
  await expect(page.locator('html')).toHaveAttribute('data-mode', 'editor');
  await expect(page.locator('html')).toHaveAttribute('lang', 'id');
  await expect(navTexts(page, info).last()).toHaveText('Kontak');
});

test('penyimpanan browser diblokir: bahasa tetap bisa diganti tanpa error', async ({ page, consoleErrors }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, 'localStorage', { get() { throw new Error('diblokir'); } });
  });
  await openPage(page);
  await page.locator('#lang-toggle [data-value="id"]').click();
  await expect(page.locator('html')).toHaveAttribute('lang', 'id');
  expect(consoleErrors).toEqual([]);
});
