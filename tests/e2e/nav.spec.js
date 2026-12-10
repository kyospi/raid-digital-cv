import { test, expect, isDesktop, contrastOf, scrollToSection, openPage } from './fixtures.js';
import { content } from '../../src/content/content.js';

const topOf = (page, id) => page.evaluate((sectionId) => document.getElementById(sectionId).getBoundingClientRect().top, id);
const noOverflow = (page) => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);

test('desktop: satu pil di tengah atas berisi mode, enam tautan bagian, dan bahasa', async ({ page }, info) => {
  test.skip(!isDesktop(info), 'tata letak desktop');
  await openPage(page);
  const links = page.locator('#section-nav a.nav-link');
  await expect(links).toHaveCount(6);
  await expect(links).toHaveText(['Home', 'About', 'Skills', 'Experience', 'Projects', 'Contact']);
  for (const link of await links.all()) await expect(link).toBeVisible();
  await expect(page.locator('#tab-bar')).toBeHidden();
  await expect(page.locator('#nav-menu-toggle')).toHaveCount(0);
  // Pil berada di tengah dan memuat ketiga kelompok.
  const pill = await page.locator('.topbar__pill').boundingBox();
  expect(Math.abs(pill.x + pill.width / 2 - 720)).toBeLessThan(4);
  for (const id of ['#mode-toggle', '#section-nav', '#lang-toggle']) {
    const box = await page.locator(id).boundingBox();
    expect(box.x).toBeGreaterThanOrEqual(pill.x);
    expect(box.x + box.width).toBeLessThanOrEqual(pill.x + pill.width + 0.5);
  }
  // Kaca hanya di pil: blur 20px dengan saturasi.
  expect(await page.locator('.topbar__pill').evaluate((el) => getComputedStyle(el).backdropFilter)).toContain('blur(20px)');
});

test('desktop: klik tautan menggulir ke bagiannya dan penanda aktif ikut pindah', async ({ page }, info) => {
  test.skip(!isDesktop(info), 'tata letak desktop');
  await openPage(page);
  await expect(page.locator('#section-nav a[aria-current="true"]')).toHaveText('Home');
  await page.locator('#section-nav a', { hasText: 'Projects' }).click();
  await expect.poll(() => topOf(page, 'proyek'), { timeout: 2500 }).toBeLessThanOrEqual(120);
  expect(await topOf(page, 'proyek')).toBeGreaterThanOrEqual(-1);
  await expect(page.locator('#section-nav a[aria-current="true"]')).toHaveText('Projects');
  // Kapsul penanda ada tepat di belakang tautan aktif.
  const active = await page.locator('#section-nav a[aria-current="true"]').boundingBox();
  await expect.poll(async () => {
    const capsule = await page.locator('.nav-link__capsule').boundingBox();
    return Math.abs(capsule.x - active.x) + Math.abs(capsule.width - active.width);
  }).toBeLessThan(2);
  // Hash tetap milik mode.
  expect(await page.evaluate(() => location.hash)).not.toBe('#proyek');
});

test('HP: tab bar melayang berisi lima tab; menu drawer dan tautan atas tidak ada', async ({ page }, info) => {
  test.skip(isDesktop(info), 'tata letak HP');
  await openPage(page);
  const tabs = page.locator('#tab-bar a[data-tab]');
  await expect(tabs).toHaveCount(5);
  await expect(tabs).toHaveText(['Home', 'About', 'Experience', 'Projects', 'Contact']);
  await expect(page.locator('#section-nav')).toBeHidden();
  await expect(page.locator('#nav-menu-toggle')).toHaveCount(0);
  const view = page.viewportSize();
  for (const tab of await tabs.all()) {
    const box = await tab.boundingBox();
    expect(box.width).toBeGreaterThanOrEqual(44);
    expect(box.height).toBeGreaterThanOrEqual(44);
    expect(box.x).toBeGreaterThanOrEqual(0);
    expect(box.x + box.width).toBeLessThanOrEqual(view.width);
    expect(box.y + box.height).toBeLessThanOrEqual(view.height);
    await expect(tab.locator('svg')).toBeVisible();
  }
  // Melayang: ada jarak dari tepi bawah dan samping, sudutnya membulat penuh.
  const bar = await page.locator('#tab-bar').boundingBox();
  expect(view.height - (bar.y + bar.height)).toBeGreaterThanOrEqual(8);
  expect(bar.x).toBeGreaterThanOrEqual(8);
  expect(await page.locator('#tab-bar').evaluate((el) => getComputedStyle(el).backdropFilter)).toContain('blur(20px)');
});

test('HP: ketuk tab menggulir ke bagiannya; tab About tetap aktif saat Skill dibaca', async ({ page }, info) => {
  test.skip(isDesktop(info), 'tata letak HP');
  await openPage(page);
  await expect(page.locator('#tab-bar a[aria-current="true"]')).toHaveAttribute('data-tab', 'beranda');
  await page.locator('#tab-bar a[data-tab="proyek"]').click();
  await expect.poll(() => topOf(page, 'proyek'), { timeout: 2500 }).toBeLessThanOrEqual(140);
  await expect(page.locator('#tab-bar a[aria-current="true"]')).toHaveAttribute('data-tab', 'proyek');
  await scrollToSection(page, 'skill');
  await expect(page.locator('#tab-bar a[aria-current="true"]')).toHaveAttribute('data-tab', 'tentang');
  // Pil aktif ada di belakang tab yang aktif.
  const active = await page.locator('#tab-bar a[aria-current="true"]').boundingBox();
  await expect.poll(async () => {
    const pill = await page.locator('.tabbar__pill').boundingBox();
    return pill.x >= active.x - 1 && pill.x + pill.width <= active.x + active.width + 1;
  }).toBe(true);
});

test('HP: judul ringkas di bar atas muncul setelah hero lewat, dan bar menjadi kaca', async ({ page }, info) => {
  test.skip(isDesktop(info), 'tata letak HP');
  await openPage(page);
  const title = page.locator('.topbar__title');
  await expect(title).toHaveText('');
  await expect(page.locator('.topbar')).toHaveAttribute('data-scrolled', 'false');
  await scrollToSection(page, 'tentang');
  await expect(title).toHaveText('About');
  await expect(page.locator('.topbar')).toHaveAttribute('data-scrolled', 'true');
  await scrollToSection(page, 'skill');
  await expect(title).toHaveText('Skills');
});

test('pemilih mode: dua pilihan bertulisan, yang aktif tercentang; klik berganti mode', async ({ page }) => {
  await openPage(page);
  const group = page.locator('#mode-toggle');
  await expect(group).toHaveAttribute('role', 'radiogroup');
  await expect(group).toHaveAccessibleName('Mode');
  await expect(group.locator('[role="radio"]')).toHaveText(['Telco', 'Editor']);
  await expect(group.locator('[data-value="telko"]')).toHaveAttribute('aria-checked', 'true');
  await group.locator('[data-value="editor"]').click();
  await expect(page.locator('html')).toHaveAttribute('data-mode', 'editor');
  await expect(group.locator('[data-value="editor"]')).toHaveAttribute('aria-checked', 'true');
  await expect(group.locator('[data-value="telko"]')).toHaveAttribute('aria-checked', 'false');
  // Dua klik cepat berakhir di pilihan terakhir.
  await group.locator('[data-value="telko"]').click();
  await group.locator('[data-value="editor"]').click();
  await group.locator('[data-value="telko"]').click();
  await page.waitForTimeout(700);
  await expect(page.locator('html')).toHaveAttribute('data-mode', 'telko');
  expect(await page.evaluate(() => location.hash)).toBe('#telko');
});

test('keyboard: panah kanan di pemilih mode berpindah ke Editor dan fokus ikut', async ({ page }) => {
  await openPage(page);
  await page.locator('#mode-toggle [data-value="telko"]').focus();
  await page.keyboard.press('ArrowRight');
  await expect(page.locator('html')).toHaveAttribute('data-mode', 'editor');
  await expect(page.locator('#mode-toggle [data-value="editor"]')).toBeFocused();
  // Hanya pilihan aktif yang ikut urutan Tab.
  expect(await page.locator('#mode-toggle [role="radio"]').evaluateAll((els) => els.map((el) => el.tabIndex))).toEqual([-1, 0]);
});

test('mode Editor: tautan dan tab mengikuti bagian Editor', async ({ page }, info) => {
  await openPage(page, '/#editor');
  if (isDesktop(info)) {
    await expect(page.locator('#section-nav a.nav-link')).toHaveText(['Home', 'Showreel', 'Work', 'Studio', 'Tools', 'Contact']);
  } else {
    await expect(page.locator('#tab-bar a[data-tab]')).toHaveText(['Home', 'Work', 'Studio', 'Tools', 'Contact']);
  }
});

test('teks navigasi cukup kontras di kedua mode (≥ 4,5:1)', async ({ page }, info) => {
  for (const path of ['/', '/#editor']) {
    await openPage(page, path);
    const labels = isDesktop(info)
      ? page.locator('#section-nav a.nav-link, #mode-toggle .seg__label, #lang-toggle .seg__label')
      : page.locator('#tab-bar a[data-tab] span, #mode-toggle .seg__label, #lang-toggle .seg__label');
    expect(await labels.count()).toBeGreaterThanOrEqual(9);
    for (const label of await labels.all()) {
      expect(await contrastOf(label), `${path} ${await label.innerText()}`).toBeGreaterThanOrEqual(4.5);
    }
  }
});

test('tautan lewati ke isi tetap ada dan menjadi yang pertama saat Tab', async ({ page }) => {
  await openPage(page);
  await page.keyboard.press('Tab');
  await expect(page.locator('.skip-link')).toBeFocused();
  await expect(page.locator('.skip-link')).toHaveText(content.ui.skipLink.en);
});

// Layar sempit dan teks Indonesia yang lebih panjang.
test('layar 320 px, bahasa Indonesia: tanpa overflow, label tab muat di tabnya', async ({ browser }) => {
  const context = await browser.newContext({ viewport: { width: 320, height: 640 }, hasTouch: true, isMobile: true });
  const page = await context.newPage();
  await page.addInitScript(() => window.localStorage.setItem('portfolio.lang', 'id'));
  for (const path of ['/', '/#editor']) {
    await openPage(page, path);
    await expect(page.locator('html')).toHaveAttribute('lang', 'id');
    expect(await noOverflow(page)).toBe(0);
    await expect(page.locator('#tab-bar a[data-tab]')).toHaveCount(5);
    const misfits = await page.locator('#tab-bar a[data-tab]').evaluateAll((tabs) => tabs.map((tab) => {
      const box = tab.getBoundingClientRect();
      const label = tab.querySelector('span:last-child').getBoundingClientRect();
      const fits = label.left >= box.left - 0.5 && label.right <= box.right + 0.5 && label.width > 0;
      return fits ? null : `${tab.textContent} tab ${box.left.toFixed(1)}–${box.right.toFixed(1)} label ${label.left.toFixed(1)}–${label.right.toFixed(1)}`;
    }).filter(Boolean));
    expect(misfits, path).toEqual([]);
    // Pemilih mode dan bahasa seluruhnya di dalam layar.
    for (const id of ['#mode-toggle', '#lang-toggle']) {
      const box = await page.locator(id).boundingBox();
      expect(box.x).toBeGreaterThanOrEqual(0);
      expect(box.x + box.width).toBeLessThanOrEqual(320);
    }
  }
  await context.close();
});
