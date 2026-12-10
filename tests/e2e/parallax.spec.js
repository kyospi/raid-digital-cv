import { test, expect, isDesktop, openPage } from './fixtures.js';

// Parallax kursor: hanya mouse, hanya tiga benda besar di seluruh situs (foto hero,
// HP showreel, jendela demo tool). Di mode Telko hanya foto hero.
// Gerak dan batas 10 px-nya diuji di hero.spec.js.

const shift = (locator) => locator.evaluate((el) => { const m = new DOMMatrixReadOnly(getComputedStyle(el).transform); return [m.m41, m.m42]; });

test('Telko: satu-satunya lapisan yang mengikuti kursor adalah foto hero', async ({ page }) => {
  await openPage(page);
  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
  await page.waitForTimeout(300);
  const layers = page.locator('[data-parallax]');
  await expect(layers).toHaveCount(1);
  await expect(page.locator('#beranda .hero__figure[data-parallax]')).toHaveCount(1);
});

test('Editor: tepat dua lapisan yang mengikuti kursor (foto hero dan HP showreel); jendela demo Tools diam', async ({ page }) => {
  await openPage(page, '/#editor');
  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
  await page.waitForTimeout(300);
  await expect(page.locator('[data-parallax]')).toHaveCount(2);
  await expect(page.locator('#beranda .hero__figure[data-parallax], #showreel .showreel__phone[data-parallax]')).toHaveCount(2);
  await expect(page.locator('#alat [data-parallax]')).toHaveCount(0);
});

test('sentuhan tidak menggerakkan apa pun', async ({ page }) => {
  await openPage(page);
  const figure = page.locator('#beranda .hero__figure');
  const before = await shift(figure);
  await page.evaluate(() => {
    for (const [x, y] of [[20, 20], [300, 500], [380, 640]]) {
      window.dispatchEvent(new PointerEvent('pointermove', { pointerType: 'touch', clientX: x, clientY: y, bubbles: true }));
    }
  });
  await page.waitForTimeout(600);
  expect(await shift(figure)).toEqual(before);
});

test('foto hero berhenti mengikuti kursor setelah hero tertutup bagian berikutnya', async ({ page }, info) => {
  test.skip(!isDesktop(info), 'kursor hanya ada di desktop');
  await openPage(page);
  const figure = page.locator('#beranda .hero__figure');
  await page.mouse.move(1400, 850);
  await expect.poll(async () => (await shift(figure))[0]).toBeGreaterThan(3);
  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
  await page.mouse.move(40, 40);
  await expect.poll(async () => Math.abs((await shift(figure))[0])).toBeLessThan(0.5);
  await page.mouse.move(1400, 850);
  await page.waitForTimeout(500);
  expect(Math.abs((await shift(figure))[0])).toBeLessThan(0.5);
});

// Lapisan yang ikut kursor digambar di lapisannya sendiri supaya geserannya halus.
// (Jendela demo Tools sudah tidak ikut kursor sama sekali.)
test('lapisan yang mengikuti kursor digambar di lapisannya sendiri', async ({ page }) => {
  await openPage(page, '/#editor');
  const layers = page.locator('[data-parallax]');
  await expect(layers).toHaveCount(2);
  expect(await layers.evaluateAll((els) => els.map((el) => getComputedStyle(el).willChange))).toEqual(['transform', 'transform']);
});
