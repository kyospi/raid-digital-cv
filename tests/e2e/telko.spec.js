import { test, expect, isDesktop, patchContent, contrastOf, openPage, scrollToSection } from './fixtures.js';
import { content } from '../../src/content/content.js';

const useIndonesian = (page) => page.addInitScript(() => window.localStorage.setItem('portfolio.lang', 'id'));
const cards = (page) => page.locator('#tentang .bento-grid > article.card');

// Kartu tersusun rapat: di kanan dan di bawah tiap kartu ada kartu lain atau tepi grid.
// Diukur dari tata letaknya (offset), bukan kotak di layar: kartu yang belum "masuk" masih
// digambar sedikit lebih kecil oleh animasinya.
const holes = (page) => page.locator('#tentang .bento-grid').evaluate((grid) => {
  const place = (el) => {
    let left = 0; let top = 0;
    for (let node = el; node && node !== grid.offsetParent; node = node.offsetParent) { left += node.offsetLeft; top += node.offsetTop; }
    return { left, top, right: left + el.offsetWidth, bottom: top + el.offsetHeight };
  };
  const box = place(grid);
  const rects = [...grid.children].map(place);
  const overlapY = (a, b) => Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 1;
  const overlapX = (a, b) => Math.min(a.right, b.right) - Math.max(a.left, b.left) > 1;
  return rects.filter((a) => {
    const right = a.right >= box.right - 1 || rects.some((b) => b !== a && b.left >= a.right - 1 && overlapY(a, b));
    const below = a.bottom >= box.bottom - 1 || rects.some((b) => b !== a && b.top >= a.bottom - 1 && overlapX(a, b));
    return !(right && below);
  }).length;
});

// ---------- Tentang (bento) ----------

test('tentang: bento empat kartu berjudul (profil, pendidikan, minat, sertifikat)', async ({ page }) => {
  await openPage(page);
  await expect(page.locator('#tentang h2 .sr-only')).toHaveText(content.ui.aboutTitle.en);
  await expect(cards(page)).toHaveCount(4);
  expect(await cards(page).evaluateAll((els) => els.map((el) => el.dataset.card))).toEqual(['profile', 'education', 'interests', 'certificates']);
  await scrollToSection(page, 'tentang');
  const titles = cards(page).locator('h3');
  await expect(titles).toHaveText(['Profile', 'Education', 'Interests', 'Certificates']);
  for (const title of await titles.all()) await expect(title).toBeVisible();
  await expect(page.locator('#pendidikan')).toHaveAttribute('data-card', 'education');
  await expect(page.locator('#sertifikat')).toHaveAttribute('data-card', 'certificates');
  await scrollToSection(page, 'tentang');
  await expect.poll(() => holes(page), { timeout: 5000 }).toBe(0); // menunggu kartu selesai masuk (naik + membesar)
});

test('tentang: profil = ringkasan + tujuan karier; tanpa cerita magang, karakter, atau avatar kedua', async ({ page }) => {
  await openPage(page);
  const profile = page.locator('#tentang [data-card="profile"]');
  await expect(profile).toContainText(content.about.summary.en);
  await expect(profile.locator('.profile__goal')).toContainText(content.ui.careerGoalTitle.en);
  await expect(profile.locator('.profile__goal')).toContainText(content.about.careerGoal.en);
  const text = await page.locator('#tentang').innerText();
  expect(text).not.toMatch(/internship|Technofood|freelance/i);
  for (const trait of content.about.character) expect(text).not.toContain(trait.en);
  await expect(page.locator('#tentang [data-portrait]')).toHaveCount(0);
  await expect(page.locator('#tentang img')).toHaveCount(0);
});

test('tentang: pendidikan memuat sekolah, jurusan, gelar, masa, dan IPK dengan angka sejajar', async ({ page }) => {
  await openPage(page);
  const [campus] = content.telko.education;
  const card = page.locator('#pendidikan');
  await expect(card).toContainText(campus.school.en);
  await expect(card).toContainText(campus.major.en);
  await expect(card).toContainText(campus.degree.en);
  await expect(card).toContainText('2023 – present');
  await expect(card.locator('.gpa')).toHaveText('3.46');
  await expect(card).toContainText('/ 4.00');
  await expect(card).toContainText('GPA');
  expect(await card.locator('.gpa').evaluate((el) => getComputedStyle(el).fontVariantNumeric)).toContain('tabular-nums');
});

test('tentang, bahasa Indonesia: judul kartu dan IPK memakai kebiasaan Indonesia', async ({ page }) => {
  await useIndonesian(page);
  await openPage(page);
  await expect(cards(page).locator('h3')).toHaveText(['Profil', 'Pendidikan', 'Minat', 'Sertifikat']);
  const card = page.locator('#pendidikan');
  await expect(card).toContainText('Politeknik Negeri Semarang');
  await expect(card).toContainText('2023 – sekarang');
  await expect(card.locator('.gpa')).toHaveText('3,46');
  await expect(card).toContainText('IPK');
});

test('tentang: minat sebagai chip; sertifikat sebagai baris nama + penerbit', async ({ page }) => {
  await openPage(page);
  await expect(page.locator('#tentang [data-card="interests"] li.chip')).toHaveText(content.about.interests.map((item) => item.en));
  const rows = page.locator('#sertifikat li.cert');
  await expect(rows).toHaveCount(content.telko.certificates.length);
  for (const [i, item] of content.telko.certificates.entries()) {
    await expect(rows.nth(i).locator('.cert__name')).toHaveText(item.name);
    await expect(rows.nth(i).locator('.cert__issuer')).toHaveText([item.issuer, item.year].filter(Boolean).join(' · '));
  }
});

test('sertifikat dengan tahun: tahunnya tampil di samping penerbit', async ({ page }) => {
  await patchContent(page, (c) => { c.telko.certificates[0].year = 2025; });
  await openPage(page);
  await expect(page.locator('#sertifikat li.cert').first().locator('.cert__issuer')).toHaveText('Cisco Networking Academy · 2025');
});

// Daftar kosong.
test('tanpa sertifikat: bento tiga kartu tanpa celah kosong, tanpa error', async ({ page, consoleErrors }) => {
  await patchContent(page, (c) => { c.telko.certificates = []; });
  await openPage(page);
  await expect(cards(page)).toHaveCount(3);
  await expect(page.locator('#sertifikat')).toHaveCount(0);
  await scrollToSection(page, 'tentang');
  await expect.poll(() => holes(page), { timeout: 5000 }).toBe(0); // menunggu kartu selesai masuk (naik + membesar)
  expect(consoleErrors).toEqual([]);
});

test('tanpa pendidikan dan tanpa sertifikat: dua kartu tetap rapat', async ({ page, consoleErrors }) => {
  await patchContent(page, (c) => { c.telko.certificates = []; c.telko.education = []; });
  await openPage(page);
  await expect(cards(page)).toHaveCount(2);
  await scrollToSection(page, 'tentang');
  await expect.poll(() => holes(page), { timeout: 5000 }).toBe(0); // menunggu kartu selesai masuk (naik + membesar)
  expect(consoleErrors).toEqual([]);
});

test('tentang: paling banyak tiga ukuran huruf per kartu, dan semua teksnya kontras', async ({ page }) => {
  for (const path of ['/']) {
    await openPage(page, path);
    await scrollToSection(page, 'tentang');
    await page.waitForTimeout(500);
    await expect(cards(page)).toHaveCount(4);
    for (const card of await cards(page).all()) {
      const sizes = await card.evaluate((el) => {
        const found = new Set();
        for (const node of el.querySelectorAll('*')) {
          const own = [...node.childNodes].some((child) => child.nodeType === 3 && child.textContent.trim());
          if (own) found.add(getComputedStyle(node).fontSize);
        }
        return [...found];
      });
      expect(sizes.length, `${await card.getAttribute('data-card')}: ${sizes}`).toBeLessThanOrEqual(3);
    }
    for (const selector of ['.card__label', '.profile__summary', '.profile__goal', '.edu__school', '.edu__meta', '.gpa', '.edu__scale', '.chip', '.cert__name', '.cert__issuer']) {
      expect(await page.locator(`#tentang ${selector}`).count(), selector).toBeGreaterThan(0);
      for (const node of await page.locator(`#tentang ${selector}`).all()) {
        expect(await contrastOf(node), selector).toBeGreaterThanOrEqual(4.5);
      }
    }
  }
});

// ---------- Skill ----------

const groups = content.telko.skillGroups;
const shownPanel = (page) => page.locator('#skill [role="tabpanel"]:visible');

test('skill: lima segmen berlabel pendek; satu panel tampil dengan judul lengkap dan chip nama skill', async ({ page }) => {
  await openPage(page);
  await expect(page.locator('#skill h2 .sr-only')).toHaveText(content.ui.skillsTitle.en);
  const list = page.locator('#skill [role="tablist"]');
  await expect(list).toHaveAccessibleName(content.ui.skillsFilter.en);
  const tabs = list.locator('[role="tab"]');
  await expect(tabs).toHaveText(groups.map((group) => group.short.en));
  await expect(tabs.first()).toHaveAttribute('aria-selected', 'true');
  await expect(page.locator('#skill [role="tabpanel"]')).toHaveCount(groups.length);
  await expect(shownPanel(page)).toHaveCount(1);
  await expect(shownPanel(page).locator('h3')).toHaveText(groups[0].title.en);
  await expect(shownPanel(page).locator('li.chip')).toHaveText(groups[0].items.map((item) => item.name.en ?? item.name));
  // Tiap segmen menunjuk panelnya, dan panel menyebut segmennya.
  for (const tab of await tabs.all()) {
    const panel = page.locator(`#${await tab.getAttribute('aria-controls')}`);
    await expect(panel).toHaveAttribute('role', 'tabpanel');
    await expect(panel).toHaveAttribute('aria-labelledby', await tab.getAttribute('id'));
  }
});

test('skill: klik dan panah memindahkan segmen, isi panel ikut; keterangan kecil tidak ditampilkan', async ({ page }) => {
  await openPage(page);
  await scrollToSection(page, 'skill');
  await page.locator('#skill [role="tab"]', { hasText: 'Embedded' }).click();
  await expect(shownPanel(page)).toContainText('ESP-NOW');
  await expect(shownPanel(page)).not.toContainText('Atoll');
  await expect(shownPanel(page)).not.toContainText('Microcontroller');
  await page.keyboard.press('ArrowRight');
  await expect(page.locator('#skill [role="tab"][aria-selected="true"]')).toHaveText('Software');
  await expect(page.locator('#skill [role="tab"][aria-selected="true"]')).toBeFocused();
  await expect(shownPanel(page)).toContainText('Atoll');
  await expect(shownPanel(page)).not.toContainText('ESP-NOW');
  await page.keyboard.press('End');
  await expect(page.locator('#skill [role="tab"][aria-selected="true"]')).toHaveText('Soft skills');
  await page.keyboard.press('ArrowRight');
  await expect(page.locator('#skill [role="tab"][aria-selected="true"]')).toHaveText('Telecom');
});

test('skill, layar 320 px bahasa Indonesia: segmen bisa digeser tanpa melebarkan halaman; chip tetap di dalam kartu', async ({ page }) => {
  await useIndonesian(page);
  await page.setViewportSize({ width: 320, height: 640 });
  await openPage(page);
  await scrollToSection(page, 'skill');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
  const list = page.locator('#skill [role="tablist"]');
  await expect(list.locator('[role="tab"]')).toHaveText(groups.map((group) => group.short.id));
  const last = list.locator('[role="tab"]').last();
  await last.click();
  await expect(last).toHaveAttribute('aria-selected', 'true');
  const inside = await last.evaluate((el) => {
    const box = el.getBoundingClientRect();
    const frame = el.closest('[role="tablist"]').getBoundingClientRect();
    return box.left >= frame.left - 1 && box.right <= frame.right + 1;
  });
  expect(inside).toBe(true);
  const card = await page.locator('#skill .skills__card').boundingBox();
  for (const chip of await shownPanel(page).locator('li.chip').all()) {
    const box = await chip.boundingBox();
    expect(box.x).toBeGreaterThanOrEqual(card.x);
    expect(box.x + box.width).toBeLessThanOrEqual(card.x + card.width + 0.5);
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
});

test('skill di HP: deret tab hanya bergeser mendatar (tidak bisa naik-turun), tidak memantul, dan berhenti rapi di awal sebuah tab', async ({ page }, info) => {
  test.skip(isDesktop(info), 'deret tab mendatar hanya di HP');
  await openPage(page);
  await scrollToSection(page, 'skill');
  const list = page.locator('#skill [role="tablist"]');
  const shape = await list.evaluate((el) => {
    const style = getComputedStyle(el);
    el.scrollTop = 40; // dorong tegak sejauh mungkin
    return {
      wide: el.scrollWidth > el.clientWidth,
      extra: el.scrollHeight - el.clientHeight,
      top: el.scrollTop,
      overflowY: style.overflowY,
      snap: style.scrollSnapType,
      bounce: style.overscrollBehaviorX,
    };
  });
  expect(shape.wide).toBe(true); // tab masih lebih lebar dari layar, jadi perlu digeser mendatar
  expect(shape.extra).toBe(0); // tidak ada isi yang meluap tegak ...
  expect(shape.top).toBe(0); // ... sehingga deretnya tidak bisa terdorong naik-turun
  expect(shape.overflowY).toBe('hidden');
  expect(shape.snap).toBe('x mandatory');
  expect(shape.bounce).toBe('none');

  // Geser miring dengan jari: deret hanya bergerak mendatar.
  await page.waitForTimeout(900); // halaman dan kartu selesai bergerak, supaya jarinya tepat di deret
  const box = await list.boundingBox();
  const session = await page.context().newCDPSession(page);
  let x = Math.round(box.x + box.width * 0.8);
  let y = Math.round(box.y + box.height / 2);
  await session.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] });
  for (let step = 0; step < 12; step += 1) {
    x -= 10;
    y -= 1;
    await session.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x, y }] });
    await page.waitForTimeout(16);
  }
  await session.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await page.waitForTimeout(900);
  const after = await list.evaluate((el) => {
    const pad = parseFloat(getComputedStyle(el).paddingLeft);
    const frame = el.getBoundingClientRect();
    const starts = [...el.querySelectorAll('[role="tab"]')].map((tab) => Math.round(tab.getBoundingClientRect().left - frame.left - pad));
    return { left: el.scrollLeft, top: el.scrollTop, max: el.scrollWidth - el.clientWidth, starts };
  });
  expect(after.top).toBe(0);
  expect(after.left).toBeGreaterThan(0);
  // Berhenti dengan awal sebuah tab tepat di tepi kiri, atau di ujung kanan deret.
  const rests = after.starts.some((start) => Math.abs(start) <= 1) || Math.abs(after.left - after.max) <= 1;
  expect(rests, JSON.stringify(after)).toBe(true);
});

test('skill di HP: memilih tab yang terpotong membawanya utuh ke dalam deret tanpa menggeser halaman', async ({ page }, info) => {
  test.skip(isDesktop(info), 'deret tab mendatar hanya di HP');
  await openPage(page);
  await scrollToSection(page, 'skill');
  await page.waitForTimeout(400);
  const list = page.locator('#skill [role="tablist"]');
  const tabs = list.locator('[role="tab"]');
  const fits = (tab) => tab.evaluate((el) => {
    const box = el.getBoundingClientRect();
    const frame = el.closest('[role="tablist"]').getBoundingClientRect();
    return box.left >= frame.left - 1 && box.right <= frame.right + 1;
  });
  for (const index of [groups.length - 1, 0, groups.length - 2]) {
    const before = await page.evaluate(() => window.scrollY);
    await tabs.nth(index).click({ force: true });
    await expect(tabs.nth(index)).toHaveAttribute('aria-selected', 'true');
    await expect.poll(() => fits(tabs.nth(index)), { timeout: 3000 }).toBe(true);
    expect(await list.evaluate((el) => el.scrollTop)).toBe(0);
    expect(Math.abs((await page.evaluate(() => window.scrollY)) - before)).toBeLessThanOrEqual(1);
  }
});

test('skill: grup dengan banyak isi dan nama panjang tetap muat di dalam kartunya', async ({ page }) => {
  await patchContent(page, (c) => {
    c.telko.skillGroups[0].items = Array.from({ length: 14 }, (_, i) => ({
      name: { id: `Kemampuan nomor ${i + 1} dengan nama yang panjang sekali untuk diuji`, en: `Skill number ${i + 1} with a very long name used for testing` },
    }));
  });
  await openPage(page);
  await scrollToSection(page, 'skill');
  await expect(shownPanel(page).locator('li.chip')).toHaveCount(14);
  const card = await page.locator('#skill .skills__card').boundingBox();
  for (const chip of await shownPanel(page).locator('li.chip').all()) {
    const box = await chip.boundingBox();
    expect(box.x).toBeGreaterThanOrEqual(card.x);
    expect(box.x + box.width).toBeLessThanOrEqual(card.x + card.width + 0.5);
    expect(box.y + box.height).toBeLessThanOrEqual(card.y + card.height + 0.5);
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(0);
});

test('skill: teks segmen dan chip kontras', async ({ page }) => {
  await openPage(page);
  await scrollToSection(page, 'skill');
  await page.waitForTimeout(400);
  const texts = page.locator('#skill .seg__label, #skill [role="tabpanel"]:visible li.chip, #skill [role="tabpanel"]:visible .skills__title');
  expect(await texts.count()).toBe(groups.length + groups[0].items.length + 1);
  for (const node of await texts.all()) {
    expect(await contrastOf(node)).toBeGreaterThanOrEqual(4.5);
  }
});

// ---------- Umum ----------

test('isi tidak menunggu lama: kartu sudah terlihat begitu bagiannya masuk layar', async ({ page }) => {
  await openPage(page);
  for (const id of ['tentang', 'skill']) {
    await scrollToSection(page, id);
    await expect.poll(() => page.locator(`#${id} .card`).first().evaluate((el) => Number(getComputedStyle(el).opacity)), { timeout: 1200 }).toBeGreaterThan(0.95);
  }
});

test('animasi dikurangi: kartu langsung di tempatnya, tanpa geser', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await openPage(page);
  await scrollToSection(page, 'tentang');
  await page.waitForTimeout(150);
  await expect(cards(page)).toHaveCount(4);
  const moved = await cards(page).evaluateAll((els) => els.map((el) => getComputedStyle(el).transform).filter((value) => value !== 'none' && value !== 'matrix(1, 0, 0, 1, 0, 0)'));
  expect(moved).toEqual([]);
});

test('tanpa JavaScript: semua kartu Tentang dan semua grup skill terbaca', async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto('/');
  const text = await page.locator('main').innerText();
  expect(text).toContain(content.about.summary.en);
  expect(text).toContain('3.46');
  for (const group of groups) expect(text).toContain(group.title.en);
  expect(text).toContain('ESP-NOW');
  expect(await page.locator('#tentang .card').first().evaluate((el) => getComputedStyle(el).opacity)).toBe('1');
  await context.close();
});

test('telko (desktop dan HP): tidak ada scroll menyamping', async ({ page }) => {
  await openPage(page);
  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
  expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(0);
});

// ---------- Proyek ----------

const projects = content.telko.projects;
const embedded = projects.filter((project) => project.category === 'embedded');
const labs = projects.filter((project) => project.category === 'labs');
const projectCards = (page) => page.locator('#proyek button.project:visible');
const dialog = (page) => page.locator('[role="dialog"]');

test('proyek: dua segmen; yang tampil lebih dulu tiga proyek R&D, tiap kartu ringkas', async ({ page }) => {
  await openPage(page);
  await expect(page.locator('#proyek h2 .sr-only')).toHaveText(content.ui.projectsTitle.en);
  const tabs = page.locator('#proyek [role="tab"]');
  await expect(page.locator('#proyek [role="tablist"]')).toHaveAccessibleName(content.ui.projectsFilter.en);
  await expect(tabs).toHaveText([content.ui.projectsEmbedded.en, content.ui.projectsLabs.en]);
  await expect(tabs.first()).toHaveAttribute('aria-selected', 'true');
  await expect(projectCards(page)).toHaveCount(embedded.length);
  for (const [i, project] of embedded.entries()) {
    const card = projectCards(page).nth(i);
    await expect(card).toHaveAttribute('data-project', project.id);
    await expect(card.locator('.project__title')).toHaveText(project.title.en);
    await expect(card.locator('.project__summary')).toHaveText(project.summary.en);
    await expect(card.locator('svg')).toHaveCount(1);
    const tags = card.locator('.tag');
    expect(await tags.count()).toBeGreaterThanOrEqual(1);
    expect(await tags.count()).toBeLessThanOrEqual(3);
    await expect(tags).toHaveText(project.tools.slice(0, 3));
    // Uraian panjang tidak ada di kartu.
    await expect(card).not.toContainText(project.desc.en);
  }
  const text = await page.locator('#proyek').innerText();
  for (const project of labs) expect(text).not.toContain(project.title.en);
});

test('proyek: di semua kartu, ikon, judul, dan ringkasan mulai di garis yang sama, dan deret tag rata di dasar kartu', async ({ page }) => {
  await openPage(page);
  await scrollToSection(page, 'proyek');
  await page.waitForTimeout(900); // kartu selesai masuk
  const rows = await projectCards(page).evaluateAll((els) => els.map((el) => {
    const box = el.getBoundingClientRect();
    const top = (selector) => Math.round(el.querySelector(selector).getBoundingClientRect().top - box.top);
    return {
      height: Math.round(box.height),
      icon: top('.project__icon'),
      title: top('.project__title'),
      summary: top('.project__summary'),
      tagsEnd: Math.round(box.bottom - el.querySelector('.tag-list').getBoundingClientRect().bottom),
    };
  }));
  expect(rows.length).toBeGreaterThan(2);
  for (const key of ['height', 'icon', 'title', 'summary', 'tagsEnd']) {
    expect([...new Set(rows.map((row) => row[key]))], `${key}: ${JSON.stringify(rows)}`).toHaveLength(1);
  }
});

test('proyek: segmen Telecom labs menampilkan empat praktikum; panah keyboard berpindah segmen', async ({ page }) => {
  await openPage(page);
  await scrollToSection(page, 'proyek');
  await page.locator('#proyek [role="tab"]').nth(1).click();
  await expect(projectCards(page)).toHaveCount(labs.length);
  await expect(projectCards(page).locator('.project__title')).toHaveText(labs.map((project) => project.title.en));
  await page.keyboard.press('ArrowLeft');
  await expect(page.locator('#proyek [role="tab"]').first()).toHaveAttribute('aria-selected', 'true');
  await expect(projectCards(page)).toHaveCount(embedded.length);
  // Tiap segmen menunjuk panelnya.
  for (const tab of await page.locator('#proyek [role="tab"]').all()) {
    await expect(page.locator(`#${await tab.getAttribute('aria-controls')}`)).toHaveAttribute('role', 'tabpanel');
  }
});

test('proyek di HP: carousel geser dengan snap; kartu berikutnya mengintip; halaman tidak melebar', async ({ page }, info) => {
  test.skip(isDesktop(info), 'carousel hanya di HP');
  await openPage(page);
  await scrollToSection(page, 'proyek');
  const track = page.locator('#proyek .carousel__track:visible');
  expect(await track.evaluate((el) => getComputedStyle(el).scrollSnapType)).toBe('x mandatory');
  // Sama seperti deret tab: hanya bergeser mendatar, tidak bisa terdorong naik-turun, tidak memantul.
  expect(await track.evaluate((el) => { el.scrollTop = 40; const style = getComputedStyle(el); return [style.overflowY, style.overscrollBehaviorX, el.scrollTop]; })).toEqual(['hidden', 'none', 0]);
  const view = page.viewportSize();
  const first = await projectCards(page).nth(0).boundingBox();
  const second = await projectCards(page).nth(1).boundingBox();
  expect(first.width).toBeLessThanOrEqual(view.width * 0.86);
  expect(second.x).toBeLessThan(view.width - 24);
  expect(second.x).toBeGreaterThan(first.x + first.width);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(0);
  // Menggeser trek membawa kartu terakhir ke dalam layar, dan berhenti rapi di awal kartu.
  await track.evaluate((el) => el.scrollTo({ left: el.scrollWidth, behavior: 'instant' }));
  await expect(projectCards(page).last()).toBeInViewport({ ratio: 0.95 });
  // Semua kartu sama tinggi (diukur setelah animasi masuknya selesai).
  await page.waitForTimeout(900);
  const heights = await projectCards(page).evaluateAll((els) => els.map((el) => Math.round(el.getBoundingClientRect().height)));
  expect(new Set(heights).size).toBe(1);
});

test('proyek di desktop: kartu sejajar dalam satu baris tanpa gulir menyamping', async ({ page }, info) => {
  test.skip(!isDesktop(info), 'grid hanya di desktop');
  await openPage(page);
  await scrollToSection(page, 'proyek');
  for (const [index, count] of [[0, embedded.length], [1, labs.length]]) {
    await page.locator('#proyek [role="tab"]').nth(index).click();
    await expect(projectCards(page)).toHaveCount(count);
    await page.waitForTimeout(900); // kartu masuk berurutan; ukur setelah semuanya di tempat
    const boxes = await projectCards(page).evaluateAll((els) => els.map((el) => { const r = el.getBoundingClientRect(); return { top: Math.round(r.top), left: r.left, right: r.right, height: Math.round(r.height) }; }));
    expect(new Set(boxes.map((box) => box.top)).size).toBe(1);
    expect(new Set(boxes.map((box) => box.height)).size).toBe(1);
    const inner = await page.locator('#proyek .section__inner').boundingBox();
    expect(boxes[0].left).toBeGreaterThanOrEqual(inner.x - 0.5);
    expect(boxes[boxes.length - 1].right).toBeLessThanOrEqual(inner.x + inner.width + 0.5);
    const track = page.locator('#proyek .carousel__track:visible');
    expect(await track.evaluate((el) => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(1);
  }
});

test('proyek: ketuk kartu membuka sheet berisi uraian lengkap, detail teknis, dan semua alat', async ({ page }) => {
  await openPage(page);
  await scrollToSection(page, 'proyek');
  const drone = projects.find((project) => project.id === 'drone-esp-now');
  const card = page.locator('#proyek button.project[data-project="drone-esp-now"]');
  await card.click();
  const sheet = dialog(page);
  await expect(sheet).toHaveAccessibleName(drone.title.en);
  await expect(sheet.locator('.sheet__eyebrow')).toHaveText(drone.label.en);
  await expect(sheet).toContainText(drone.desc.en);
  await expect(sheet.locator('.sheet__points li')).toHaveText(drone.details.map((point) => point.en));
  await expect(sheet.locator('li.chip')).toHaveText(drone.tools);
  await expect(sheet.getByRole('link')).toHaveCount(0);
  await page.keyboard.press('Escape');
  await expect(card).toBeFocused();
});

test('proyek bertautan dan bergambar: sheet memuat tautan aman dan gambar yang tidak menggeser tata letak', async ({ page }) => {
  await patchContent(page, (c) => { c.telko.projects[1].link = 'https://contoh.id/proyek'; c.telko.projects[1].image = '/assets/poster/work-1.jpg'; });
  await openPage(page);
  await scrollToSection(page, 'proyek');
  await projectCards(page).nth(1).click();
  const sheet = dialog(page);
  const link = sheet.getByRole('link', { name: content.ui.projectLink.en });
  await expect(link).toHaveAttribute('href', 'https://contoh.id/proyek');
  await expect(link).toHaveAttribute('target', '_blank');
  await expect(link).toHaveAttribute('rel', 'noopener');
  const image = sheet.locator('img');
  await expect(image).toHaveAttribute('loading', 'lazy');
  await expect(image).toHaveAttribute('decoding', 'async');
  await expect(image).toHaveAttribute('alt', '');
  expect((await image.boundingBox()).height).toBeGreaterThan(80);
});

test('dari sheet magang ke sheet proyek: segmen proyek ikut berpindah ke proyek itu', async ({ page }) => {
  await patchContent(page, (c) => { c.telko.experience[0].project = 'vsat'; });
  await openPage(page);
  await scrollToSection(page, 'riwayat');
  await page.locator('#riwayat button.glist__row').first().click();
  await dialog(page).getByRole('button', { name: content.ui.seeProject.en }).click();
  // Sheet lama turun sementara sheet baru naik; tunggu sampai tinggal satu.
  await expect(dialog(page)).toHaveCount(1);
  await expect(dialog(page)).toHaveAccessibleName(projects.find((project) => project.id === 'vsat').title.en);
  await page.keyboard.press('Escape');
  await expect(page.locator('#proyek [role="tab"]').nth(1)).toHaveAttribute('aria-selected', 'true');
  await expect(projectCards(page)).toHaveCount(labs.length);
});

// Daftar kosong.
test('tanpa praktikum: tidak ada segmen, proyek R&D tetap tampil', async ({ page, consoleErrors }) => {
  await patchContent(page, (c) => { c.telko.projects = c.telko.projects.filter((project) => project.category === 'embedded'); });
  await openPage(page);
  await expect(page.locator('#proyek [role="tablist"]')).toHaveCount(0);
  await expect(page.locator('#proyek [role="tabpanel"]')).toHaveCount(0);
  await expect(projectCards(page)).toHaveCount(embedded.length);
  expect(consoleErrors).toEqual([]);
});

test('tanpa proyek: pesan kosong tampil, tanpa segmen, tanpa error', async ({ page, consoleErrors }) => {
  await patchContent(page, (c) => { c.telko.projects = []; c.telko.experience[0].project = undefined; });
  await openPage(page);
  await expect(page.locator('#proyek')).toContainText(content.ui.projectsEmpty.en);
  await expect(page.locator('#proyek [role="tablist"]')).toHaveCount(0);
  await expect(page.locator('#proyek button.project')).toHaveCount(0);
  expect(consoleErrors.filter((line) => !line.includes('[content]'))).toEqual([]);
});

// Hanya keyboard, di HP.
test('HP: fokus keyboard ke kartu proyek tidak tersembunyi di balik bar atas atau tab bar', async ({ page }, info) => {
  test.skip(isDesktop(info), 'tab bar hanya di HP');
  await openPage(page);
  await page.locator('#riwayat button.glist__row').last().focus();
  await page.keyboard.press('Tab'); // segmen aktif
  await page.keyboard.press('Tab'); // kartu proyek pertama
  await expect(projectCards(page).first()).toBeFocused();
  await page.waitForTimeout(400);
  const card = await projectCards(page).first().boundingBox();
  const top = await page.locator('.topbar__row').boundingBox();
  const bar = await page.locator('#tab-bar').boundingBox();
  expect(card.y).toBeGreaterThanOrEqual(top.y + top.height);
  expect(card.y + card.height).toBeLessThanOrEqual(bar.y);
});

test('proyek: kartu cukup kontras, paling banyak tiga ukuran huruf, dan mengecil saat ditekan', async ({ page }) => {
  await openPage(page);
  await scrollToSection(page, 'proyek');
  await page.waitForTimeout(400);
  const card = projectCards(page).first();
  for (const part of ['.project__title', '.project__summary', '.tag']) {
    expect(await contrastOf(card.locator(part).first()), part).toBeGreaterThanOrEqual(4.5);
  }
  const sizes = await card.evaluate((el) => [...new Set([...el.querySelectorAll('*')].filter((node) => [...node.childNodes].some((child) => child.nodeType === 3 && child.textContent.trim())).map((node) => getComputedStyle(node).fontSize))]);
  expect(sizes.length).toBeLessThanOrEqual(3);
  const box = await card.boundingBox();
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  await expect.poll(() => card.evaluate((el) => new DOMMatrix(getComputedStyle(el).transform).a)).toBeLessThan(0.985);
  await page.mouse.up();
});

test('skill: tiap tab berikon; di desktop tab tersusun tegak di kiri panel, dengan jumlah skill', async ({ page }, info) => {
  await openPage(page);
  await scrollToSection(page, 'skill');
  const tabs = page.locator('#skill [role="tab"]');
  await expect(tabs.locator('svg')).toHaveCount(groups.length);
  expect(await tabs.evaluateAll((els) => els.map((el) => el.dataset.meta))).toEqual(groups.map((group) => String(group.items.length)));
  await page.waitForTimeout(900);
  const boxes = await tabs.evaluateAll((els) => els.map((el) => { const r = el.getBoundingClientRect(); return { x: Math.round(r.x), y: Math.round(r.y), right: r.right }; }));
  const panel = await shownPanel(page).boundingBox();
  if (isDesktop(info)) {
    expect(new Set(boxes.map((box) => box.x)).size).toBe(1);
    for (let i = 1; i < boxes.length; i += 1) expect(boxes[i].y).toBeGreaterThan(boxes[i - 1].y);
    expect(panel.x).toBeGreaterThanOrEqual(Math.max(...boxes.map((box) => box.right)));
  } else {
    expect(new Set(boxes.map((box) => box.y)).size).toBe(1);
    expect(panel.y).toBeGreaterThan(boxes[0].y);
  }
});

test('skill: panel berubah bentuk mengikuti isi kelompok yang dipilih, tanpa ruang kosong atau isi terpotong', async ({ page }) => {
  await openPage(page);
  await scrollToSection(page, 'skill');
  const fit = () => page.locator('#skill .morph').evaluate((el) => Math.abs(el.getBoundingClientRect().height - el.firstElementChild.getBoundingClientRect().height));
  for (const index of [2, 4, 0]) {
    await page.locator('#skill [role="tab"]').nth(index).click();
    await expect(shownPanel(page).locator('li.chip')).toHaveCount(groups[index].items.length);
    await expect.poll(fit, { timeout: 4000 }).toBeLessThanOrEqual(1);
    for (const chip of await shownPanel(page).locator('li.chip').all()) await expect(chip).toBeVisible();
  }
});

test('proyek tugas akhir: paling depan, bertanda "Ongoing" di kartu dan di sheet; proyek lain tanpa tanda', async ({ page }) => {
  const [ta] = embedded;
  expect(ta.id).toBe('ta-lebar-spoor');
  await openPage(page);
  await scrollToSection(page, 'proyek');
  const card = projectCards(page).first();
  await expect(card).toHaveAttribute('data-project', 'ta-lebar-spoor');
  await expect(card.locator('.project__title')).toHaveText(ta.title.en);
  await expect(card.locator('.project__status')).toHaveText(content.ui.statusOngoing.en);
  await expect(page.locator('#proyek .project__status:visible')).toHaveCount(1);
  expect(await contrastOf(card.locator('.project__status'))).toBeGreaterThanOrEqual(4.5);
  await card.click();
  const dialog = page.getByRole('dialog');
  await expect(dialog).toHaveAccessibleName(ta.title.en);
  await expect(dialog.locator('.sheet__eyebrow')).toHaveText(`${ta.label.en} · ${content.ui.statusOngoing.en}`);
  await expect(dialog).toContainText('LoRaWAN');
  // Nama anggota tim lain dan nomor induk tidak ikut tampil.
  expect(await dialog.innerText()).not.toMatch(/\d\.\d{2}\.\d{2}\.\d\.\d{2}/);
});
