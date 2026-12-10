import { test, expect, isDesktop, patchContent, contrastOf, openPage, scrollToSection } from './fixtures.js';
import { content } from '../../src/content/content.js';

const [internship] = content.telko.experience;
const rows = (page) => page.locator('#riwayat button.glist__row[data-experience]');
const dialog = (page) => page.locator('[role="dialog"]');
const openFirst = async (page) => {
  await scrollToSection(page, 'riwayat');
  await rows(page).first().click();
  await expect(dialog(page)).toBeVisible();
  // Tunggu sheet selesai naik (pegas) sebelum mengukur atau menyeret.
  await page.waitForTimeout(600);
};
const mainScale = (page) => page.locator('main#isi').evaluate((el) => new DOMMatrix(getComputedStyle(el).transform).a);

// ---------- Pengalaman: daftar ringkas ----------

test('pengalaman: daftar tiga baris berisi judul, tempat · masa, dan satu baris ringkasan', async ({ page }) => {
  await openPage(page);
  await expect(page.locator('#riwayat h2 .sr-only')).toHaveText(content.ui.experienceTitle.en);
  await expect(rows(page)).toHaveCount(content.telko.experience.length);
  const first = rows(page).first();
  await expect(first.locator('.glist__title')).toHaveText(internship.title.en);
  await expect(first.locator('.glist__subtitle')).toHaveText(`${internship.org} · ${internship.period.en}`);
  await expect(first.locator('.glist__note')).toHaveText(internship.summary.en);
  await expect(rows(page).nth(1).locator('.glist__subtitle')).toHaveText('2020 – present');
  // Butir tugas dan pendidikan tidak ada di permukaan.
  const text = await page.locator('#riwayat').innerText();
  for (const item of content.telko.experience) for (const point of item.points) expect(text).not.toContain(point.en);
  expect(text).not.toContain('Semarang State Polytechnic');
  expect(text).not.toMatch(/GPA/);
});

test('pengalaman: baris cukup besar untuk jari dan teksnya kontras', async ({ page }) => {
  await openPage(page);
  await scrollToSection(page, 'riwayat');
  await page.waitForTimeout(400);
  for (const row of await rows(page).all()) {
    expect((await row.boundingBox()).height).toBeGreaterThanOrEqual(60);
    for (const part of ['.glist__title', '.glist__subtitle', '.glist__note']) {
      expect(await contrastOf(row.locator(part)), part).toBeGreaterThanOrEqual(4.5);
    }
  }
});

// Daftar kosong.
test('pengalaman kosong: pesan kosong tampil, tanpa daftar dan tanpa error', async ({ page, consoleErrors }) => {
  await patchContent(page, (c) => { c.telko.experience = []; });
  await openPage(page);
  await expect(page.locator('#riwayat')).toContainText(content.ui.experienceEmpty.en);
  await expect(page.locator('#riwayat .glist')).toHaveCount(0);
  expect(consoleErrors).toEqual([]);
});

// ---------- Sheet ----------

test('sheet: ketuk baris membuka dialog bernama judulnya, berisi butir lengkap', async ({ page }) => {
  await openPage(page);
  await expect(dialog(page)).toHaveCount(0);
  await openFirst(page);
  const sheet = dialog(page);
  await expect(sheet).toHaveAttribute('aria-modal', 'true');
  await expect(sheet).toHaveAccessibleName(internship.title.en);
  await expect(sheet).toContainText(internship.org);
  await expect(sheet).toContainText(internship.period.en);
  await expect(sheet).toContainText(content.ui.kindInternship.en);
  await expect(sheet.locator('li')).toHaveText(internship.points.map((point) => point.en));
  await expect(sheet.locator('.sheet__grabber')).toHaveCount(1);
  // Header sheet memakai kaca.
  expect(await sheet.locator('.sheet__head').evaluate((el) => getComputedStyle(el).backdropFilter)).toContain('blur(');
  for (const node of await sheet.locator('.sheet__title, .sheet__eyebrow, li').all()) {
    expect(await contrastOf(node)).toBeGreaterThanOrEqual(4.5);
  }
});

test('sheet terbuka: halaman di belakang mengecil 0,96, terkunci, dan tidak bisa disentuh', async ({ page }) => {
  await openPage(page);
  await openFirst(page);
  await expect(page.locator('html')).toHaveAttribute('data-sheet', 'open');
  expect(Math.abs((await mainScale(page)) - 0.96)).toBeLessThan(0.005);
  for (const selector of ['main#isi', 'header.topbar', '#tab-bar']) {
    expect(await page.locator(selector).evaluate((el) => el.inert), selector).toBe(true);
  }
  // Sudut halaman di belakang membulat.
  expect(await page.locator('main#isi').evaluate((el) => getComputedStyle(el).clipPath)).toContain('round 20px');
  // Guliran halaman terkunci.
  const before = await page.evaluate(() => window.scrollY);
  await page.mouse.move(8, 8);
  await page.mouse.wheel(0, 600);
  await page.waitForTimeout(200);
  expect(await page.evaluate(() => window.scrollY)).toBe(before);
});

test('sheet: Escape menutup, halaman kembali utuh, dan fokus kembali ke baris pembukanya', async ({ page }) => {
  await openPage(page);
  await openFirst(page);
  await page.keyboard.press('Escape');
  await expect(dialog(page)).toHaveCount(0);
  await expect(rows(page).first()).toBeFocused();
  await expect(page.locator('html')).not.toHaveAttribute('data-sheet', /.*/, { timeout: 2000 });
  expect(await mainScale(page)).toBe(1);
  expect(await page.locator('main#isi').evaluate((el) => el.inert)).toBe(false);
  expect(await page.locator('main#isi').evaluate((el) => getComputedStyle(el).clipPath)).toBe('none');
});

test('sheet: tombol tutup cukup besar dan menutup; ketuk latar juga menutup', async ({ page }) => {
  await openPage(page);
  await openFirst(page);
  const close = dialog(page).locator('button.sheet__close');
  await expect(close).toHaveAccessibleName(content.ui.sheetClose.en);
  const box = await close.boundingBox();
  expect(Math.min(box.width, box.height)).toBeGreaterThanOrEqual(44);
  await close.click();
  await expect(dialog(page)).toHaveCount(0);
  await rows(page).nth(1).click();
  await expect(dialog(page)).toBeVisible();
  await expect(dialog(page)).toHaveAccessibleName(content.telko.experience[1].title.en);
  await page.waitForTimeout(600);
  await page.mouse.click(6, 6);
  await expect(dialog(page)).toHaveCount(0);
  await expect(rows(page).nth(1)).toBeFocused();
});

// Hanya keyboard.
test('sheet: fokus masuk ke dialog dan Tab tidak keluar darinya', async ({ page }) => {
  await openPage(page);
  await scrollToSection(page, 'riwayat');
  await rows(page).first().focus();
  await page.keyboard.press('Enter');
  await expect(dialog(page)).toBeVisible();
  const inside = () => page.evaluate(() => document.activeElement?.closest('[role="dialog"]') !== null);
  expect(await inside()).toBe(true);
  for (let i = 0; i < 8; i += 1) {
    await page.keyboard.press('Tab');
    expect(await inside(), `Tab ke-${i + 1}`).toBe(true);
  }
  for (let i = 0; i < 4; i += 1) {
    await page.keyboard.press('Shift+Tab');
    expect(await inside(), `Shift+Tab ke-${i + 1}`).toBe(true);
  }
});

test('HP: sheet naik dari bawah, tingginya paling banyak 90% layar; seret jauh menutup, seret sedikit tidak', async ({ page }, info) => {
  test.skip(isDesktop(info), 'bottom sheet hanya di HP');
  await openPage(page);
  await openFirst(page);
  const view = page.viewportSize();
  const box = await dialog(page).boundingBox();
  expect(box.width).toBeGreaterThanOrEqual(view.width - 1);
  expect(Math.abs(box.y + box.height - view.height)).toBeLessThan(2);
  expect(box.height).toBeLessThanOrEqual(view.height * 0.9);
  const head = await dialog(page).locator('.sheet__head').boundingBox();
  const x = head.x + head.width / 2;
  const y = head.y + 14;
  // Seret sedikit: kembali ke tempatnya.
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x, y + 30, { steps: 6 });
  await page.mouse.up();
  await page.waitForTimeout(700);
  await expect(dialog(page)).toBeVisible();
  expect(Math.abs((await dialog(page).boundingBox()).y - box.y)).toBeLessThan(3);
  // Seret jauh: tertutup.
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x, y + 220, { steps: 10 });
  await page.mouse.up();
  await expect(dialog(page)).toHaveCount(0);
  await expect(rows(page).first()).toBeFocused();
});

test('desktop: sheet berupa modal di tengah, lebar paling banyak 600 px, tanpa grabber yang terlihat', async ({ page }, info) => {
  test.skip(!isDesktop(info), 'modal tengah hanya di desktop');
  await openPage(page);
  await openFirst(page);
  const view = page.viewportSize();
  const box = await dialog(page).boundingBox();
  expect(box.width).toBeLessThanOrEqual(600);
  expect(Math.abs(box.x + box.width / 2 - view.width / 2)).toBeLessThan(2);
  expect(Math.abs(box.y + box.height / 2 - view.height / 2)).toBeLessThan(40);
  await expect(dialog(page).locator('.sheet__grabber')).toBeHidden();
});

test('sheet berisi panjang: isinya digulir di dalam sheet, halaman di belakang diam', async ({ page }) => {
  await patchContent(page, (c) => {
    c.telko.experience[0].points = Array.from({ length: 40 }, (_, i) => ({ id: `Butir ${i + 1} yang cukup panjang untuk mengisi satu baris penuh`, en: `Point ${i + 1}, long enough to fill a whole line of text` }));
  });
  await openPage(page);
  await openFirst(page);
  const sheet = dialog(page);
  const view = page.viewportSize();
  const box = await sheet.boundingBox();
  expect(box.height).toBeLessThanOrEqual(view.height * 0.9);
  expect(box.y).toBeGreaterThanOrEqual(0);
  const pageBefore = await page.evaluate(() => window.scrollY);
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.wheel(0, 700);
  await expect.poll(() => sheet.evaluate((el) => el.scrollTop + (el.querySelector('.sheet__body')?.scrollTop ?? 0))).toBeGreaterThan(100);
  expect(await page.evaluate(() => window.scrollY)).toBe(pageBefore);
  // Butir terakhir bisa dicapai.
  await sheet.locator('li').last().scrollIntoViewIfNeeded();
  await expect(sheet.locator('li').last()).toBeInViewport();
  // Header tetap terlihat di atas isi yang digulir.
  await expect(sheet.locator('.sheet__title')).toBeInViewport();
});

test('membuka sheet tidak menggeser navigasi ke samping (lebar scrollbar digantikan)', async ({ page }) => {
  await openPage(page);
  await scrollToSection(page, 'riwayat');
  const pillX = async () => (await page.locator('.topbar__pill').boundingBox()).x;
  const before = await pillX();
  await rows(page).first().click();
  await expect(dialog(page)).toBeVisible();
  await page.waitForTimeout(600);
  expect(Math.abs((await pillX()) - before)).toBeLessThan(0.6);
  await page.keyboard.press('Escape');
  await expect(page.locator('html')).not.toHaveAttribute('data-sheet', /.*/, { timeout: 2000 });
  expect(Math.abs((await pillX()) - before)).toBeLessThan(0.6);
});

// Mode berganti lewat hash saat sheet terbuka.
test('mode berganti lewat hash saat sheet terbuka: sheet tertutup dan halaman tidak terkunci', async ({ page, consoleErrors }) => {
  await openPage(page);
  await openFirst(page);
  await page.evaluate(() => { location.hash = '#editor'; });
  await expect(page.locator('html')).toHaveAttribute('data-mode', 'editor');
  await expect(dialog(page)).toHaveCount(0);
  await expect(page.locator('html')).not.toHaveAttribute('data-sheet', /.*/, { timeout: 2000 });
  expect(await page.locator('main#isi').evaluate((el) => el.inert)).toBe(false);
  expect(await mainScale(page)).toBe(1);
  expect(await page.locator('main#isi').evaluate((el) => getComputedStyle(el).clipPath)).toBe('none');
  await expect(page.locator('#beranda h1')).toBeInViewport();
  // Halaman bisa digulir lagi.
  await page.mouse.move(200, 300);
  await page.mouse.wheel(0, 500);
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(100);
  expect(consoleErrors).toEqual([]);
});

test('lanskap HP (844×390): sheet muat di layar dan tombol tutupnya terjangkau', async ({ browser }) => {
  const context = await browser.newContext({ viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true });
  const page = await context.newPage();
  await openPage(page);
  await openFirst(page);
  const box = await dialog(page).boundingBox();
  expect(box.y).toBeGreaterThanOrEqual(0);
  expect(box.y + box.height).toBeLessThanOrEqual(391);
  await expect(dialog(page).locator('button.sheet__close')).toBeInViewport();
  await dialog(page).locator('button.sheet__close').click();
  await expect(dialog(page)).toHaveCount(0);
  await context.close();
});

test('animasi dikurangi: sheet tetap bisa dibuka dan ditutup', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await openPage(page);
  await scrollToSection(page, 'riwayat');
  await rows(page).first().click();
  await expect(dialog(page)).toBeVisible();
  await expect(dialog(page)).toBeInViewport();
  await page.keyboard.press('Escape');
  await expect(dialog(page)).toHaveCount(0);
});

// ---------- Dari pengalaman ke proyeknya ----------

test('"See the project" di sheet magang berpindah ke sheet proyek drone; menutupnya mengembalikan fokus ke baris awal', async ({ page }) => {
  await openPage(page);
  await openFirst(page);
  const drone = content.telko.projects.find((project) => project.id === internship.project);
  await dialog(page).getByRole('button', { name: content.ui.seeProject.en }).click();
  await expect(dialog(page)).toHaveCount(1);
  await expect(dialog(page)).toHaveAccessibleName(drone.title.en);
  await expect(page.locator('html')).toHaveAttribute('data-sheet', 'open');
  await page.keyboard.press('Escape');
  await expect(dialog(page)).toHaveCount(0);
  await expect(rows(page).first()).toBeFocused();
});

test('pengalaman tanpa proyek terkait: tidak ada tombol ke proyek', async ({ page }) => {
  await openPage(page);
  await scrollToSection(page, 'riwayat');
  await rows(page).nth(1).click();
  await expect(dialog(page)).toBeVisible();
  await expect(dialog(page).getByRole('button', { name: content.ui.seeProject.en })).toHaveCount(0);
});

// ---------- Sertifikat ----------

test('sertifikat tanpa tautan: baris biasa, bukan tombol', async ({ page }) => {
  await openPage(page);
  await expect(page.locator('#sertifikat li.cert')).toHaveCount(content.telko.certificates.length);
  await expect(page.locator('#sertifikat button')).toHaveCount(0);
});

test('sertifikat bertautan: barisnya menjadi tombol yang membuka sheet berisi tautannya', async ({ page }) => {
  await patchContent(page, (c) => { c.telko.certificates[0].link = 'https://contoh.id/sertifikat'; c.telko.certificates[0].year = 2025; });
  await openPage(page);
  await scrollToSection(page, 'tentang');
  const buttons = page.locator('#sertifikat button.cert');
  await expect(buttons).toHaveCount(1);
  await buttons.first().click();
  const sheet = dialog(page);
  await expect(sheet).toHaveAccessibleName(content.telko.certificates[0].name);
  await expect(sheet).toContainText('Cisco Networking Academy');
  await expect(sheet).toContainText('2025');
  const link = sheet.getByRole('link', { name: content.ui.certificateLink.en });
  await expect(link).toHaveAttribute('href', 'https://contoh.id/sertifikat');
  await expect(link).toHaveAttribute('target', '_blank');
  await expect(link).toHaveAttribute('rel', 'noopener');
  await page.keyboard.press('Escape');
  await expect(buttons.first()).toBeFocused();
});
