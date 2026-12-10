import AxeBuilder from '@axe-core/playwright';
import { test, expect, isDesktop, openPage, scrollToSection } from './fixtures.js';

// Isi yang belum masuk layar masih transparan (animasi masuk) dan axe melewati teks
// yang tidak terlihat. Supaya SEMUA teks ikut diperiksa, animasi masuk dipaksa selesai.
// Tidak ada pengecualian: semua teks, termasuk nama di judul hero, harus lolos AA.
const SHOW_ALL = '[data-reveal], .word > span, .work-slot { opacity: 1 !important; transform: none !important; }';

const audit = async (page) => {
  await page.addStyleTag({ content: SHOW_ALL });
  await page.evaluate(() => document.fonts.ready);
  const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
  return results.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).slice(0, 4).join(' | ')}`);
};

test('axe WCAG A + AA tanpa pelanggaran: Telko (Inggris dan Indonesia)', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await openPage(page);
  await expect(page.locator('#kontak')).toBeAttached();
  await page.waitForTimeout(400);
  expect(await audit(page)).toEqual([]);
  await page.locator('#lang-toggle [data-value="id"]').click();
  await expect(page.locator('html')).toHaveAttribute('lang', 'id');
  expect(await audit(page)).toEqual([]);
});

test('axe: tiap segmen skill dan proyek tanpa pelanggaran', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await openPage(page);
  for (const section of ['skill', 'proyek']) {
    await scrollToSection(page, section);
    const tabs = page.locator(`#${section} [role="tab"]`);
    for (let i = 1; i < await tabs.count(); i += 1) {
      await tabs.nth(i).click();
      expect(await audit(page), `${section} segmen ${i + 1}`).toEqual([]);
    }
  }
});

test('axe: sheet pengalaman dan sheet proyek tanpa pelanggaran', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await openPage(page);
  await scrollToSection(page, 'riwayat');
  await page.locator('#riwayat button.glist__row').first().click();
  await expect(page.locator('[role="dialog"]')).toBeVisible();
  await page.waitForTimeout(400);
  expect(await audit(page)).toEqual([]);
  await page.locator('[role="dialog"]').getByRole('button', { name: 'See the project' }).click();
  await expect(page.locator('[role="dialog"]')).toHaveCount(1);
  await page.waitForTimeout(400);
  expect(await audit(page)).toEqual([]);
});

test('axe WCAG A + AA tanpa pelanggaran: halaman CV', async ({ page }) => {
  await page.goto('/cv');
  await expect(page.locator('.cv h1')).toBeVisible();
  expect(await audit(page)).toEqual([]);
});

const outline = (locator) => locator.evaluate((el) => {
  const style = getComputedStyle(el);
  return { style: style.outlineStyle, width: parseFloat(style.outlineWidth) };
});

test('fokus keyboard terlihat pada pemilih mode, navigasi, segmen, baris, dan kartu', async ({ page }, info) => {
  await openPage(page);
  await page.keyboard.press('Tab'); // masuk ke modus keyboard
  const targets = [
    page.locator('#mode-toggle [role="radio"][aria-checked="true"]'),
    page.locator('#lang-toggle [role="radio"][aria-checked="true"]'),
    isDesktop(info) ? page.locator('a.nav-link').nth(1) : page.locator('#tab-bar a').nth(1),
    page.locator('#beranda [data-cta="primary"]'),
    page.locator('#skill [role="tab"]').first(),
    page.locator('#riwayat button.glist__row').first(),
    page.locator('#proyek button.project').first(),
    page.locator('#kontak a.glist__row').first(),
  ];
  for (const target of targets) {
    await target.focus();
    const ring = await outline(target);
    expect(ring.style).not.toBe('none');
    expect(ring.width).toBeGreaterThanOrEqual(2);
  }
});

test('struktur judul: satu h1, tiap bagian ber-h2, kartu ber-h3; landmark navigasi bernama', async ({ page }, info) => {
  await openPage(page);
  await expect(page.locator('h1')).toHaveCount(1);
  for (const id of ['tentang', 'skill', 'riwayat', 'proyek', 'kontak']) {
    await expect(page.locator(`#${id} h2`)).toHaveCount(1);
    await expect(page.locator(`#${id}`)).toHaveAttribute('aria-labelledby', `${id}-title`);
  }
  // Tidak ada tingkat judul yang terlompati (h2 → h4).
  const levels = await page.locator('main :is(h1, h2, h3, h4, h5, h6)').evaluateAll((els) => els.map((el) => Number(el.tagName[1])));
  for (let i = 1; i < levels.length; i += 1) expect(levels[i] - levels[i - 1]).toBeLessThanOrEqual(1);
  const nav = isDesktop(info) ? page.locator('#section-nav') : page.locator('#tab-bar');
  await expect(nav).toHaveAttribute('aria-label', /.+/);
});
