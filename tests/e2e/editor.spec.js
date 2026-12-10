import { test, expect, expectReachable, openPage, scrollToSection } from './fixtures.js';
import { content } from '../../src/content/content.js';

const EDITOR = ['beranda', 'showreel', 'karya', 'studio', 'alat', 'kontak'];
const { works, games, software, workflows } = content.editor;
const pipeline = workflows[0].steps;

const open = async (page) => {
  await page.goto('/#editor');
  await expect(page.locator('html')).toHaveAttribute('data-ready', 'true');
  await expect(page.locator('#kontak')).toBeAttached();
};

test('editor: urutan bagian sesuai rancangan', async ({ page }) => {
  await open(page);
  expect(await page.locator('main [data-section]').evaluateAll((els) => els.map((el) => el.id))).toEqual(EDITOR);
});

test('editor: jumlah item sama dengan isi content.js', async ({ page }) => {
  await open(page);
  await expect(page.locator('#karya button.work-card')).toHaveCount(works.length);
  await expect(page.locator('#showreel .float-tool')).toHaveCount(software.length);
  await expect(page.locator('#studio li.game')).toHaveCount(games.length);
  await expect(page.locator('#studio ol.flow > li')).toHaveCount(pipeline.length);
  await expect(page.locator('#alat [role="tab"]')).toHaveCount(content.editor.tools.length);
  await expect(page.locator('#showreel')).toContainText(content.ui.showreelTitle.en);
  await expect(page.locator('#kontak a.glist__row[data-platform]')).toHaveCount(content.contacts.length);
});

test('editor: tidak ada tombol Unduh CV di hero maupun penutup; mode Telko tetap punya', async ({ page }) => {
  await page.goto('/#editor');
  await expect(page.locator('html')).toHaveAttribute('data-mode', 'editor');
  await expect(page.locator('#beranda a[data-cta="primary"]')).toHaveAttribute('href', '#karya');
  await expect(page.locator('main a[download]')).toHaveCount(0);
  await expect(page.locator('main a[href*="cv-raid"]')).toHaveCount(0);
  await expect(page.locator('#kontak')).not.toContainText(content.hero.cta.cv.en);

  await page.goto('/');
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-mode', 'telko');
  await expect(page.locator('#beranda a[download]')).toHaveCount(1);
  await expect(page.locator('#kontak a[download]')).toHaveCount(1);
});

test('editor: semua video senyap, inline, berulang, tanpa pramuat, dan berposter', async ({ page }) => {
  await open(page);
  await scrollToSection(page, 'karya');
  await page.locator('#karya button.work-card').first().click();
  await expect(page.locator('[role="dialog"] video')).toHaveCount(1);
  const videos = await page.locator('video').evaluateAll((els) => els.map((el) => ({
    muted: el.muted, inline: el.playsInline, loop: el.loop, preload: el.getAttribute('preload'), poster: el.getAttribute('poster'),
  })));
  expect(videos.length).toBeGreaterThanOrEqual(2);
  for (const video of videos) {
    expect(video).toMatchObject({ muted: true, inline: true, loop: true, preload: 'none' });
    expect(video.poster).toMatch(/^\/assets\/poster\/.+\.jpg$/);
  }
});

for (const [width, height] of [[390, 600], [320, 640]]) {
  test(`layar ${width}×${height}: isi terakhir tiap bagian bisa dicapai, tanpa scroll menyamping`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await openPage(page, '/#editor');
    await page.evaluate(() => document.fonts.ready);
    await expectReachable(page, 'editor');
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
  });
}
