import { test, expect, isDesktop, patchContent, openPage, scrollToSection } from './fixtures.js';
import { content } from '../../src/content/content.js';

// Showreel: adegan yang tertahan di layar selama digulir. HP naik ke tengah, latar
// berubah menjadi warna aksen, dan ubin software muncul di sekeliling HP.
const { software, showreel, works } = content.editor;
const video = (page) => page.locator('#showreel video');
const playing = (page) => video(page).evaluate((el) => !el.paused && !el.ended);
const open = (page) => openPage(page, '/#editor');
// Membawa adegan ke posisi tertentu (0 = awal, 1 = akhir).
const scene = (page, fraction) => page.evaluate(async (f) => {
  const section = document.getElementById('showreel');
  const anchor = document.querySelector('[data-anchor-for="showreel"]');
  const top = anchor.getBoundingClientRect().top + window.scrollY;
  window.scrollTo(0, top + f * (section.offsetHeight - window.innerHeight));
  await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
}, fraction);
const tiles = (page) => page.locator('#showreel .float-tool').evaluateAll((els) => els.map((el) => {
  const box = el.getBoundingClientRect();
  return { id: el.dataset.tool, left: box.left, right: box.right, top: box.top, bottom: box.bottom, opacity: Number(getComputedStyle(el).opacity) };
}));

test('showreel: adegan bergulir berisi judul, HP, lapisan warna aksen, dan lima ubin software', async ({ page }, info) => {
  await open(page);
  const section = page.locator('#showreel');
  await expect(section.locator('h2 .sr-only')).toHaveText(content.ui.showreelTitle.en);
  await expect(section.locator('.showreel__bloom')).toHaveCount(1);
  await expect(section.locator('.float-tool')).toHaveCount(software.length);
  expect(await section.locator('.float-tool').evaluateAll((els) => els.map((el) => el.dataset.tool))).toEqual(software.map((tool) => tool.id));
  // Panjang adegan: 2,5 layar di desktop, lebih pendek di HP.
  const view = page.viewportSize();
  const height = (await section.boundingBox()).height;
  expect(height).toBeGreaterThan(view.height * 1.8);
  expect(height).toBeLessThanOrEqual(view.height * (isDesktop(info) ? 2.55 : 2.15));
  // Nama software tersedia untuk pembaca layar (ubinnya hanya gambar).
  for (const tool of software) await expect(section.locator('p.sr-only')).toContainText(tool.name);
});

test('showreel: video di dalam bingkai HP berposter, senyap, inline, berulang, tanpa pramuat', async ({ page }) => {
  await open(page);
  await expect(page.locator('#showreel .phone')).toHaveCount(1);
  await expect(video(page)).toHaveAttribute('poster', (showreel ?? works[0]).poster);
  await expect(video(page)).toHaveAttribute('src', (showreel ?? works[0]).src);
  await expect(video(page)).toHaveAttribute('preload', 'none');
  await expect(video(page)).toHaveAttribute('playsinline', '');
  await expect(video(page)).toHaveAttribute('loop', '');
  expect(await video(page).evaluate((el) => el.muted)).toBe(true);
});

test('awal adegan: HP sudah terlihat sebagian besar, tidak ada layar kosong panjang', async ({ page }, info) => {
  await open(page);
  await scene(page, 0);
  await page.waitForTimeout(400);
  const view = page.viewportSize();
  const phone = await page.locator('#showreel .phone').boundingBox();
  const bottom = isDesktop(info) ? view.height : (await page.locator('#tab-bar').boundingBox()).y;
  const visible = (Math.min(phone.y + phone.height, bottom) - Math.max(phone.y, 0)) / phone.height;
  // HP: lebih dari separuh bingkai sudah terlihat sejak awal. Desktop: bingkai mengintip dari bawah.
  expect(visible).toBeGreaterThan(isDesktop(info) ? 0.08 : 0.5);
  // Sepanjang adegan selalu ada bingkai HP di layar.
  for (const at of [0.15, 0.3, 0.5, 0.75, 1]) {
    await scene(page, at);
    await expect(page.locator('#showreel .phone')).toBeInViewport({ ratio: 0.5 });
  }
});

test('akhir adegan: latar menjadi warna aksen; kelima ubin utuh di dalam layar dan tidak tertutup', async ({ page }, info) => {
  await open(page);
  await scene(page, 1);
  await expect(page.locator('#showreel')).toHaveAttribute('data-tone', 'accent');
  await expect(page.locator('#showreel .scene__view')).toHaveAttribute('data-lit', 'true');
  await page.waitForTimeout(500);
  const view = page.viewportSize();
  const phone = await page.locator('#showreel .phone').boundingBox();
  const bar = isDesktop(info) ? null : await page.locator('#tab-bar').boundingBox();
  const list = await tiles(page);
  expect(list).toHaveLength(software.length);
  for (const tile of list) {
    expect(tile.opacity, tile.id).toBeGreaterThan(0.95);
    expect(tile.left, tile.id).toBeGreaterThanOrEqual(0);
    expect(tile.right, tile.id).toBeLessThanOrEqual(view.width);
    expect(tile.top, tile.id).toBeGreaterThanOrEqual(0);
    expect(tile.bottom, tile.id).toBeLessThanOrEqual(bar ? bar.y : view.height);
    if (bar) {
      // HP: ubin berdiri di jalur kosong kiri/kanan bingkai, tidak tertutup olehnya.
      const beside = tile.right <= phone.x + 2 || tile.left >= phone.x + phone.width - 2;
      expect(beside, `${tile.id} tertutup bingkai HP`).toBe(true);
    }
  }
  // Ubin tidak saling bertumpuk.
  for (let i = 0; i < list.length; i += 1) {
    for (let j = i + 1; j < list.length; j += 1) {
      const a = list[i];
      const b = list[j];
      const overlap = Math.min(a.right, b.right) - Math.max(a.left, b.left) > 4 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 4;
      expect(overlap, `${a.id} × ${b.id}`).toBe(false);
    }
  }
});

test('sepanjang adegan: ubin yang sedang muncul tidak pernah terpotong tepi layar', async ({ page }) => {
  await open(page);
  const view = page.viewportSize();
  for (const at of [0.3, 0.4, 0.5, 0.6, 0.7, 0.85, 1]) {
    await scene(page, at);
    for (const tile of await tiles(page)) {
      if (tile.opacity < 0.05) continue;
      expect(tile.left, `${tile.id} @${at}`).toBeGreaterThanOrEqual(0);
      expect(tile.right, `${tile.id} @${at}`).toBeLessThanOrEqual(view.width);
    }
  }
});

test('lapisan warna aksen tidak lebih besar dari layar (yang membesar hanya potongannya)', async ({ page }) => {
  await open(page);
  const size = await page.locator('#showreel .showreel__bloom').evaluate((el) => ({ w: el.offsetWidth, h: el.offsetHeight, vw: window.innerWidth, vh: window.innerHeight }));
  expect(size.w).toBeLessThanOrEqual(size.vw + 2);
  expect(size.h).toBeLessThanOrEqual(Math.max(size.vh, 520) + 2);
});

test('video berjalan saat adegan terlihat dan berhenti saat tertutup bagian berikutnya', async ({ page }) => {
  await open(page);
  await page.waitForTimeout(400);
  await scene(page, 1);
  await expect.poll(() => playing(page), { timeout: 8000 }).toBe(true);
  await scrollToSection(page, 'studio'); // showreel kini tertutup penuh
  await expect.poll(() => playing(page)).toBe(false);
  await scene(page, 1);
  await expect.poll(() => playing(page), { timeout: 8000 }).toBe(true);
});

// Pengamat visibilitas bisa mengirim beberapa laporan sekaligus (mis. "belum terlihat"
// lalu "terlihat", bila halaman digulir tepat setelah dimuat). Yang berlaku laporan terakhir.
test('dua laporan visibilitas sekaligus: video mengikuti keadaan terakhir, bukan yang pertama', async ({ page }) => {
  await page.addInitScript(() => {
    const Native = window.IntersectionObserver;
    window.IntersectionObserver = class extends Native {
      constructor(callback, options) {
        super((entries, observer) => {
          // Sisipkan laporan basi "tidak terlihat" di depan tiap laporan video.
          const stale = entries.filter((entry) => entry.target.tagName === 'VIDEO').map((entry) => ({ target: entry.target, isIntersecting: false, intersectionRatio: 0 }));
          callback([...stale, ...entries], observer);
        }, options);
      }
    };
  });
  await open(page);
  await page.waitForTimeout(400);
  await scene(page, 1);
  await expect.poll(() => playing(page), { timeout: 8000 }).toBe(true);
});

test('mode Telko tidak memuat video sama sekali; berpindah ke Telko membuang video Editor', async ({ page }) => {
  await openPage(page);
  await expect(page.locator('video')).toHaveCount(0);
  const requests = [];
  page.on('request', (request) => { if (/\.(mp4|webm)(\?|$)/.test(request.url())) requests.push(request.url()); });
  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
  await page.waitForTimeout(400);
  expect(requests).toEqual([]);
  await open(page);
  await expect(video(page)).toHaveCount(1);
  await page.locator('#mode-toggle [data-value="telko"]').click();
  await expect(page.locator('html')).toHaveAttribute('data-mode', 'telko', { timeout: 8000 });
  await expect(page.locator('main video')).toHaveCount(0);
});

test('tombol jeda/putar: menjeda video walau masih terlihat, labelnya berganti', async ({ page }) => {
  await open(page);
  await scene(page, 1);
  await expect.poll(() => playing(page), { timeout: 8000 }).toBe(true);
  const toggle = page.locator('#reel-toggle');
  await expect(toggle).toHaveAccessibleName(content.ui.videoPause.en);
  const box = await toggle.boundingBox();
  expect(Math.min(box.width, box.height)).toBeGreaterThanOrEqual(44);
  await toggle.focus();
  await page.keyboard.press('Enter');
  await expect.poll(() => playing(page)).toBe(false);
  await expect(toggle).toHaveAccessibleName(content.ui.videoPlay.en);
  await page.keyboard.press('Enter');
  await expect.poll(() => playing(page), { timeout: 8000 }).toBe(true);
});

test('animasi dikurangi: adegan tidak ditahan, latar tetap gelap, video menunggu tombol putar', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await open(page);
  const view = page.viewportSize();
  expect((await page.locator('#showreel').boundingBox()).height).toBeLessThanOrEqual(view.height * 1.6);
  await scrollToSection(page, 'showreel');
  await page.waitForTimeout(700);
  await expect(page.locator('#showreel')).toHaveAttribute('data-tone', 'base');
  await expect(page.locator('#showreel .showreel__bloom')).toBeHidden();
  expect(await playing(page)).toBe(false);
  await page.locator('#reel-toggle').focus();
  await page.keyboard.press('Enter');
  await expect.poll(() => playing(page), { timeout: 10000 }).toBe(true);
});

test('showreel null: bingkai HP memakai klip karya pertama', async ({ page, consoleErrors }) => {
  await patchContent(page, (c) => { c.editor.showreel = null; });
  await open(page);
  await expect(video(page)).toHaveAttribute('src', works[0].src);
  await expect(video(page)).toHaveAttribute('poster', works[0].poster);
  expect(consoleErrors).toEqual([]);
});

test('tanpa showreel dan tanpa karya: bagian showreel tampil tanpa HP dan tanpa adegan', async ({ page, consoleErrors }) => {
  await patchContent(page, (c) => { c.editor.showreel = null; c.editor.works = []; });
  await open(page);
  await expect(page.locator('#showreel h2 .sr-only')).toHaveText(content.ui.showreelTitle.en);
  await expect(page.locator('#showreel .phone')).toHaveCount(0);
  await expect(page.locator('#showreel video, #karya video')).toHaveCount(0);
  expect(consoleErrors).toEqual([]);
});

test('play() ditolak browser: poster tetap tampil, tombol putar tersedia, tanpa error', async ({ page, consoleErrors }) => {
  await page.addInitScript(() => { HTMLMediaElement.prototype.play = () => Promise.reject(new DOMException('ditolak', 'NotAllowedError')); });
  await open(page);
  await scene(page, 1);
  await page.waitForTimeout(800);
  await expect(page.locator('#showreel .phone')).toBeVisible();
  await expect(page.locator('#reel-toggle')).toHaveAccessibleName(content.ui.videoPlay.en);
  expect(consoleErrors).toEqual([]);
});

test('HP showreel bergeser tipis mengikuti kursor, paling jauh 10 px', async ({ page }, info) => {
  test.skip(!isDesktop(info), 'kursor hanya ada di desktop');
  await open(page);
  await scene(page, 1);
  const phone = page.locator('#showreel .showreel__phone[data-parallax]');
  await expect(phone).toHaveCount(1);
  const offset = () => phone.evaluate((el) => new DOMMatrix(getComputedStyle(el).transform).m41);
  await page.mouse.move(720, 450);
  await page.waitForTimeout(600);
  await page.mouse.move(1439, 899);
  await expect.poll(offset).toBeGreaterThan(3);
  await page.waitForTimeout(700);
  expect(Math.abs(await offset())).toBeLessThanOrEqual(10.5);
  // Ubin software tidak ikut kursor.
  await expect(page.locator('#showreel .float-tool[data-parallax]')).toHaveCount(0);
});

test('showreel di layar 320 px: tanpa overflow; di akhir adegan ubin tetap utuh di dalam layar', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await open(page);
  await scene(page, 1);
  await page.waitForTimeout(400);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
  for (const tile of await tiles(page)) {
    expect(tile.left, tile.id).toBeGreaterThanOrEqual(0);
    expect(tile.right, tile.id).toBeLessThanOrEqual(320);
  }
});
