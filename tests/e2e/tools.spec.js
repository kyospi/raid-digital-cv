import { test, expect, isDesktop, patchContent, contrastOf, openPage, scrollToSection } from './fixtures.js';
import { content } from '../../src/content/content.js';

// Bagian "Tools I built" di mode Editor: alat buatan sendiri dengan video demo.
const { tools } = content.editor;
const { ui } = content;
const KIND = { blender: ui.toolKindBlender, 'after-effects': ui.toolKindAfterEffects, software: ui.toolKindSoftware };
const open = async (page) => {
  await openPage(page, '/#editor');
  await expect(page.locator('#alat')).toBeAttached();
  await scrollToSection(page, 'alat');
};
const panel = (page) => page.locator('#tool-panel');
const dialog = (page) => page.locator('[role="dialog"]');
const video = (page) => page.locator('#alat video');
const playing = (page) => video(page).evaluate((el) => !el.paused);
// Membawa jendela demo ke tengah layar tanpa keluar dari rentang gulir bagiannya (di HP
// demo berada di bawah keterangan; bila digulir terlalu jauh bagian berikutnya menutupinya).
const showDemo = (page) => page.evaluate(async () => {
  const section = document.getElementById('alat');
  const anchor = document.querySelector('[data-anchor-for="alat"]');
  const top = anchor.getBoundingClientRect().top + window.scrollY;
  const end = top + Math.max(0, section.offsetHeight - window.innerHeight);
  const frame = section.querySelector('.tool-demo');
  const inside = frame.getBoundingClientRect().top - section.getBoundingClientRect().top;
  const centred = top + inside - (window.innerHeight - frame.offsetHeight) / 2;
  window.scrollTo(0, Math.max(top, Math.min(centred, end)));
  await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
});

test('alat: judul, satu segmen per alat, dan alat pertama terpilih dengan keterangan ringkasnya', async ({ page }) => {
  await open(page);
  await expect(page.locator('#alat h2 .sr-only')).toHaveText(ui.toolsTitle.en);
  const list = page.locator('#alat [role="tablist"]');
  await expect(list).toHaveAccessibleName(ui.toolsPick.en);
  await expect(list.locator('[role="tab"]')).toHaveText(tools.map((tool) => tool.name));
  await expect(list.locator('[role="tab"]').first()).toHaveAttribute('aria-selected', 'true');
  const [first] = tools;
  await expect(panel(page)).toHaveAttribute('data-tool', first.id);
  await expect(panel(page)).toHaveAttribute('role', 'tabpanel');
  await expect(panel(page)).toHaveAttribute('aria-labelledby', `tool-tab-${first.id}`);
  await expect(panel(page).locator('h3')).toHaveText(first.name);
  await expect(panel(page)).toContainText(first.tagline.en);
  const tags = panel(page).locator('.tag');
  await expect(tags).toHaveText([KIND[first.kind].en, `v${first.version}`, ui.toolStatusDevelopment.en]);
  expect(await tags.count()).toBeLessThanOrEqual(3);
  // Butir dan catatan tidak ada di permukaan.
  for (const point of first.points) await expect(page.locator('#alat')).not.toContainText(point.en);
  await expect(page.locator('#alat')).not.toContainText(first.note.en);
});

test('alat: memilih segmen lain mengganti keterangan dan video; rekaman panel asli diberi tanda', async ({ page }) => {
  await open(page);
  await expect(video(page)).toHaveAttribute('src', tools[0].demo.src);
  await expect(page.locator('#alat .tool-demo__kind')).toHaveText(ui.toolDemoMixed.en);
  await page.locator('#alat [role="tab"]').nth(1).click();
  await expect(panel(page)).toHaveAttribute('data-tool', tools[1].id);
  await expect(panel(page).locator('h3')).toHaveText(tools[1].name);
  await expect(panel(page)).toContainText(tools[1].tagline.en);
  await expect(panel(page).locator('.tag')).toHaveText([KIND[tools[1].kind].en, `v${tools[1].version}`]);
  await expect(video(page)).toHaveAttribute('src', tools[1].demo.src);
  await expect(video(page)).toHaveAttribute('poster', tools[1].demo.poster);
  await expect(video(page)).toHaveAttribute('width', String(tools[1].demo.width));
  await expect(video(page)).toHaveAttribute('height', String(tools[1].demo.height));
  await expect(video(page)).toHaveAttribute('preload', 'none');
  await expect(page.locator('#alat .tool-demo__kind')).toHaveText(ui.toolDemoReal.en);
});

test('alat: segmen bisa dipindah dengan panah kiri dan kanan, dan berputar di ujungnya', async ({ page }) => {
  await open(page);
  const tabs = page.locator('#alat [role="tab"]');
  await tabs.first().focus();
  await page.keyboard.press('ArrowRight');
  await expect(tabs.nth(1)).toHaveAttribute('aria-selected', 'true');
  await expect(tabs.nth(1)).toBeFocused();
  await page.keyboard.press('ArrowLeft');
  await page.keyboard.press('ArrowLeft');
  await expect(tabs.last()).toHaveAttribute('aria-selected', 'true');
  await expect(panel(page)).toHaveAttribute('data-tool', tools[tools.length - 1].id);
});

test('alat: tombol Details membuka sheet berisi butir lengkap dan catatan', async ({ page }) => {
  await open(page);
  const [first] = tools;
  const button = page.locator('#tool-details');
  await expect(button).toHaveText(ui.detailsOpen.en);
  await button.click();
  await expect(dialog(page)).toHaveAccessibleName(first.name);
  await expect(dialog(page).locator('.sheet__eyebrow')).toHaveText(`${KIND[first.kind].en} · v${first.version}`);
  await expect(dialog(page).locator('.sheet__points li')).toHaveText(first.points.map((point) => point.en));
  await expect(dialog(page)).toContainText(first.note.en);
  await page.keyboard.press('Escape');
  await expect(dialog(page)).toHaveCount(0);
  await expect(button).toBeFocused();
  // Alat tanpa catatan: sheet-nya hanya memuat butir.
  await page.locator('#alat [role="tab"]').nth(2).click();
  await page.locator('#tool-details').click();
  await expect(dialog(page)).toHaveAccessibleName(tools[2].name);
  await expect(dialog(page).locator('.sheet__points li')).toHaveCount(tools[2].points.length);
});

test('alat: video demo berjalan saat terlihat dan berhenti saat ditinggalkan', async ({ page }) => {
  await open(page);
  await showDemo(page);
  await expect.poll(() => playing(page), { timeout: 8000 }).toBe(true);
  await page.evaluate(() => window.scrollTo(0, 0));
  await expect.poll(() => playing(page)).toBe(false);
});

test('alat: tombol jeda menghentikan video, tombol putar melanjutkannya', async ({ page }) => {
  await open(page);
  await showDemo(page);
  await expect.poll(() => playing(page), { timeout: 8000 }).toBe(true);
  const toggle = page.locator('#tool-demo-toggle');
  await expect(toggle).toHaveAccessibleName(ui.toolDemoPause.en);
  // Ukuran tata letak (bukan kotak di layar, yang ikut mengecil sepersekian piksel saat bagian digulir).
  expect(await toggle.evaluate((el) => Math.min(el.offsetWidth, el.offsetHeight))).toBeGreaterThanOrEqual(44);
  // Lewat keyboard: klik Playwright menggulir halaman lebih dulu, dan guliran halus membuat tombolnya "bergerak".
  await toggle.focus({ preventScroll: true });
  await page.keyboard.press('Enter');
  await expect.poll(() => playing(page)).toBe(false);
  await expect(toggle).toHaveAccessibleName(ui.toolDemoPlay.en);
  await page.keyboard.press('Enter');
  await expect.poll(() => playing(page), { timeout: 8000 }).toBe(true);
});

test('alat: bila animasi dikurangi, video menunggu sampai tombol putar ditekan', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await open(page);
  await showDemo(page);
  await page.waitForTimeout(800);
  expect(await playing(page)).toBe(false);
  await expect(page.locator('#tool-demo-toggle')).toHaveAccessibleName(ui.toolDemoPlay.en);
  await page.locator('#tool-demo-toggle').focus({ preventScroll: true });
  await page.keyboard.press('Enter');
  await expect.poll(() => playing(page), { timeout: 10000 }).toBe(true);
});

test('alat: tautan navigasi Tools membawa ke bagiannya', async ({ page }, info) => {
  await openPage(page, '/#editor');
  await page.locator(isDesktop(info) ? 'a.nav-link[href="#alat"]' : '#tab-bar a[data-tab="alat"]').click();
  await expect(page.locator('#alat h2')).toBeInViewport();
});

test('tanpa alat: bagian dan tautan navigasinya tidak ada', async ({ page }, info) => {
  await patchContent(page, (c) => { c.editor.tools = []; return c; });
  await openPage(page, '/#editor');
  await expect(page.locator('#kontak')).toBeAttached();
  await expect(page.locator('#alat')).toHaveCount(0);
  await expect(page.locator(isDesktop(info) ? 'a.nav-link[href="#alat"]' : '#tab-bar a[data-tab="alat"]')).toHaveCount(0);
});

test('satu alat saja: tanpa segmen, keterangannya tetap tampil', async ({ page }) => {
  await patchContent(page, (c) => { c.editor.tools = c.editor.tools.slice(0, 1); return c; });
  await open(page);
  await expect(page.locator('#alat [role="tablist"]')).toHaveCount(0);
  await expect(panel(page).locator('h3')).toHaveText(tools[0].name);
  await expect(panel(page)).not.toHaveAttribute('role', 'tabpanel');
  await expect(video(page)).toHaveCount(1);
});

test('alat di layar 320 px: tanpa scroll menyamping; segmen bisa digeser; video muat di layar', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await open(page);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
  await page.locator('#alat [role="tab"]').last().click();
  await expect(panel(page)).toHaveAttribute('data-tool', tools[tools.length - 1].id);
  await showDemo(page);
  const box = await page.locator('#alat .tool-demo__view :is(video, img)').boundingBox();
  expect(box.x).toBeGreaterThanOrEqual(0);
  expect(box.x + box.width).toBeLessThanOrEqual(320);
  expect(box.height).toBeLessThanOrEqual(640);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
});

test('alat (desktop): daftar alat di kiri, satu panel di kanan dengan layar demo berukuran sama untuk semua alat', async ({ page }, info) => {
  test.skip(!isDesktop(info), 'tata letak dua kolom hanya di desktop');
  await open(page);
  await scrollToSection(page, 'alat');
  await page.waitForTimeout(900);
  const list = await page.locator('#alat [role="tablist"]').boundingBox();
  const card = await panel(page).boundingBox();
  expect(card.x).toBeGreaterThanOrEqual(list.x + list.width - 1);
  // Tab tersusun tegak dan berikon, seperti di Skills.
  const tabs = await page.locator('#alat [role="tab"]').evaluateAll((els) => els.map((el) => Math.round(el.getBoundingClientRect().x)));
  expect(new Set(tabs).size).toBe(1);
  await expect(page.locator('#alat [role="tab"] svg')).toHaveCount(tools.length);
  const screens = [];
  for (let i = 0; i < tools.length; i += 1) {
    await page.locator('#alat [role="tab"]').nth(i).click();
    await expect(panel(page)).toHaveAttribute('data-tool', tools[i].id);
    await page.waitForTimeout(600);
    const screen = await page.locator('#alat .tool-screen').boundingBox();
    const media = await page.locator('#alat .tool-demo__view :is(video, img)').boundingBox();
    screens.push([Math.round(screen.x), Math.round(screen.y), Math.round(screen.width), Math.round(screen.height)]);
    // Demo muat utuh di dalam layarnya, dan layarnya di dalam panel.
    expect(media.y).toBeGreaterThanOrEqual(screen.y);
    expect(media.y + media.height).toBeLessThanOrEqual(screen.y + screen.height + 0.5);
    expect(media.x).toBeGreaterThanOrEqual(screen.x);
    expect(media.x + media.width).toBeLessThanOrEqual(screen.x + screen.width + 0.5);
    expect(screen.y + screen.height).toBeLessThanOrEqual(card.y + card.height);
    expect(card.y + card.height).toBeLessThanOrEqual(900);
  }
  expect(new Set(screens.map((box) => box.join(','))).size).toBe(1);
});

// Demo tidak ikut kursor (videonya ber-fps rendah, geseran membuatnya tampak patah-patah).
test('alat: jendela demo diam, tidak mengikuti kursor', async ({ page }, info) => {
  test.skip(!isDesktop(info), 'kursor hanya ada di desktop');
  await open(page);
  await showDemo(page);
  await expect(page.locator('#alat [data-parallax]')).toHaveCount(0);
  const at = () => page.locator('#alat .tool-demo').evaluate((el) => { const r = el.getBoundingClientRect(); return [r.x, r.y]; });
  await page.mouse.move(200, 200);
  await page.waitForTimeout(1600); // animasi masuk bagian ini selesai dulu
  const before = await at();
  await page.mouse.move(1400, 860);
  await page.waitForTimeout(900);
  const after = await at();
  expect(Math.abs(after[0] - before[0])).toBeLessThanOrEqual(0.5);
  expect(Math.abs(after[1] - before[1])).toBeLessThanOrEqual(0.5);
});

test('alat: teksnya kontras', async ({ page }) => {
  await open(page);
  await page.waitForTimeout(1200);
  for (const selector of ['#tool-panel h3', '#tool-panel .tool__tagline', '#tool-panel .tag', '.tool-demo__kind', '.seg__label', '#tool-details']) {
    for (const node of await page.locator(`#alat ${selector}`).all()) expect(await contrastOf(node), selector).toBeGreaterThanOrEqual(4.5);
  }
});

test('alat: KyoushviHub punya demo bergerak dengan keterangan bahwa jalannya ilustrasi', async ({ page }) => {
  const hub = tools.find((item) => item.id === 'kyoushvi-hub');
  expect(hub.demo.real).toBe(false);
  await openPage(page, '/#editor');
  await scrollToSection(page, 'alat');
  await page.locator('#tool-tab-kyoushvi-hub').click();
  await expect(page.locator('#tool-panel')).toHaveAttribute('data-tool', 'kyoushvi-hub');
  await expect(page.locator('#tool-panel .tool__name')).toHaveText('KyoushviHub');
  await expect(page.locator('#tool-panel .tool__tagline')).toHaveText(hub.tagline.en);
  await expect(video(page)).toHaveAttribute('src', hub.demo.src);
  await expect(video(page)).toHaveAttribute('poster', hub.demo.poster);
  await expect(page.locator('#tool-demo-toggle')).toHaveCount(1);
  await expect(page.locator('#alat .tool-demo__kind')).toHaveText(hub.demo.note.en);
  await showDemo(page);
  await expect.poll(() => playing(page), { timeout: 10000 }).toBe(true);
});

test('alat dengan demo berupa gambar: tangkapan layar tampil tanpa tombol putar', async ({ page }) => {
  await patchContent(page, (c) => {
    const [first] = c.editor.tools;
    first.demo = { image: first.demo.poster, width: first.demo.width, height: first.demo.height, real: true };
    return c;
  });
  await openPage(page, '/#editor');
  await scrollToSection(page, 'alat');
  const shot = page.locator('#alat .tool-demo img');
  await expect(shot).toHaveAttribute('src', tools[0].demo.poster);
  await expect.poll(() => shot.evaluate((el) => el.complete && el.naturalWidth > 0)).toBe(true);
  await expect(page.locator('#alat .tool-demo video, #tool-demo-toggle')).toHaveCount(0);
  await expect(page.locator('#alat .tool-demo__kind')).toHaveText(content.ui.toolDemoShot.en);
});

test('tab alat di HP: kolom sama lebar; ikon dan nama tiap tab mulai di jarak yang sama dari tepi kirinya', async ({ page }, info) => {
  test.skip(isDesktop(info), 'di desktop tab tersusun tegak');
  await open(page);
  await page.waitForTimeout(700);
  const cells = await page.locator('#alat [role="tab"]').evaluateAll((tabs) => tabs.map((tab) => {
    const box = tab.getBoundingClientRect();
    const icon = tab.querySelector('.seg__icon').getBoundingClientRect();
    return { left: Math.round(box.left), width: Math.round(box.width), icon: Math.round(icon.left - box.left) };
  }));
  expect([...new Set(cells.map((cell) => cell.width))], JSON.stringify(cells)).toHaveLength(1);
  expect(new Set(cells.map((cell) => cell.left)).size).toBe(2); // dua kolom di HP
  expect([...new Set(cells.map((cell) => cell.icon))], JSON.stringify(cells)).toHaveLength(1);
});

test('tab alat: sudut penanda pilihan sepusat dengan sudut daftarnya (radius dalam = radius luar - jarak tepi)', async ({ page }) => {
  await open(page);
  await page.waitForTimeout(700);
  const nest = await page.locator('#alat [role="tablist"]').evaluate((list) => {
    const thumb = list.querySelector('.seg__thumb');
    const outer = list.getBoundingClientRect();
    const inner = thumb.getBoundingClientRect();
    const radius = (el, box) => Math.round(Math.min(parseFloat(getComputedStyle(el).borderTopLeftRadius), box.height / 2));
    return { outer: radius(list, outer), inner: radius(thumb, inner), gap: Math.round(inner.top - outer.top) };
  });
  expect(nest.inner, JSON.stringify(nest)).toBe(nest.outer - nest.gap);
});

// Regresi: saat alat diganti teksnya naik-turun, pergantiannya kasar, dan ada tab yang terpotong.
test('ganti alat: semua tab utuh, dan letak judul, tab, kartu, tombol, serta keterangan demo tidak berubah', async ({ page }, info) => {
  await open(page);
  await scrollToSection(page, 'alat');
  await page.waitForTimeout(900);
  const list = page.locator('#alat [role="tablist"]');
  // Tidak ada tab yang terpotong atau harus digeser.
  expect(await list.evaluate((el) => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(1);
  const cut = await list.evaluate((el) => {
    const box = el.getBoundingClientRect();
    return [...el.querySelectorAll('[role="tab"]')].filter((tab) => { const r = tab.getBoundingClientRect(); return r.left < box.left - 0.5 || r.right > box.right + 0.5 || r.right > window.innerWidth; }).length;
  });
  expect(cut).toBe(0);
  const place = () => page.evaluate(() => {
    const top = (selector) => Math.round(document.querySelector(`#alat ${selector}`).getBoundingClientRect().top);
    const card = document.querySelector('#tool-panel').getBoundingClientRect();
    return { title: top('h2'), tabs: top('[role="tablist"]'), card: Math.round(card.top), cardHeight: Math.round(card.height), button: top('#tool-details'), name: top('.tool__name'), caption: top('.tool-demo__kind') - top('.tool-demo') }; // keterangan diukur dari jendela demonya, yang ikut kursor beberapa piksel
  });
  const first = await place();
  for (let i = 1; i < tools.length; i += 1) {
    await page.locator('#alat [role="tab"]').nth(i).click();
    // Selama pergantian, kartu tidak bergerak atau berubah ukuran.
    for (let step = 0; step < 6; step += 1) {
      await page.waitForTimeout(70);
      const now = await page.evaluate(() => { const r = document.querySelector('#tool-panel').getBoundingClientRect(); return [Math.round(r.top), Math.round(r.height)]; });
      expect(now, `${tools[i].id} langkah ${step}`).toEqual([first.card, first.cardHeight]);
    }
    await expect(panel(page).locator('.tool__name')).toHaveText(tools[i].name);
    await page.waitForTimeout(500);
    const now = await place();
    if (isDesktop(info)) expect(now, tools[i].id).toEqual(first);
    else expect({ ...now, caption: 0 }, tools[i].id).toEqual({ ...first, caption: 0 }); // di HP tinggi demo mengikuti bentuk videonya
  }
});

// Regresi: ada seperti garis putih di sekitar demo. Sumbernya garis tepi jendela yang ikut
// terekam di tepi video (KyoushviHub) dan garis tipis di bingkainya.
test('demo alat: tanpa garis terang di tepi gambar maupun di bingkainya', async ({ page }) => {
  await open(page);
  await scrollToSection(page, 'alat');
  for (const tool of tools) {
    const edges = await page.evaluate(async (src) => {
      const img = new Image();
      img.src = src;
      await img.decode();
      const canvas = document.createElement('canvas');
      canvas.width = img.naturalWidth; canvas.height = img.naturalHeight;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(img, 0, 0);
      const mean = (x, y, w, h) => { const { data } = ctx.getImageData(x, y, w, h); let sum = 0; for (let i = 0; i < data.length; i += 4) sum += (data[i] + data[i + 1] + data[i + 2]) / 3; return sum / (data.length / 4); };
      const { width: w, height: h } = canvas;
      return [
        mean(0, 0, 1, h) - mean(4, 0, 1, h),
        mean(w - 1, 0, 1, h) - mean(w - 5, 0, 1, h),
        mean(0, 0, w, 1) - mean(0, 4, w, 1),
        mean(0, h - 1, w, 1) - mean(0, h - 5, w, 1),
      ];
    }, tool.demo.poster);
    for (const diff of edges) expect(diff, `${tool.id}: tepi poster lebih terang dari bagian dalamnya`).toBeLessThanOrEqual(12);
  }
  const shadows = await page.evaluate(() => ['.tool-screen', '.tool-demo__frame'].map((selector) => getComputedStyle(document.querySelector(`#alat ${selector}`)).boxShadow));
  for (const shadow of shadows) expect(shadow).not.toMatch(/0px 0px 0px 1px/);
});
