import { test, expect, isDesktop, scrollToSection, contrastOf, openPage } from './fixtures.js';
import { content } from '../../src/content/content.js';

const email = content.contacts.find((c) => c.platform === 'email').url.replace('mailto:', '');

test('kontak Telko: judul, daftar dua baris (email dan GitHub) dengan nama akunnya, dan CV', async ({ page }) => {
  await openPage(page);
  const section = page.locator('#kontak');
  await expect(section.locator('h2')).toHaveText(content.ui.contactTitle.en);
  const rows = section.locator('a.glist__row[data-platform]');
  await expect(rows).toHaveCount(2);
  expect(await rows.evaluateAll((els) => els.map((el) => [el.dataset.platform, el.getAttribute('href')])))
    .toEqual(content.contacts.filter((c) => !c.modes).map((c) => [c.platform, c.url]));
  // TikTok dan Instagram hanya tampil di mode Editor.
  await expect(section.locator('[data-platform="tiktok"], [data-platform="instagram"]')).toHaveCount(0);
  await expect(rows.nth(0)).toContainText('Email');
  await expect(rows.nth(0)).toContainText(email);
  await expect(rows.nth(1)).toContainText('@kyospi');
  // Tautan web dibuka di tab baru dengan aman; email memakai perilaku bawaan.
  await expect(rows.nth(0)).not.toHaveAttribute('target', /.*/);
  for (const i of [1]) {
    await expect(rows.nth(i)).toHaveAttribute('target', '_blank');
    await expect(rows.nth(i)).toHaveAttribute('rel', 'noopener');
  }
  await expect(section.locator('[data-cta="cv"]')).toHaveAttribute('href', '/cv-raid-en.pdf');
  // Tanpa tombol "See the Editor side" ; pindah mode lewat bar atas.
  await expect(section.locator('#mode-jump')).toHaveCount(0);
  await expect(section).not.toContainText('Editor side');
  // Tanpa baris hak cipta.
  await expect(section.locator('.site-foot')).toHaveCount(0);
  expect(await section.innerText()).not.toContain('©');
});

test('kontak: tombol salin di baris email menyalin alamat dan memunculkan toast', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await openPage(page);
  await scrollToSection(page, 'kontak');
  const copy = page.locator('#kontak [data-copy-email]');
  await expect(copy).toHaveAccessibleName(content.ui.copyEmail.en);
  const box = await copy.boundingBox();
  expect(Math.min(box.width, box.height)).toBeGreaterThanOrEqual(44);
  await copy.click();
  await expect(page.locator('#toast')).toHaveText(content.ui.toastCopied.en);
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(email);
});

test('kontak Editor: judul dan daftar kontak saja; tanpa unduhan CV dan tanpa tombol pindah mode', async ({ page }) => {
  await openPage(page, '/#editor');
  await scrollToSection(page, 'kontak');
  const section = page.locator('#kontak');
  await expect(section.locator('h2')).toHaveText(content.ui.closingTitle.en);
  await expect(section.locator('a.glist__row[data-platform]')).toHaveCount(4);
  await expect(section.locator('a[href$=".pdf"]')).toHaveCount(0);
  // Tanpa tombol "See the Telco side"; pindah mode lewat bar atas.
  await expect(section.locator('#mode-jump')).toHaveCount(0);
  await expect(section).not.toContainText('Telco side');
  await expect(section.locator('.contact__intro button')).toHaveCount(0);
});

test('kontak: baris cukup tinggi untuk jari, teksnya kontras, dan tidak tertutup tab bar', async ({ page }, info) => {
  for (const path of ['/', '/#editor']) {
    await openPage(page, path);
    await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
    await page.waitForTimeout(300);
    const rows = page.locator('#kontak a.glist__row[data-platform]');
    for (const row of await rows.all()) {
      const box = await row.boundingBox();
      expect(box.height).toBeGreaterThanOrEqual(56);
      expect(await contrastOf(row.locator('.glist__title'))).toBeGreaterThanOrEqual(4.5);
      expect(await contrastOf(row.locator('.glist__subtitle'))).toBeGreaterThanOrEqual(4.5);
    }
    if (!isDesktop(info)) {
      const bar = await page.locator('#tab-bar').boundingBox();
      const last = await rows.last().boundingBox();
      expect(last.y + last.height, path).toBeLessThanOrEqual(bar.y);
    }
  }
});

test('kontak: bahasa Indonesia', async ({ page }) => {
  await page.addInitScript(() => window.localStorage.setItem('portfolio.lang', 'id'));
  await openPage(page);
  const section = page.locator('#kontak');
  await expect(section.locator('h2')).toHaveText(content.ui.contactTitle.id);
  await expect(section.locator('[data-cta="cv"]')).toHaveAttribute('href', '/cv-raid-id.pdf');
  await expect(section.locator('[data-copy-email]')).toHaveAccessibleName(content.ui.copyEmail.id);
});

test('tahun berganti setelah situs dibangun: halaman tetap hidup tanpa error; tidak ada baris hak cipta di kedua mode', async ({ page, consoleErrors }) => {
  await page.clock.install({ time: new Date('2027-03-01T10:00:00Z') });
  for (const path of ['/', '/#editor']) {
    await openPage(page, path);
    expect(await page.locator('body').innerText()).not.toContain('©');
  }
  expect(consoleErrors).toEqual([]);
});

test('kontak Editor: alamat email khusus Editor, di daftar dan di tombol salin', async ({ page, context }) => {
  const editorMail = content.contacts.find((c) => c.platform === 'email').editorUrl.replace('mailto:', '');
  expect(editorMail).toBe('kyoushvicontact@gmail.com');
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await openPage(page, '/#editor');
  const row = page.locator('#kontak a.glist__row[data-platform="email"]');
  await expect(row).toHaveAttribute('href', `mailto:${editorMail}`);
  await expect(row).toContainText(editorMail);
  await expect(page.locator('#kontak')).not.toContainText(email);
  await page.locator('#copy-email').click();
  await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toBe(editorMail);
});

// Alamat email yang tidak muat sebaris dipatah tepat sebelum "@", bukan di tengah kata.
test('kontak Editor di layar sempit: email dipatah sebelum "@", tidak di tengah nama domain', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await openPage(page, '/#editor');
  await scrollToSection(page, 'kontak');
  const lines = await page.locator('#kontak [data-platform="email"] .glist__subtitle').evaluate((el) => {
    const tops = [];
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      for (let i = 0; i < node.length; i += 1) {
        const range = document.createRange();
        range.setStart(node, i);
        range.setEnd(node, i + 1);
        tops.push([node.data[i], Math.round(range.getBoundingClientRect().top)]);
      }
    }
    const rows = [];
    for (const [char, top] of tops) {
      if (!rows.length || rows[rows.length - 1].top !== top) rows.push({ top, text: '' });
      rows[rows.length - 1].text += char;
    }
    return rows.map((row) => row.text);
  });
  expect(lines.join('')).toBe(content.contacts.find((c) => c.platform === 'email').editorUrl.replace('mailto:', ''));
  expect(lines.length).toBeLessThanOrEqual(2);
  if (lines.length === 2) expect(lines[1].startsWith('@'), JSON.stringify(lines)).toBe(true);
});
