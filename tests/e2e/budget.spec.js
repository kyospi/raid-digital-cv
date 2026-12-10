// Penjaga "terbaca dalam 10 detik": jumlah kata yang tampil, tanpa overflow, tanpa
// layar kosong, dan tata letak yang tidak bergeser (CLS).
// Batas kata menjaga isi tetap ringkas (Telko 365, Editor 260). Tinggi halaman tidak
// dibatasi: bagian menumpuk, masing-masing setinggi layar.
import { test, expect, isDesktop, openPage } from './fixtures.js';

const LIMITS = {
  telko: { words: 365 },
  editor: { words: 260 },
};
const SCREENS = { desktop: { width: 1440, height: 900 }, phone: { width: 390, height: 844 } };

const measure = (page) => page.evaluate(() => ({
  height: document.documentElement.scrollHeight,
  words: document.querySelector('main').innerText.trim().split(/\s+/).filter(Boolean).length,
  overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
}));
const newPage = async (browser, { width, height }, lang) => {
  const context = await browser.newContext({ viewport: { width, height }, hasTouch: width < 1024, isMobile: width < 1024 });
  const page = await context.newPage();
  await page.addInitScript((value) => window.localStorage.setItem('portfolio.lang', value), lang);
  return page;
};

for (const [mode, limit] of Object.entries(LIMITS)) {
  for (const lang of ['en', 'id']) {
    for (const [screen, size] of Object.entries(SCREENS)) {
      test(`${mode} ${lang} ${screen}: kata yang tampil ≤ ${limit.words}`, async ({ browser }, info) => {
        test.skip(!isDesktop(info), 'ukuran layar ditentukan tes ini sendiri; cukup dijalankan sekali');
        const page = await newPage(browser, size, lang);
        await openPage(page, `/#${mode}`);
        await expect(page.locator('html')).toHaveAttribute('lang', lang);
        await page.evaluate(() => document.fonts.ready);
        const result = await measure(page);
        expect(result.words, 'kata yang tampil').toBeLessThanOrEqual(limit.words);
        expect(result.words, 'isi tidak boleh hilang').toBeGreaterThan(120);
        await page.context().close();
      });
    }
  }

  for (const width of [320, 390, 768, 1024, 1440]) {
    test(`${mode} ${width} px: tidak ada overflow horizontal, di dua bahasa, sampai dasar halaman`, async ({ browser }, info) => {
      test.skip(!isDesktop(info), 'ukuran layar ditentukan tes ini sendiri; cukup dijalankan sekali');
      for (const lang of ['en', 'id']) {
        const page = await newPage(browser, { width, height: 800 }, lang);
        await openPage(page, `/#${mode}`);
        await page.evaluate(() => document.fonts.ready);
        expect((await measure(page)).overflow, `${lang} puncak`).toBe(0);
        await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
        await page.waitForTimeout(300);
        expect((await measure(page)).overflow, `${lang} dasar`).toBe(0);
        // Tidak ada elemen yang menjorok keluar dari layar. Dikecualikan: trek carousel yang memang
        // digeser, dan isi adegan (kartu galeri 3D, lapisan showreel) yang dipotong oleh adegannya.
        const outside = await page.evaluate(() => [...document.querySelectorAll('main *')].filter((el) => {
          if (el.closest('.carousel__track, .seg[data-scrollable], .scene__view')) return false;
          const box = el.getBoundingClientRect();
          return box.width > 0 && (box.right > window.innerWidth + 1 || box.left < -1);
        }).map((el) => el.className || el.tagName).slice(0, 5));
        expect(outside, lang).toEqual([]);
        await page.context().close();
      }
    });
  }

  test(`${mode}: tata letak tidak bergeser saat dimuat dan digulir (CLS < 0,05)`, async ({ page }) => {
    await page.addInitScript(() => {
      window.__cls = 0;
      new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) if (!entry.hadRecentInput) window.__cls += entry.value;
      }).observe({ type: 'layout-shift', buffered: true });
    });
    await openPage(page, `/#${mode}`);
    await page.evaluate(() => document.fonts.ready);
    const total = await page.evaluate(() => document.documentElement.scrollHeight);
    for (let y = 0; y <= total; y += 400) {
      await page.evaluate((to) => window.scrollTo(0, to), y);
      await page.waitForTimeout(120);
    }
    await page.waitForTimeout(500);
    expect(await page.evaluate(() => window.__cls)).toBeLessThan(0.05);
  });

  test(`${mode}: tidak ada layar kosong saat digulir; di tiap posisi ada teks yang terlihat`, async ({ page }) => {
    await openPage(page, `/#${mode}`);
    await page.evaluate(() => document.fonts.ready);
    const total = await page.evaluate(() => document.documentElement.scrollHeight - window.innerHeight);
    const empty = [];
    for (let y = 0; y <= total; y += 450) {
      await page.evaluate((to) => window.scrollTo(0, to), y);
      await page.waitForTimeout(1100); // isi masuk berurutan (±0,8 dtk)
      const seen = await page.evaluate(() => {
        const visible = (el) => {
          const box = el.getBoundingClientRect();
          if (box.bottom < 60 || box.top > window.innerHeight - 60 || box.width === 0) return false;
          let opacity = 1;
          for (let node = el; node; node = node.parentElement) opacity *= Number(getComputedStyle(node).opacity);
          return opacity > 0.9;
        };
        return [...document.querySelectorAll('main :is(h1, h2, h3, p, li, button, a)')].filter((el) => el.innerText?.trim() && visible(el)).length;
      });
      if (seen < 2) empty.push(y);
    }
    expect(empty).toEqual([]);
  });
}
