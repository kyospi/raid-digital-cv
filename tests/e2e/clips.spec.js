import { test, expect, isDesktop, patchContent, openPage, scrollToSection } from './fixtures.js';
import { content } from '../../src/content/content.js';

// Work: galeri kartu 3D yang digulir (adegan tertahan di layar). Ketuk kartu → sheet pemutar.
const { works } = content.editor;
const cards = (page) => page.locator('#karya button.work-card[data-work]');
const dialog = (page) => page.locator('[role="dialog"]');
const player = (page) => dialog(page).locator('video');
const open = (page) => openPage(page, '/#editor');
const PLATFORM = { tiktok: 'TikTok', reels: 'Reels', shorts: 'Shorts' };
// Membawa galeri ke posisi tertentu (0 = kartu pertama di depan, 1 = kartu terakhir).
const scene = (page, fraction) => page.evaluate(async (f) => {
  const section = document.getElementById('karya');
  const anchor = document.querySelector('[data-anchor-for="karya"]');
  const top = anchor.getBoundingClientRect().top + window.scrollY;
  window.scrollTo(0, top + f * (section.offsetHeight - window.innerHeight));
  await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
}, fraction);
const openFirst = async (page) => {
  await scene(page, 0);
  await page.waitForTimeout(500);
  await cards(page).first().click();
  await expect(dialog(page)).toBeVisible();
  await page.waitForTimeout(600);
};

test('karya: galeri 3D berisi judul besar, petunjuk, penunjuk klip, dan enam kartu berposter', async ({ page, request }) => {
  await open(page);
  const section = page.locator('#karya');
  await expect(section.locator('h2')).toHaveText(content.ui.worksTitle.en);
  await expect(section.locator('.gallery__lead')).toHaveText(content.ui.worksLead.en);
  await expect(cards(page)).toHaveCount(works.length);
  for (const [i, work] of works.entries()) {
    const card = cards(page).nth(i);
    await expect(card).toHaveAttribute('data-work', work.id);
    await expect(card).toContainText(work.title.en);
    const img = card.locator('img');
    await expect(img).toHaveAttribute('src', work.poster);
    await expect(img).toHaveAttribute('alt', '');
    await expect(img).toHaveAttribute('loading', 'lazy');
    await expect(img).toHaveAttribute('width', '720');
    await expect(img).toHaveAttribute('height', '1280');
    expect((await request.get(work.poster)).ok()).toBe(true);
  }
  await expect(page.locator('#karya video')).toHaveCount(0);
  // Judul besar memakai huruf poster (Anton).
  expect(await section.locator('h2').evaluate((el) => getComputedStyle(el).fontFamily)).toContain('Anton');
  // Kartu berdiri miring di ruang 3D.
  expect(await section.locator('.gallery__stage').evaluate((el) => getComputedStyle(el).perspective)).not.toBe('none');
});

test('menggulir galeri memajukan kartu satu per satu; penunjuk klip ikut berganti', async ({ page }) => {
  await open(page);
  await scene(page, 0);
  const now = page.locator('#karya .gallery__now');
  await expect(now).toContainText(`01 / ${String(works.length).padStart(2, '0')}`);
  await expect(now).toContainText(`${works[0].title.en} · ${PLATFORM[works[0].platform]}`);
  await scene(page, 0.5);
  await expect(now).not.toContainText('01 /');
  await scene(page, 1);
  const last = works[works.length - 1];
  await expect(now).toContainText(`${String(works.length).padStart(2, '0')} / ${String(works.length).padStart(2, '0')}`);
  await expect(now).toContainText(`${last.title.en} · ${PLATFORM[last.platform]}`);
  // Kartu terakhir kini di depan dan bisa diklik; kartu pertama sudah lewat (tidak menghalangi).
  await page.waitForTimeout(400);
  await cards(page).last().click();
  await expect(dialog(page)).toHaveAccessibleName(last.title.en);
});

test('ketuk kartu terdepan: sheet pemutar terbuka, video berjalan bisu dengan poster, deskripsi tampil', async ({ page }) => {
  await open(page);
  await openFirst(page);
  const [work] = works;
  await expect(dialog(page)).toHaveAccessibleName(work.title.en);
  await expect(dialog(page).locator('.sheet__eyebrow')).toHaveText(PLATFORM[work.platform]);
  if (work.desc) await expect(dialog(page)).toContainText(work.desc.en);
  await expect(player(page)).toHaveCount(1);
  await expect(player(page)).toHaveAttribute('src', work.src);
  await expect(player(page)).toHaveAttribute('poster', work.poster);
  await expect(player(page)).toHaveAttribute('playsinline', '');
  await expect(player(page)).toHaveAttribute('preload', 'none');
  expect(await player(page).evaluate((el) => el.muted)).toBe(true);
  await expect.poll(() => player(page).evaluate((el) => !el.paused), { timeout: 8000 }).toBe(true);
  const box = await player(page).boundingBox();
  const sheet = await dialog(page).boundingBox();
  expect(box.x).toBeGreaterThanOrEqual(sheet.x);
  expect(box.x + box.width).toBeLessThanOrEqual(sheet.x + sheet.width + 0.5);
  expect(box.height).toBeGreaterThan(box.width);
});

test('tombol suara menyalakan dan mematikan suara; tombol jeda menjeda video', async ({ page }) => {
  await open(page);
  await openFirst(page);
  const sound = dialog(page).locator('#clip-sound');
  await expect(sound).toHaveText(content.ui.workPlaySound.en);
  await expect(sound).toHaveAttribute('aria-pressed', 'false');
  await sound.click();
  expect(await player(page).evaluate((el) => el.muted)).toBe(false);
  await expect(sound).toHaveAttribute('aria-pressed', 'true');
  await expect(sound).toHaveText(content.ui.workMute.en);
  await sound.click();
  expect(await player(page).evaluate((el) => el.muted)).toBe(true);
  const toggle = dialog(page).locator('#clip-toggle');
  await expect.poll(() => player(page).evaluate((el) => !el.paused), { timeout: 8000 }).toBe(true);
  await toggle.click();
  await expect.poll(() => player(page).evaluate((el) => el.paused)).toBe(true);
  await expect(toggle).toHaveAccessibleName(content.ui.videoPlay.en);
});

test('Escape menutup sheet, video dibuang, dan fokus kembali ke kartunya', async ({ page }) => {
  await open(page);
  await openFirst(page);
  await page.keyboard.press('Escape');
  await expect(dialog(page)).toHaveCount(0);
  await expect(page.locator('#karya video, [role="dialog"] video')).toHaveCount(0);
  await expect(cards(page).first()).toBeFocused();
});

test('keyboard: fokus ke kartu di belakang membawanya ke depan, Enter membukanya', async ({ page }, info) => {
  test.skip(!isDesktop(info), 'keyboard hanya di desktop');
  await open(page);
  await scene(page, 0);
  await cards(page).first().focus();
  await page.keyboard.press('Tab');
  await expect(cards(page).nth(1)).toBeFocused();
  await expect(page.locator('#karya .gallery__now')).toContainText('02 /');
  await page.keyboard.press('Enter');
  await expect(dialog(page)).toHaveAccessibleName(works[1].title.en);
});

test('klip bertautan: tautan "Open on platform" aman dan membuka tab baru', async ({ page }) => {
  await patchContent(page, (c) => { c.editor.works[0].link = 'https://www.tiktok.com/@kyoushvi/video/1'; });
  await open(page);
  await openFirst(page);
  const link = dialog(page).getByRole('link', { name: content.ui.workOpenLink.en });
  await expect(link).toHaveAttribute('href', 'https://www.tiktok.com/@kyoushvi/video/1');
  await expect(link).toHaveAttribute('target', '_blank');
  await expect(link).toHaveAttribute('rel', 'noopener');
});

test('play() ditolak browser: sheet tetap terbuka dengan poster, tanpa error', async ({ page, consoleErrors }) => {
  await page.addInitScript(() => { HTMLMediaElement.prototype.play = () => Promise.reject(new DOMException('ditolak', 'NotAllowedError')); });
  await open(page);
  await openFirst(page);
  await expect(player(page)).toHaveAttribute('poster', works[0].poster);
  await expect(dialog(page).locator('#clip-toggle')).toHaveAccessibleName(content.ui.videoPlay.en);
  await dialog(page).locator('#clip-sound').click();
  await page.waitForTimeout(300);
  expect(consoleErrors).toEqual([]);
});

// Daftar kosong.
test('tanpa karya: pesan kosong tampil, tanpa adegan; showreel tetap ada', async ({ page, consoleErrors }) => {
  await patchContent(page, (c) => { c.editor.showreel = { src: c.editor.works[0].src, poster: c.editor.works[0].poster }; c.editor.works = []; });
  await open(page);
  await expect(page.locator('#karya')).toContainText(content.ui.worksEmpty.en);
  await expect(page.locator('#karya .work-card')).toHaveCount(0);
  await expect(page.locator('#showreel video')).toHaveCount(1);
  expect(consoleErrors).toEqual([]);
});

test('animasi dikurangi: galeri menampilkan semua kartu dan tetap bisa dibuka', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await open(page);
  await scrollToSection(page, 'karya');
  await expect(cards(page)).toHaveCount(works.length);
  await cards(page).last().click();
  await expect(dialog(page)).toHaveAccessibleName(works[works.length - 1].title.en);
});

// Layar sempit, bahasa Indonesia.
test('karya di layar 320 px bahasa Indonesia: tanpa overflow; sheet pemutar muat', async ({ page }) => {
  await page.addInitScript(() => window.localStorage.setItem('portfolio.lang', 'id'));
  await page.setViewportSize({ width: 320, height: 640 });
  await open(page);
  await scene(page, 0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
  await expect(page.locator('#karya h2')).toHaveText(content.ui.worksTitle.id);
  await page.waitForTimeout(500);
  await cards(page).first().click();
  await expect(dialog(page)).toBeVisible();
  await page.waitForTimeout(600);
  const sheet = await dialog(page).boundingBox();
  expect(sheet.y).toBeGreaterThanOrEqual(0);
  expect(sheet.width).toBeLessThanOrEqual(320);
  await dialog(page).locator('#clip-sound').scrollIntoViewIfNeeded();
  await expect(dialog(page).locator('#clip-sound')).toHaveText(content.ui.workPlaySound.id);
});
