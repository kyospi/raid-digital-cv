import { test, expect, isDesktop, patchContent, contrastOf, openPage, scrollToSection } from './fixtures.js';
import { content } from '../../src/content/content.js';

const { games, workflows, software } = content.editor;
const pipeline = workflows[0].steps;
const tiles = (page) => page.locator('#studio li.game[data-game]');
const open = (page) => openPage(page, '/#editor');
const STATUS = { live: content.ui.statusLive.en, upcoming: content.ui.statusUpcoming.en };

test('studio: dua kartu berjudul (game dan alur kerja); Toolkit tidak diulang di sini', async ({ page }) => {
  await open(page);
  await expect(page.locator('#studio h2 .sr-only')).toHaveText(content.ui.studioTitle.en);
  await expect(page.locator('#studio .card h3')).toHaveText([content.ui.gamesTitle.en, content.ui.pipelineTitle.en]);
  // Tidak ada judul maupun daftar Toolkit (nama software masih boleh muncul di langkah alur kerja).
  expect(await page.locator('#studio').innerText()).not.toContain(content.ui.toolkitTitle.en);
  await expect(page.locator('#studio li', { hasText: software[2].name })).toHaveCount(0);
  await expect(page.locator('#studio [data-tool], #studio .tool')).toHaveCount(0);
  await expect(page.locator('#studio [data-parallax]')).toHaveCount(0);
});

test('game: tujuh ubin ringkas berisi nama dan status Released / Upcoming', async ({ page }) => {
  await open(page);
  await expect(tiles(page)).toHaveCount(games.length);
  for (const [i, game] of games.entries()) {
    const tile = tiles(page).nth(i);
    await expect(tile).toHaveAttribute('data-game', game.id);
    await expect(tile).toHaveAttribute('data-status', game.status);
    await expect(tile.locator('.game__name')).toHaveText(game.name);
    await expect(tile.locator('.game__status')).toHaveText(STATUS[game.status]);
  }
  // Peran yang sama di semua game tidak diulang tujuh kali.
  expect((await page.locator('#studio').innerText()).match(/Content creator/g) ?? []).toHaveLength(0);
});

test('game: ikon dan nama tiap ubin mulai di garis atas yang sama, dan sudut ikon sepusat dengan sudut ubinnya', async ({ page }) => {
  await open(page);
  await scrollToSection(page, 'studio');
  await page.waitForTimeout(700);
  const rows = await tiles(page).evaluateAll((els) => els.map((el) => {
    const box = el.getBoundingClientRect();
    const art = el.querySelector('.game__art');
    const artBox = art.getBoundingClientRect();
    const nameBox = el.querySelector('.game__name').getBoundingClientRect();
    return {
      art: Math.round((artBox.top - box.top) * 2) / 2,
      name: Math.round((nameBox.top - box.top) * 2) / 2,
      radius: parseFloat(getComputedStyle(el).borderTopLeftRadius),
      artRadius: parseFloat(getComputedStyle(art).borderTopLeftRadius),
      inset: Math.round(artBox.left - box.left),
    };
  }));
  // Perataan: di semua ubin (nama satu, dua, atau tiga baris) ikon dan baris pertama nama mulai di tempat yang sama.
  expect([...new Set(rows.map((row) => row.art))]).toHaveLength(1);
  expect([...new Set(rows.map((row) => row.name))]).toHaveLength(1);
  // Sudut bersarang: radius dalam = radius luar - jarak ke tepi.
  for (const row of rows) expect(row.artRadius, JSON.stringify(row)).toBe(row.radius - row.inset);
});

test('game: art tiap game termuat malas dengan ukuran tertulis; game tanpa art memakai huruf awal', async ({ page, request }) => {
  await open(page);
  await scrollToSection(page, 'studio');
  for (const [i, game] of games.entries()) {
    const tile = tiles(page).nth(i);
    if (!game.art) {
      await expect(tile.locator('img')).toHaveCount(0);
      await expect(tile.locator('.game__art')).toHaveText(game.name[0]);
      continue;
    }
    const img = tile.locator('img');
    await expect(img).toHaveAttribute('src', game.art);
    await expect(img).toHaveAttribute('alt', '');
    await expect(img).toHaveAttribute('loading', 'lazy');
    await expect(img).toHaveAttribute('decoding', 'async');
    await expect(img).toHaveAttribute('width', /\d+/);
    await expect(img).toHaveAttribute('height', /\d+/);
    expect((await request.get(game.art)).ok()).toBe(true);
    await expect.poll(() => img.evaluate((el) => el.complete && el.naturalWidth > 0)).toBe(true);
    // Ikon tampil dengan warna aslinya (tidak diwarnai ulang).
    expect(await img.evaluate((el) => { const s = getComputedStyle(el); return [s.filter, s.mixBlendMode]; })).toEqual(['none', 'normal']);
  }
});

test('alur kerja: langkah bernomor dengan nama dan keterangannya (jenis pertama: video pendek)', async ({ page }) => {
  await open(page);
  const steps = page.locator('#studio ol.flow > li');
  await expect(steps).toHaveCount(pipeline.length);
  for (const [i, step] of pipeline.entries()) {
    await expect(steps.nth(i).locator('.flow__no')).toHaveText(String(i + 1).padStart(2, '0'));
    await expect(steps.nth(i).locator('.flow__name')).toHaveText(step.name.en);
    if (step.note) await expect(steps.nth(i).locator('.flow__note')).toHaveText(step.note.en);
    else await expect(steps.nth(i).locator('.flow__note')).toHaveCount(0);
  }
});

test('alur kerja: dua jenis (video pendek, animasi 3D) dipilih lewat tab; panelnya berganti', async ({ page }) => {
  await open(page);
  await scrollToSection(page, 'studio');
  const tabs = page.locator('#flow-tabs [role="tab"]');
  await expect(tabs).toHaveText(workflows.map((item) => item.name.en));
  await expect(tabs.nth(0)).toHaveAttribute('aria-selected', 'true');
  expect(workflows.map((item) => item.id)).toEqual(['short', '3d']);
  expect(workflows[0].steps.map((step) => step.name.en)).toEqual(['Footage prep', 'Remove dead frames', 'Make flow frames', 'Edit', 'Upscale', 'Post']);
  await tabs.nth(1).click();
  await expect(tabs.nth(1)).toHaveAttribute('aria-selected', 'true');
  await expect(page.locator('#flow-panel')).toHaveAttribute('data-flow', '3d');
  await expect(page.locator('#flow-panel')).toHaveAttribute('aria-labelledby', 'flow-tab-3d');
  await expect(page.locator('#studio ol.flow .flow__name')).toHaveText(workflows[1].steps.map((step) => step.name.en));
  // Kartu tidak menyisakan ruang kosong setelah berubah bentuk.
  await page.waitForTimeout(900);
  const fit = await page.locator('#studio .morph').evaluate((el) => Math.abs(el.getBoundingClientRect().height - el.firstElementChild.getBoundingClientRect().height));
  expect(fit).toBeLessThanOrEqual(1);
});

test('studio ringkas: ubin tidak keluar dari kartunya dan berjajar beberapa kolom', async ({ page }, info) => {
  await open(page);
  await scrollToSection(page, 'studio');
  await page.waitForTimeout(900);
  const card = await page.locator('#studio .card').first().boundingBox();
  const boxes = await tiles(page).evaluateAll((els) => els.map((el) => { const r = el.getBoundingClientRect(); return { left: r.left, right: r.right, top: Math.round(r.top), bottom: r.bottom }; }));
  for (const box of boxes) {
    expect(box.left).toBeGreaterThanOrEqual(card.x - 0.5);
    expect(box.right).toBeLessThanOrEqual(card.x + card.width + 0.5);
    expect(box.bottom).toBeLessThanOrEqual(card.y + card.height + 0.5);
  }
  // Beberapa kolom: HP paling sedikit dua, desktop paling sedikit empat.
  const perRow = boxes.filter((box) => box.top === boxes[0].top).length;
  expect(perRow).toBeGreaterThanOrEqual(isDesktop(info) ? 4 : 2);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(0);
});

test('studio: teks kontras dan paling banyak tiga ukuran huruf per kartu', async ({ page }) => {
  await open(page);
  await scrollToSection(page, 'studio');
  await page.waitForTimeout(400);
  for (const selector of ['.card__label', '.game__name', '.game__status', '.flow__no', '.flow__name', '.flow__note']) {
    const nodes = page.locator(`#studio ${selector}`);
    expect(await nodes.count(), selector).toBeGreaterThan(0);
    for (const node of await nodes.all()) expect(await contrastOf(node), selector).toBeGreaterThanOrEqual(4.5);
  }
  for (const card of await page.locator('#studio .card').all()) {
    const sizes = await card.evaluate((el) => [...new Set([...el.querySelectorAll('*')].filter((node) => [...node.childNodes].some((child) => child.nodeType === 3 && child.textContent.trim())).map((node) => getComputedStyle(node).fontSize))]);
    expect(sizes.length).toBeLessThanOrEqual(3);
  }
});

test('studio di layar 320 px bahasa Indonesia: tanpa overflow, nama game panjang tetap di dalam ubinnya', async ({ page }) => {
  await page.addInitScript(() => window.localStorage.setItem('portfolio.lang', 'id'));
  await page.setViewportSize({ width: 320, height: 640 });
  await open(page);
  await scrollToSection(page, 'studio');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
  await expect(tiles(page).first().locator('.game__status')).toHaveText(content.ui.statusLive.id);
  const fits = await tiles(page).evaluateAll((els) => els.every((el) => {
    const box = el.getBoundingClientRect();
    return [...el.querySelectorAll('.game__name, .game__status')].every((node) => { const r = node.getBoundingClientRect(); return r.left >= box.left - 0.5 && r.right <= box.right + 0.5; });
  }));
  expect(fits).toBe(true);
});

// Daftar kosong.
test('tanpa game: kartu game hilang, alur kerja tetap tampil, tanpa error', async ({ page, consoleErrors }) => {
  await patchContent(page, (c) => { c.editor.games = []; });
  await open(page);
  await expect(page.locator('#studio .card')).toHaveCount(1);
  await expect(page.locator('#studio ol.flow > li')).toHaveCount(pipeline.length);
  expect(consoleErrors).toEqual([]);
});
