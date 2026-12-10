import { test, expect, isDesktop, patchContent, contrastOf, openPage } from './fixtures.js';
import { content } from '../../src/content/content.js';

const squash = (s) => s.replace(/\s+/g, '');
const email = content.contacts.find((c) => c.platform === 'email').url.replace('mailto:', '');

test('hero Telko: nama lengkap, peran, satu kalimat, dan dua tombol', async ({ page }) => {
  await openPage(page);
  const hero = page.locator('#beranda');
  await expect(hero.locator('h1')).toHaveCount(1);
  expect(squash(await hero.locator('h1').innerText())).toContain(squash(content.profile.name));
  await expect(hero.locator('.hero__eyebrow')).toHaveText(content.hero.hello.en);
  await expect(hero.locator('[data-hero-role]')).toHaveText(content.profile.roles.telko.en);
  await expect(hero.locator('[data-hero-lead]')).toHaveText(content.profile.tagline.telko.en);
  const primary = hero.locator('[data-cta="primary"]');
  await expect(primary).toHaveText(content.hero.cta.cv.en);
  await expect(primary).toHaveAttribute('href', '/cv-raid-en.pdf');
  await expect(primary).toHaveAttribute('download', '');
  await expect(hero.locator('#copy-email')).toHaveText(content.ui.copyEmail.en);
  await expect(hero.locator('[data-portrait]')).toHaveAttribute('data-costume', 'telko');
});

test('hero Editor: nama panggung, tombol ke karya, tanpa tautan CV', async ({ page }) => {
  await openPage(page, '/#editor');
  const hero = page.locator('#beranda');
  await expect(hero.locator('h1')).toHaveText(content.profile.alias);
  await expect(hero.locator('.hero__eyebrow')).toHaveText(content.hero.knownAs.en);
  expect(await hero.innerText()).not.toContain(content.profile.name);
  await expect(hero.locator('[data-hero-lead]')).toHaveText(content.profile.tagline.editor.en);
  await expect(hero.locator('[data-cta="primary"]')).toHaveText(content.hero.cta.works.en);
  await expect(hero.locator('a[href$=".pdf"]')).toHaveCount(0);
  await expect(hero.locator('#copy-email')).toBeVisible();
  await expect(hero.locator('[data-portrait]')).toHaveAttribute('data-costume', 'editor');
  await hero.locator('[data-cta="primary"]').click();
  await expect.poll(() => page.evaluate(() => {
    const mark = document.querySelector('[data-anchor-for="karya"]') ?? document.getElementById('karya');
    return Math.round(mark.getBoundingClientRect().top);
  }), { timeout: 3000 }).toBeLessThanOrEqual(140);
});

test('hero bersih: tanpa pola, titik hias, ikon sosial, atau petunjuk gulir; hanya foto yang mengikuti kursor', async ({ page }) => {
  for (const path of ['/', '/#editor']) {
    await openPage(page, path);
    const hero = page.locator('#beranda');
    await expect(hero.locator('.hero__net, .hero__brush, .hero__dot, .hero__guides, .hero__social, .hero__scroll')).toHaveCount(0);
    await expect(hero.locator('[data-parallax]')).toHaveCount(1);
    await expect(hero.locator('.hero__figure[data-parallax]')).toHaveCount(1);
  }
});

test('hero muat dalam satu layar, foto di kanan nama (desktop) atau di bawah teks (HP)', async ({ page }, info) => {
  for (const path of ['/', '/#editor']) {
    await openPage(page, path);
    const view = page.viewportSize();
    const hero = await page.locator('#beranda').boundingBox();
    expect(hero.height).toBeLessThanOrEqual(view.height + 1);
    const name = await page.locator('#beranda h1').boundingBox();
    const portrait = await page.locator('#beranda [data-portrait]').boundingBox();
    if (isDesktop(info)) expect(portrait.x).toBeGreaterThan(name.x + name.width / 2);
    else expect(portrait.y).toBeGreaterThan(name.y + name.height);
    expect(portrait.height).toBeGreaterThanOrEqual(150);
    // Tombol tidak tertutup tab bar di HP.
    if (!isDesktop(info)) {
      const bar = await page.locator('#tab-bar').boundingBox();
      const button = await page.locator('#copy-email').boundingBox();
      expect(button.y + button.height).toBeLessThanOrEqual(bar.y);
    }
  }
});

for (const mode of ['telko', 'editor']) {
  test(`hero ${mode}: layar 320 px tanpa scroll menyamping, teks dan tombol cukup kontras`, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    await openPage(page, `/#${mode}`);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
    for (const selector of ['.hero__eyebrow', 'h1', '.hero__first', '[data-hero-role]', '[data-hero-lead]', '[data-cta="primary"]', '#copy-email']) {
      expect(await contrastOf(page.locator(`#beranda ${selector}`).first()), selector).toBeGreaterThanOrEqual(4.5);
    }
  });
}

test('salin email: alamat masuk clipboard dan toast muncul lalu hilang', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await openPage(page);
  const toast = page.locator('#toast');
  await expect(toast).toHaveAttribute('role', 'status');
  await expect(toast).toHaveAttribute('aria-live', 'polite');
  await expect(toast).toHaveText('');
  await page.locator('#copy-email').click();
  await expect(toast).toHaveText(content.ui.toastCopied.en);
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(email);
  // Toast turun dari atas lalu diam di dalam layar, di bagian atas.
  const pillTop = async () => (await page.locator('#toast .toast__pill').boundingBox())?.y ?? -1;
  await expect.poll(pillTop).toBeGreaterThanOrEqual(8);
  expect(await pillTop()).toBeLessThan(120);
  await expect(toast).toHaveText('', { timeout: 4000 });
});

// Clipboard ditolak atau tidak tersedia.
test('salin email saat clipboard ditolak: tidak mengaku disalin, membuka aplikasi email, tanpa error', async ({ page, consoleErrors }) => {
  await page.addInitScript(() => {
    window.__opened = [];
    window.open = (url, target) => { window.__opened.push([String(url), target]); return null; };
    Object.defineProperty(navigator, 'clipboard', { value: { writeText: () => Promise.reject(new DOMException('ditolak', 'NotAllowedError')) }, configurable: true });
  });
  await openPage(page);
  await page.locator('#copy-email').click();
  await expect.poll(() => page.evaluate(() => window.__opened)).toEqual([[`mailto:${email}`, '_self']]);
  await expect(page.locator('#toast')).toHaveText('');
  expect(consoleErrors).toEqual([]);
});

test('salin email tanpa clipboard sama sekali (konteks tidak aman): tetap membuka aplikasi email', async ({ page, consoleErrors }) => {
  await page.addInitScript(() => {
    window.__opened = [];
    window.open = (url, target) => { window.__opened.push([String(url), target]); return null; };
    Object.defineProperty(navigator, 'clipboard', { value: undefined, configurable: true });
  });
  await openPage(page);
  await page.locator('#copy-email').click();
  await expect.poll(() => page.evaluate(() => window.__opened.length)).toBe(1);
  expect(consoleErrors).toEqual([]);
});

test('tanpa kontak email: tombol salin tidak ditampilkan', async ({ page }) => {
  await patchContent(page, (c) => { c.contacts = c.contacts.filter((item) => item.platform !== 'email'); });
  await openPage(page);
  await expect(page.locator('#kontak .glist__row')).toHaveCount(1);
  await expect(page.locator('#copy-email')).toHaveCount(0);
  await expect(page.locator('[data-copy-email]')).toHaveCount(0);
});

test('tanpa foto: siluet pengganti tampil tanpa tulisan keterangan', async ({ page }) => {
  await patchContent(page, (c) => { c.profile.photo.telko = null; });
  await openPage(page);
  const portrait = page.locator('#beranda [data-portrait]');
  await expect(portrait.locator('svg[data-standin]')).toBeVisible();
  expect((await portrait.innerText()).trim()).toBe('');
});

test('foto asli: gambar tampil dengan teks alternatif', async ({ page }) => {
  await patchContent(page, (c) => { c.profile.photo.telko = '/assets/poster/work-1.jpg'; });
  await openPage(page);
  const img = page.locator('#beranda [data-portrait] img');
  await expect(img).toBeVisible();
  await expect(img).toHaveAttribute('alt', content.ui.photoAltTelko.en);
});

// Foto potongan (tanpa latar) tidak boleh terpotong di kepala, apa pun bentuk kartunya:
// kartu hero hampir persegi di HP, pipih di HP kecil, dan 4:5 di desktop.
for (const size of [null, { width: 320, height: 568 }, { width: 844, height: 390 }]) {
  test(`foto Telko${size ? ` ${size.width}×${size.height}` : ''}: termuat, kepala utuh, menempel ke dasar kartu`, async ({ page }) => {
    if (size) await page.setViewportSize(size);
    await openPage(page);
    const img = page.locator('#beranda [data-portrait] img');
    await expect(img).toHaveAttribute('src', content.profile.photo.telko);
    await expect(img).toHaveAttribute('alt', content.ui.photoAltTelko.en);
    await expect.poll(() => img.evaluate((el) => el.complete && el.naturalWidth > 0)).toBe(true);
    const m = await img.evaluate((el) => {
      const card = el.closest('.hero__figure').getBoundingClientRect();
      const box = el.getBoundingClientRect();
      return {
        ratio: box.width / box.height,
        natural: el.naturalWidth / el.naturalHeight,
        top: box.top - card.top,
        visible: (Math.min(box.bottom, card.bottom) - box.top) / box.height,
        gapBelow: card.bottom - box.bottom,
        offCentre: Math.abs((box.left + box.right) / 2 - (card.left + card.right) / 2),
        fit: getComputedStyle(el).objectFit,
      };
    });
    // Gambar tampil dengan perbandingan aslinya (bukan dipotong object-fit).
    expect(Math.abs(m.ratio - m.natural)).toBeLessThan(0.01);
    // Puncak kepala tidak terpotong, dan paling sedikit kepala sampai kerah (62%) terlihat.
    expect(m.top).toBeGreaterThanOrEqual(-0.5);
    expect(m.visible).toBeGreaterThanOrEqual(0.61);
    // Potongan bawah foto tidak menggantung di tengah kartu.
    expect(m.gapBelow).toBeLessThanOrEqual(1);
    expect(m.offCentre).toBeLessThanOrEqual(1);
  });
}

test('tanpa JavaScript: judul hero dan isi tetap terlihat', async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto('/');
  const visible = (selector) => page.locator(selector).first().evaluate((el) => {
    let opacity = 1;
    for (let node = el; node; node = node.parentElement) opacity *= Number(getComputedStyle(node).opacity);
    return opacity === 1 && getComputedStyle(el).visibility === 'visible';
  });
  // Teks hero memudar masuk lewat animasi CSS (jalan juga tanpa JavaScript); tunggu sampai selesai.
  await expect.poll(() => visible('#beranda h1'), { timeout: 4000 }).toBe(true);
  await expect.poll(() => visible('#beranda [data-cta="primary"]'), { timeout: 4000 }).toBe(true);
  expect(await visible('#kontak h2')).toBe(true);
  expect(await visible('#kontak .glist__row')).toBe(true);
  await context.close();
});

test('animasi dikurangi: hero langsung terlihat dan foto tidak mengikuti kursor', async ({ page }, info) => {
  test.skip(!isDesktop(info), 'kursor hanya ada di desktop');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await openPage(page);
  await expect(page.locator('#beranda h1')).toBeVisible();
  const figure = page.locator('#beranda .hero__figure');
  const before = await figure.evaluate((el) => getComputedStyle(el).transform);
  await page.mouse.move(1300, 800);
  await page.waitForTimeout(500);
  expect(await figure.evaluate((el) => getComputedStyle(el).transform)).toBe(before);
});

test('parallax halus: foto hero bergeser sedikit mengikuti kursor, paling jauh 10 px', async ({ page }, info) => {
  test.skip(!isDesktop(info), 'kursor hanya ada di desktop');
  await openPage(page);
  const figure = page.locator('#beranda .hero__figure');
  const offset = () => figure.evaluate((el) => { const m = new DOMMatrix(getComputedStyle(el).transform); return [m.m41, m.m42]; });
  await page.mouse.move(720, 450);
  await page.waitForTimeout(700);
  const [cx] = await offset();
  await page.mouse.move(1439, 899);
  await page.waitForTimeout(900);
  const [x, y] = await offset();
  expect(x - cx).toBeGreaterThan(3);
  expect(Math.abs(x)).toBeLessThanOrEqual(10.5);
  expect(Math.abs(y)).toBeLessThanOrEqual(10.5);
});

test('hero Editor: statistik bulanan TikTok dengan angkanya; hero Telko tanpa statistik', async ({ page }) => {
  const { stats } = content.editor;
  expect(stats.items.map((item) => [item.id, item.value.en])).toEqual([['views', '2.5M'], ['likes', '122.8K'], ['shares', '9.6K']]);
  await openPage(page, '/#editor');
  const groups = page.locator('#beranda .hero__stats dl > div');
  await expect(groups).toHaveCount(stats.items.length);
  for (const [i, item] of stats.items.entries()) {
    await expect(groups.nth(i).locator('dt')).toHaveText(item.label.en);
    await expect(groups.nth(i).locator('dd')).toHaveText(item.value.en);
  }
  await expect(page.locator('#beranda .hero__stats-note')).toHaveText(stats.period.en);
  await expect(page.locator('#beranda .hero__stats dl > div').first()).toBeInViewport();
  await openPage(page, '/');
  await expect(page.locator('#beranda .hero__stats')).toHaveCount(0);
});

test('foto Telko (desktop): besar, tanpa kartu, berdiri di dasar hero, dan satu warna', async ({ page }, info) => {
  test.skip(!isDesktop(info), 'tata letak foto besar hanya di desktop');
  await openPage(page);
  const img = page.locator('#beranda [data-portrait] img');
  await expect.poll(() => img.evaluate((el) => el.complete && el.naturalWidth > 0)).toBe(true);
  await page.mouse.move(720, 450);
  await page.waitForTimeout(900);
  const m = await page.locator('#beranda .hero__figure').evaluate((el) => {
    const box = el.getBoundingClientRect();
    const hero = document.getElementById('beranda').getBoundingClientRect();
    return { height: box.height, gap: hero.bottom - box.bottom, view: window.innerHeight, bg: getComputedStyle(el).backgroundColor };
  });
  expect(m.height).toBeGreaterThanOrEqual(m.view * 0.72);
  expect(Math.abs(m.gap)).toBeLessThanOrEqual(1);
  expect(m.bg).toBe('rgba(0, 0, 0, 0)');
  // Satu warna: tiap piksel foto nyaris abu-abu (selisih antar kanal kecil).
  const spread = await img.evaluate((el) => {
    const canvas = document.createElement('canvas');
    canvas.width = 120; canvas.height = 150;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(el, 0, 0, 120, 150);
    const { data } = ctx.getImageData(0, 0, 120, 150);
    let worst = 0; let solid = 0;
    for (let i = 0; i < data.length; i += 4) {
      if (data[i + 3] < 250) continue;
      solid += 1;
      worst = Math.max(worst, Math.max(data[i], data[i + 1], data[i + 2]) - Math.min(data[i], data[i + 1], data[i + 2]));
    }
    return { worst, solid };
  });
  expect(spread.solid).toBeGreaterThan(3000);
  expect(spread.worst).toBeLessThanOrEqual(14);
});

test('foto Editor: terpasang, hitam-putih dengan modul kamera HP berwarna oranye, dan (di desktop) besar tanpa kartu', async ({ page }, info) => {
  expect(content.profile.photo.editor).toBeTruthy();
  await openPage(page, '/#editor');
  const img = page.locator('#beranda [data-portrait] img');
  await expect(img).toHaveAttribute('src', content.profile.photo.editor);
  await expect(img).toHaveAttribute('alt', content.ui.photoAltEditor.en);
  await expect.poll(() => img.evaluate((el) => el.complete && el.naturalWidth > 0)).toBe(true);
  await expect(page.locator('#beranda svg[data-standin]')).toHaveCount(0);
  // Hitam-putih, dengan satu pengecualian yang disengaja: modul kamera HP berwarna oranye
  // (senada warna aksen). Bagian tergelapnya hitam seperti latar halaman.
  const tone = await img.evaluate((el) => {
    const W = 240; const H = 300;
    const canvas = document.createElement('canvas');
    canvas.width = W; canvas.height = H;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(el, 0, 0, W, H);
    const { data } = ctx.getImageData(0, 0, W, H);
    let solid = 0; let darkest = 255; const coloured = [];
    for (let i = 0; i < data.length; i += 4) {
      if (data[i + 3] < 250) continue;
      solid += 1;
      darkest = Math.min(darkest, data[i]);
      const spread = Math.max(data[i], data[i + 1], data[i + 2]) - Math.min(data[i], data[i + 1], data[i + 2]);
      if (spread > 14) coloured.push({ x: ((i / 4) % W) / W, y: Math.floor(i / 4 / W) / H, orange: data[i] > data[i + 1] + 10 && data[i + 1] > data[i + 2] });
    }
    const xs = coloured.map((p) => p.x); const ys = coloured.map((p) => p.y);
    return { solid, darkest, count: coloured.length, orange: coloured.filter((p) => p.orange).length, box: coloured.length ? [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)] : null };
  });
  expect(tone.solid).toBeGreaterThan(12000);
  expect(tone.darkest).toBeLessThanOrEqual(12);
  // Ada bagian berwarna, semuanya oranye, kecil (di bawah 3% foto), dan berkumpul di HP.
  expect(tone.count).toBeGreaterThan(60);
  expect(tone.orange / tone.count).toBeGreaterThan(0.95);
  expect(tone.count / tone.solid).toBeLessThan(0.03);
  expect(tone.box[2] - tone.box[0]).toBeLessThan(0.16);
  expect(tone.box[3] - tone.box[1]).toBeLessThan(0.1);
  if (!isDesktop(info)) return;
  await page.mouse.move(720, 450);
  await page.waitForTimeout(900);
  const m = await page.locator('#beranda .hero__figure').evaluate((el) => {
    const box = el.getBoundingClientRect();
    const hero = document.getElementById('beranda').getBoundingClientRect();
    return { height: box.height, gap: hero.bottom - box.bottom, view: window.innerHeight, bg: getComputedStyle(el).backgroundColor, disc: getComputedStyle(el, '::before').backgroundImage };
  });
  expect(m.height).toBeGreaterThanOrEqual(m.view * 0.72);
  expect(Math.abs(m.gap)).toBeLessThanOrEqual(1);
  expect(m.bg).toBe('rgba(0, 0, 0, 0)');
  // Lingkaran di belakangnya senada latar (abu sangat gelap), bukan warna aksen.
  expect(m.disc).not.toMatch(/255, (90|106), (38|58)/);
});

// Regresi: setelah pindah mode foto hero tidak ikut berganti, dan transisi di hero kurang halus.
// Foto mode lain baru diunduh saat mode diganti; selama itu foto lama tetap tampil di halaman baru.
test('ganti mode: foto mode tujuan sudah siap sebelum diperlukan dan langsung tampil, tanpa animasi masuk ulang', async ({ page }) => {
  // Jaringan lambat: tiap foto hero baru tiba setelah 1,2 detik.
  await page.route('**/assets/img/raid-*.webp', async (route) => {
    await new Promise((done) => setTimeout(done, 1200));
    await route.continue();
  });
  await openPage(page);
  const live = () => page.evaluate(() => {
    const img = [...document.querySelectorAll('#beranda [data-portrait] img')].find((el) => !el.closest('#mode-ghost'));
    return { mode: document.documentElement.dataset.mode, src: img.getAttribute('src'), ready: img.complete && img.naturalWidth > 0, animation: getComputedStyle(img).animationName };
  });
  await expect.poll(async () => (await live()).ready, { timeout: 8000 }).toBe(true);
  await page.waitForTimeout(2600); // waktu untuk memuat foto mode lain di latar
  for (const next of ['editor', 'telko']) {
    await page.locator(`#mode-toggle [data-value="${next}"]`).click({ force: true });
    await expect(page.locator('html')).toHaveAttribute('data-mode', next);
    // Begitu mode berganti (masih di bawah cairan), foto halaman baru sudah yang benar dan sudah termuat.
    expect(await live()).toEqual({ mode: next, src: content.profile.photo[next], ready: true, animation: 'none' });
    await expect(page.locator('#mode-ghost')).toHaveCount(0, { timeout: 8000 });
    expect(await live()).toEqual({ mode: next, src: content.profile.photo[next], ready: true, animation: 'none' });
  }
});

test('foto hero Editor sedikit diperbesar (profile.photoZoom); foto Telko apa adanya', async ({ page }, info) => {
  const zoom = content.profile.photoZoom.editor;
  const size = () => page.evaluate(() => {
    const img = document.querySelector('#beranda [data-portrait] img');
    const card = img.closest('.hero__figure').getBoundingClientRect();
    const box = img.getBoundingClientRect();
    return { ratio: box.height / img.offsetHeight, top: box.top, right: box.right, bottom: box.bottom, cardBottom: card.bottom, view: window.innerWidth };
  });
  await openPage(page);
  await page.waitForTimeout(1300);
  expect((await size()).ratio).toBeCloseTo(1, 2);
  await openPage(page, '/#editor');
  await page.mouse.move(isDesktop(info) ? 720 : 10, 450);
  await page.waitForTimeout(1300);
  const m = await size();
  expect(m.ratio).toBeCloseTo(zoom, 2);
  // Tetap berdiri sampai dasar kartu/hero, tidak menabrak bar atas, dan tidak keluar dari layar.
  expect(m.bottom).toBeGreaterThanOrEqual(m.cardBottom - 1);
  expect(m.right).toBeLessThanOrEqual(m.view + 1);
  if (isDesktop(info)) expect(m.top).toBeGreaterThanOrEqual(40);
});

test('keterangan halaman (meta description): menyebut kedua peran dengan ejaan aslinya ("3D", bukan "3d")', async ({ page }) => {
  await openPage(page);
  const description = await page.locator('meta[name="description"]').getAttribute('content');
  expect(description).toContain(content.profile.roles.telko.en);
  expect(description).toContain('3D animator');
});
