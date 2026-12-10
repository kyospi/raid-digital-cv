// Kehalusan guliran dan keringanan animasi: guliran halus (Lenis), tautan menu yang
// meluncur, ganti mode dari tengah halaman, dan bentuk transisi cairan.
import { test, expect, isDesktop, openPage, scrollToSection } from './fixtures.js';

const anchorTop = (page, id) => page.evaluate((sectionId) => {
  const anchor = document.querySelector(`[data-anchor-for="${sectionId}"]`);
  return anchor.getBoundingClientRect().top + window.scrollY;
}, id);
const navLink = (page, info, id) => page.locator(isDesktop(info) ? `a.nav-link[href="#${id}"]` : `#tab-bar a[data-tab="${id}"]`);

test('guliran halus aktif; roda mouse meluncur bertahap, tidak melompat', async ({ page }, info) => {
  test.skip(!isDesktop(info), 'roda mouse hanya di desktop');
  await openPage(page);
  await expect.poll(() => page.evaluate(() => document.documentElement.classList.contains('lenis'))).toBe(true);
  await page.mouse.move(700, 450);
  await page.mouse.wheel(0, 900);
  await page.waitForTimeout(60);
  const early = await page.evaluate(() => window.scrollY);
  await expect.poll(() => page.evaluate(() => window.scrollY), { timeout: 3000 }).toBeGreaterThan(600);
  expect(early).toBeLessThan(500); // baru sebagian jarak yang ditempuh sesaat setelah roda diputar
});

test('animasi dikurangi: guliran halus dimatikan', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await openPage(page);
  await page.waitForTimeout(300);
  expect(await page.evaluate(() => document.documentElement.classList.contains('lenis'))).toBe(false);
  await page.evaluate(() => window.scrollTo(0, 500));
  expect(await page.evaluate(() => window.scrollY)).toBe(500);
});

test('klik tautan menu: halaman meluncur bertahap ke bagian itu, tidak melompat', async ({ page }, info) => {
  await openPage(page);
  await page.evaluate(() => document.fonts.ready);
  const target = await anchorTop(page, 'proyek');
  await navLink(page, info, 'proyek').click();
  await page.waitForTimeout(170);
  const early = await page.evaluate(() => window.scrollY);
  // Sesaat setelah klik baru sebagian kecil jarak yang ditempuh (mulai pelan).
  expect(early).toBeLessThan(target * 0.3);
  await expect.poll(() => page.evaluate(() => window.scrollY), { timeout: 5000 }).toBeGreaterThan(target - 3);
  expect(Math.abs((await page.evaluate(() => window.scrollY)) - target)).toBeLessThanOrEqual(3);
});

test('ganti mode dari tengah halaman: halaman naik bertahap ke atas dulu, baru berganti', async ({ page }) => {
  await openPage(page);
  await scrollToSection(page, 'riwayat');
  await page.waitForTimeout(250);
  const from = await page.evaluate(() => window.scrollY);
  await page.locator('#mode-toggle [data-value="editor"]').click();
  await page.waitForTimeout(110);
  const during = await page.evaluate(() => ({ y: window.scrollY, mode: document.documentElement.dataset.mode }));
  expect(during.y).toBeGreaterThan(0); // belum sampai atas: sedang naik
  expect(during.y).toBeLessThanOrEqual(from);
  expect(during.mode).toBe('telko'); // belum berganti
  await expect(page.locator('html')).toHaveAttribute('data-mode', 'editor', { timeout: 4000 });
  await expect(page.locator('#mode-ghost')).toHaveCount(0, { timeout: 6000 });
  expect(await page.evaluate(() => window.scrollY)).toBe(0);
});

test('transisi ringan: bentuk cairan berupa sedikit kontur halus, bukan ribuan potongan', async ({ page }) => {
  await openPage(page);
  await page.evaluate(() => {
    window.__clips = [];
    const tick = () => {
      const ghost = document.getElementById('mode-ghost');
      if (ghost) {
        const clip = ghost.style.clipPath;
        if (clip) window.__clips.push({ length: clip.length, parts: (clip.match(/M/g) || []).length, curves: (clip.match(/Q/g) || []).length });
      }
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  });
  await page.locator('#mode-toggle [data-value="editor"]').click();
  await expect(page.locator('html')).toHaveAttribute('data-mode', 'editor');
  await expect(page.locator('#mode-ghost')).toHaveCount(0, { timeout: 6000 });
  const clips = await page.evaluate(() => window.__clips);
  expect(clips.length).toBeGreaterThan(5);
  expect(Math.max(...clips.map((clip) => clip.parts))).toBeLessThanOrEqual(40);
  expect(Math.max(...clips.map((clip) => clip.length))).toBeLessThan(16000);
  expect(Math.max(...clips.map((clip) => clip.curves))).toBeGreaterThan(20); // tepinya kurva
});

test('kaca buram hanya di permukaan kecil yang menetap, tidak di kartu yang ikut digulir', async ({ page }, info) => {
  await openPage(page);
  const blurred = await page.evaluate(() => [...document.querySelectorAll('main *')]
    .filter((el) => getComputedStyle(el).backdropFilter !== 'none')
    .map((el) => el.className));
  expect(blurred).toEqual([]);
  const bar = isDesktop(info) ? '.topbar__pill' : '#tab-bar';
  expect(await page.locator(bar).evaluate((el) => getComputedStyle(el).backdropFilter)).toContain('blur(20px)');
});

test('semua bagian menumpuk: tiap bagian menempel dan ditutupi bagian berikutnya', async ({ page }) => {
  for (const [path, ids] of [['/', ['beranda', 'tentang', 'skill', 'riwayat', 'proyek', 'kontak']], ['/#editor', ['beranda', 'showreel', 'karya', 'studio', 'alat', 'kontak']]]) {
    await openPage(page, path);
    const state = await page.locator('main [data-section]').evaluateAll((els) => els.map((el) => ({ id: el.id, position: getComputedStyle(el).position, anchored: Boolean(document.querySelector(`[data-anchor-for="${el.id}"]`)) })));
    expect(state.map((item) => item.id)).toEqual(ids);
    for (const item of state) {
      expect(item.position, item.id).toBe('sticky');
      expect(item.anchored, item.id).toBe(true);
    }
    // Saat bagian ketiga sudah menutup layar, bagian kedua ditandai tertutup.
    await scrollToSection(page, ids[2]);
    await expect(page.locator(`#${ids[1]}`)).toHaveAttribute('data-covered', 'true');
    const hit = await page.evaluate(() => document.elementFromPoint(innerWidth / 2, innerHeight / 2)?.closest('[data-section]')?.id);
    expect(hit).toBe(ids[2]);
  }
});

test('judul bagian muncul kata demi kata; pembaca layar mendapat teks utuhnya', async ({ page }) => {
  await openPage(page);
  await scrollToSection(page, 'tentang');
  const title = page.locator('#tentang h2');
  await expect(title.locator('.sr-only')).toHaveText('About me');
  await expect(title.locator('.word')).toHaveCount(2);
  await expect.poll(() => title.locator('.word > span').first().evaluate((el) => new DOMMatrix(getComputedStyle(el).transform).m42), { timeout: 3000 }).toBe(0);
});

// Regresi: setelah roda mouse, menggeser scrollbar membuat halaman berkedip.
// Sisa guliran halus masih berjalan dan melawan posisi dari scrollbar.
test('roda mouse lalu scrollbar: posisi dari scrollbar tidak dilawan guliran halus', async ({ page }, info) => {
  test.skip(!isDesktop(info), 'scrollbar yang bisa diseret hanya di desktop');
  await openPage(page);
  await expect.poll(() => page.evaluate(() => document.documentElement.classList.contains('lenis'))).toBe(true);
  await page.mouse.move(700, 450);
  await page.mouse.wheel(0, 1500);
  await page.waitForTimeout(80);
  const drift = await page.evaluate(async () => {
    const root = document.documentElement;
    // Scrollbar dipegang: penunjuk berada di luar lebar isi halaman.
    root.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, clientX: root.clientWidth + 4, clientY: 300, pointerType: 'mouse' }));
    const seen = [];
    let target = window.scrollY;
    for (let i = 0; i < 12; i += 1) {
      target += 150;
      window.scrollTo(0, target); // posisi diatur browser langsung, seperti saat scrollbar diseret
      await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)));
      seen.push(Math.abs(window.scrollY - target));
    }
    return Math.max(...seen);
  });
  expect(drift).toBeLessThanOrEqual(2);
});
