// Layar besar (2K, ultrawide, 4K): tampilan ikut membesar, tidak "mengecil" di tengah layar.
// Regresi: di layar 2K foto hero tampak kecil dengan ruang kosong lebar di atasnya.
// Sampai 1920×1080 tidak ada yang berubah; di atas itu ukuran dasar huruf (dan semua ukuran
// yang ditulis dalam rem) naik sebanding dengan sisi layar yang lebih sempit.
import { test, expect, isDesktop, openPage, scrollToSection } from './fixtures.js';

const rootSize = (page) => page.evaluate(() => parseFloat(getComputedStyle(document.documentElement).fontSize));
const overflow = (page) => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
const hero = (page) => page.evaluate(() => {
  const figure = document.querySelector('#beranda .hero__figure').getBoundingClientRect();
  const section = document.getElementById('beranda').getBoundingClientRect();
  const title = document.querySelector('#beranda h1');
  return { figure: figure.height, gap: section.bottom - figure.bottom, heroHeight: section.height, title: parseFloat(getComputedStyle(title).fontSize) };
});

test.beforeEach(({}, info) => {
  test.skip(!isDesktop(info), 'ukuran layar ditentukan tes ini sendiri; cukup dijalankan sekali');
});

test('sampai 1920 px lebar: ukuran dasar tetap 16 px dan lebar isi tetap 1120 px', async ({ page }) => {
  for (const size of [{ width: 1440, height: 900 }, { width: 1920, height: 1080 }]) {
    await page.setViewportSize(size);
    await openPage(page);
    expect(await rootSize(page)).toBe(16);
    expect((await page.locator('#tentang .section__inner').boundingBox()).width).toBeCloseTo(1120, 0);
    expect(await overflow(page)).toBe(0);
  }
});

for (const size of [{ width: 2560, height: 1440 }, { width: 3440, height: 1440 }, { width: 3840, height: 2160 }]) {
  test(`layar ${size.width}×${size.height}: hero, huruf, dan lebar isi ikut membesar; tanpa overflow`, async ({ page }) => {
    await page.setViewportSize(size);
    for (const path of ['/', '/#editor']) {
      await openPage(page, path);
      await page.mouse.move(size.width / 2, size.height / 2);
      await page.waitForTimeout(900);
      expect(await rootSize(page), path).toBeGreaterThan(19);
      const m = await hero(page);
      // Foto hero mengisi sebagian besar tinggi layar dan berdiri di dasarnya.
      expect(m.figure / size.height, `${path} tinggi foto`).toBeGreaterThanOrEqual(0.7);
      expect(Math.abs(m.gap), path).toBeLessThanOrEqual(1);
      expect(m.heroHeight, path).toBeLessThanOrEqual(size.height + 1);
      expect(m.title, `${path} judul`).toBeGreaterThan(84);
      expect(await overflow(page), path).toBe(0);
    }
    // Lebar isi bagian mengikuti layar (bukan tetap 1120 px).
    await openPage(page);
    // (Di layar ultrawide pembesaran mengikuti tingginya, jadi bagian lebarnya lebih kecil.)
    const share = (await page.locator('#tentang .section__inner').boundingBox()).width / size.width;
    expect(share).toBeGreaterThanOrEqual(size.width / size.height > 2 ? 0.42 : 0.5);
    // Editor: HP showreel dan layar demo Tools ikut membesar.
    await openPage(page, '/#editor');
    expect((await page.locator('#showreel .phone').boundingBox()).height).toBeGreaterThan(700);
    await scrollToSection(page, 'alat');
    await page.waitForTimeout(900);
    expect((await page.locator('#alat .tool-screen').boundingBox()).height).toBeGreaterThan(520);
    expect(await overflow(page)).toBe(0);
  });
}
