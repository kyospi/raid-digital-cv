import { test, expect, openPage, scrollToSection, switchMode } from './fixtures.js';
import { content } from '../../src/content/content.js';

const bodyBg = (page) => page.evaluate(() => getComputedStyle(document.body).backgroundColor);
const state = (page) => page.evaluate(() => ({ mode: document.documentElement.dataset.mode, hash: location.hash }));
const settled = (page) => expect(page.locator('#mode-ghost')).toHaveCount(0, { timeout: 6000 });

test('buka / → mode Telko dengan kanvas terang iOS', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('html')).toHaveAttribute('data-mode', 'telko');
  await expect(page.locator('main#isi')).toBeVisible();
  expect(await bodyBg(page)).toBe('rgb(245, 245, 247)');
});

test('buka /#editor → mode Editor dengan kanvas hitam', async ({ page }) => {
  await page.goto('/#editor');
  await expect(page.locator('html')).toHaveAttribute('data-mode', 'editor');
  await expect(page.locator('main#isi')).toBeVisible();
  await expect(page.locator('#showreel')).toHaveCount(1);
  expect(await bodyBg(page)).toBe('rgb(0, 0, 0)');
});

test('memilih Editor: tetesan cairan memperlihatkan halaman Editor, hash ikut, halaman di puncak', async ({ page, consoleErrors }) => {
  await openPage(page);
  await page.locator('#mode-toggle [data-value="editor"]').click();
  // Selama transisi, bayangan halaman lama (mode Telko) menutup layar dan dilubangi cairan.
  const ghost = page.locator('#mode-ghost');
  await expect(ghost).toHaveCount(1);
  await expect(ghost).toHaveAttribute('data-mode', 'telko');
  await expect(ghost).toHaveAttribute('aria-hidden', 'true');
  await expect(page.locator('html')).toHaveAttribute('data-mode', 'editor');
  await expect.poll(() => ghost.evaluate((el) => el.style.clipPath).catch(() => 'selesai')).not.toBe('');
  await settled(page);
  await expect(page.locator('#liquid-rings')).toHaveCount(0);
  expect(await state(page)).toEqual({ mode: 'editor', hash: '#editor' });
  expect(await page.evaluate(() => window.scrollY)).toBe(0);
  // Tidak ada id kembar yang tertinggal dari bayangan.
  expect(await page.locator('#beranda').count()).toBe(1);
  expect(await page.locator('#mode-toggle').count()).toBe(1);
  expect(consoleErrors).toEqual([]);
});

test('bayangan transisi memuat bar atas dan hero mode lama, tanpa elemen yang bisa difokus', async ({ page }) => {
  await openPage(page);
  await page.locator('#mode-toggle [data-value="editor"]').click();
  const ghost = page.locator('#mode-ghost');
  await expect(ghost).toHaveCount(1);
  expect(await ghost.evaluate((el) => ({ inert: el.inert, top: Boolean(el.querySelector('.topbar')), hero: Boolean(el.querySelector('.hero')), ids: el.querySelectorAll('[id]:not(svg [id])').length }))).toEqual({ inert: true, top: true, hero: true, ids: 0 });
  await settled(page);
});

test('dua permintaan beruntun berakhir di mode yang diminta terakhir', async ({ page }) => {
  await openPage(page);
  await page.locator('#mode-toggle [data-value="editor"]').click();
  await page.locator('#mode-toggle [data-value="telko"]').click({ force: true });
  await settled(page);
  await expect.poll(() => state(page), { timeout: 8000 }).toEqual({ mode: 'telko', hash: '#telko' });
  await expect(page.locator('#showreel')).toHaveCount(0);
});

test('hash mode mengganti mode; hash lain diabaikan', async ({ page }) => {
  await openPage(page);
  await page.evaluate(() => { location.hash = '#editor'; });
  await expect(page.locator('html')).toHaveAttribute('data-mode', 'editor');
  await page.evaluate(() => { location.hash = '#studio'; });
  await page.waitForTimeout(300);
  await expect(page.locator('html')).toHaveAttribute('data-mode', 'editor');
});

test('animasi dikurangi: mode berganti langsung, tanpa cairan', async ({ page, consoleErrors }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await openPage(page);
  await scrollToSection(page, 'skill');
  await switchMode(page, 'editor');
  await expect(page.locator('#mode-ghost')).toHaveCount(0);
  expect(await state(page)).toEqual({ mode: 'editor', hash: '#editor' });
  expect(consoleErrors).toEqual([]);
});

test('huruf: Inter dimuat dan dipakai, sama di kedua mode; WebKit memakai font sistem Apple', async ({ page }) => {
  await page.goto('/');
  const family = () => page.evaluate(() => getComputedStyle(document.body).fontFamily);
  const telko = await family();
  expect(telko.startsWith('"Inter Variable"')).toBe(true);
  await page.evaluate(() => document.fonts.ready);
  expect(await page.evaluate(() => document.fonts.check('16px "Inter Variable"'))).toBe(true);
  // Aturan khusus WebKit (Safari, dan semua browser di iPhone/iPad): font sistem lebih dulu.
  const webkitStack = await page.evaluate(() => {
    for (const sheet of document.styleSheets) {
      for (const rule of sheet.cssRules) {
        if (rule instanceof CSSSupportsRule && rule.conditionText.includes('-apple-system-body')) return rule.cssText;
      }
    }
    return '';
  });
  expect(webkitStack).toMatch(/--f-system:\s*-apple-system/);
  await openPage(page, '/#editor');
  expect(await family()).toBe(telko);
});

// Regresi: tombol mode yang diklik beruntun membuat transisi berantakan dan kadang terlewat.
const watchJumps = (page) => page.evaluate(() => {
  window.__ghosts = 0;
  window.__jumps = 0;
  new MutationObserver((records) => {
    for (const record of records) for (const node of record.addedNodes) if (node.id === 'mode-ghost') window.__ghosts += 1;
  }).observe(document.documentElement, { childList: true, subtree: true });
  // Mode yang berganti tanpa bayangan transisi = lompatan tanpa animasi.
  new MutationObserver(() => { if (!document.getElementById('mode-ghost')) window.__jumps += 1; })
    .observe(document.documentElement, { attributes: true, attributeFilter: ['data-mode'] });
});

test('klik balik saat transisi berjalan: kembalinya juga lewat transisi cairan, tidak melompat', async ({ page }) => {
  await openPage(page);
  await watchJumps(page);
  await page.locator('#mode-toggle [data-value="editor"]').click();
  await page.waitForTimeout(300);
  await page.locator('#mode-toggle [data-value="telko"]').click({ force: true });
  await expect.poll(() => state(page), { timeout: 10000 }).toEqual({ mode: 'telko', hash: '#telko' });
  await expect(page.locator('#mode-ghost')).toHaveCount(0, { timeout: 10000 });
  expect(await page.evaluate(() => [window.__ghosts, window.__jumps])).toEqual([2, 0]);
});

test('tombol mode diklik beruntun cepat: berakhir di pilihan terakhir, tanpa lompatan dan tanpa sisa bayangan', async ({ page, consoleErrors }) => {
  await openPage(page);
  await watchJumps(page);
  for (const value of ['editor', 'telko', 'editor', 'telko', 'editor', 'telko', 'editor']) {
    await page.locator(`#mode-toggle [data-value="${value}"]`).click({ force: true });
    await page.waitForTimeout(70);
  }
  await expect.poll(() => state(page), { timeout: 12000 }).toEqual({ mode: 'editor', hash: '#editor' });
  await expect(page.locator('#mode-ghost, #liquid-rings')).toHaveCount(0, { timeout: 12000 });
  await page.waitForTimeout(400);
  expect(await state(page)).toEqual({ mode: 'editor', hash: '#editor' });
  expect(await page.evaluate(() => window.__jumps)).toBe(0);
  await expect(page.locator('#mode-toggle [data-value="editor"]')).toHaveAttribute('aria-checked', 'true');
  await expect(page.locator('#showreel')).toHaveCount(1);
  expect(consoleErrors).toEqual([]);
});

test('pemilih mode memakai ikon; namanya tetap terbaca pembaca layar', async ({ page }) => {
  await openPage(page);
  for (const [value, name] of [['telko', content.ui.modeTelko.en], ['editor', content.ui.modeEditor.en]]) {
    const option = page.locator(`#mode-toggle [data-value="${value}"]`);
    await expect(option.locator('svg')).toHaveCount(1);
    await expect(option).toHaveAccessibleName(name);
    await expect(option.locator('.sr-only')).toHaveText(name);
    const box = await option.boundingBox();
    expect(Math.min(box.width, box.height)).toBeGreaterThanOrEqual(28);
  }
});

// Regresi: transisi belum selesai, tetapi sebagian bar navigasi sudah berganti warna.
test('selama transisi, salinan bar atas mode lama tetap berwarna mode lama', async ({ page }) => {
  await openPage(page);
  const read = (inGhost) => page.evaluate((ghost) => {
    const pill = [...document.querySelectorAll('.topbar__pill')].find((el) => Boolean(el.closest('#mode-ghost')) === ghost);
    if (!pill) return null;
    const style = getComputedStyle(pill);
    return {
      background: style.backgroundColor,
      border: style.borderColor,
      shadow: style.boxShadow,
      thumbs: [...pill.querySelectorAll('.seg__thumb')].map((el) => getComputedStyle(el).backgroundColor),
      track: [...pill.querySelectorAll('.seg')].map((el) => getComputedStyle(el).backgroundColor),
    };
  }, inGhost);
  const before = await read(false);
  await page.locator('#mode-toggle [data-value="editor"]').click();
  await expect(page.locator('html')).toHaveAttribute('data-mode', 'editor');
  await expect.poll(() => read(true)).not.toBeNull();
  expect(await read(true)).toEqual(before);
  // Bar yang sebenarnya (di bawah salinan) sudah bergaya Editor.
  expect(await read(false)).not.toEqual(before);
  await settled(page);
});

test('ikon mode Editor bergoyang tiap 2 detik selama belum dipilih, untuk mengundang klik', async ({ page }) => {
  await openPage(page);
  const motion = (value) => page.locator(`#mode-toggle [data-value="${value}"] .seg__icon`).evaluate((el) => {
    const style = getComputedStyle(el);
    return { name: style.animationName, duration: style.animationDuration, count: style.animationIterationCount };
  });
  expect(await motion('editor')).toEqual({ name: 'mode-nudge', duration: '2s', count: 'infinite' });
  expect((await motion('telko')).name).toBe('none'); // mode yang sedang aktif diam
  // Benar-benar bergerak: dalam satu putaran ikonnya sempat miring.
  const tilts = [];
  for (let i = 0; i < 14; i += 1) {
    tilts.push(await page.locator('#mode-toggle [data-value="editor"] .seg__icon').evaluate((el) => { const m = new DOMMatrixReadOnly(getComputedStyle(el).transform); return Math.abs(Math.atan2(m.b, m.a)); }));
    await page.waitForTimeout(150);
  }
  expect(Math.max(...tilts)).toBeGreaterThan(0.05);
  expect(Math.min(...tilts)).toBeLessThan(0.01); // sebagian besar waktu diam
  // Setelah mode Editor dipilih, ikonnya berhenti.
  await switchMode(page, 'editor');
  await settled(page);
  expect((await motion('editor')).name).toBe('none');
});

test('animasi dikurangi: ikon mode Editor tidak bergoyang', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await openPage(page);
  expect(await page.locator('#mode-toggle [data-value="editor"] .seg__icon').evaluate((el) => getComputedStyle(el).animationName)).toBe('none');
});
