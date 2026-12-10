// HP dalam posisi mendatar (layar sangat pendek, 844×390): isi terakhir tiap bagian bisa
// dibawa ke dalam layar tanpa tertutup bagian berikutnya, bar atas, atau tab bar.
import { test, expect, openPage, expectReachable } from './fixtures.js';

for (const mode of ['telko', 'editor']) {
  test(`layar mendatar 844×390 (${mode}): isi terakhir tiap bagian bisa dicapai utuh`, async ({ page }) => {
    await page.setViewportSize({ width: 844, height: 390 });
    await openPage(page, `/#${mode}`);
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(800);
    await expectReachable(page, mode);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(844);
  });
}
