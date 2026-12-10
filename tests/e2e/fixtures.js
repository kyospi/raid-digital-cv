// Fixture bersama tes e2e.
// - consoleErrors: daftar error console + pageerror selama tes.
// - patchContent(page, fn): mengubah isi situs untuk satu tes. `fn` menerima
//   salinan content dan dijalankan di browser (lihat providers/content.js).
import { test as base, expect } from '@playwright/test';

export const test = base.extend({
  consoleErrors: async ({ page }, use) => {
    const errors = [];
    page.on('console', (msg) => { if (msg.type() === 'error') errors.push(msg.text()); });
    page.on('pageerror', (err) => errors.push(String(err)));
    await use(errors);
  },
});

export async function patchContent(page, fn) {
  await page.addInitScript(`window.__contentPatch = ${fn.toString()};`);
}

export const isDesktop = (info) => info.project.name === 'desktop';

// Membawa bagian ke posisi "sudah menutup layar": puncaknya di puncak layar. Bagian
// menempel (position: sticky), jadi posisinya dibaca dari penanda statis [data-anchor-for].
export const scrollToSection = (page, id) => page.evaluate((sectionId) => {
  const anchor = document.querySelector(`[data-anchor-for="${sectionId}"]`);
  if (anchor) window.scrollTo(0, anchor.getBoundingClientRect().top + window.scrollY);
  else document.getElementById(sectionId).scrollIntoView({ block: 'start', behavior: 'instant' });
}, id);

// Memilih mode lewat pemilih di navigasi, lalu menunggu sampai transisinya selesai.
export async function switchMode(page, mode) {
  await page.locator(`#mode-toggle [data-value="${mode}"]`).click();
  await expect(page.locator('html')).toHaveAttribute('data-mode', mode, { timeout: 8000 });
  await expect(page.locator('#mode-ghost')).toHaveCount(0, { timeout: 8000 });
}

// Memilih bahasa lewat pemilih di navigasi.
export async function setLang(page, lang) {
  const option = page.locator(`#lang-toggle [data-value="${lang}"]`);
  if (await option.count()) await option.click();
  else await page.locator(`#lang-toggle button[data-lang="${lang}"]`).click();
  await expect(page.locator('html')).toHaveAttribute('lang', lang);
}

// Apakah isi terakhir sebuah bagian bisa dibawa ke dalam layar
// tanpa tertutup bagian lain? Halaman digulir di dalam rentang bagian itu
// (dari puncaknya menyentuh puncak layar sampai dasarnya menyentuh dasar layar)
// ke posisi yang menaruh isi terakhir di sepertiga atas layar. Isi yang memang
// berada di luar lebar layar (kartu yang menunggu di samping) dilewati.
export const reachLast = (page, id) => page.evaluate(async (sectionId) => {
  const settle = () => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
  const section = document.getElementById(sectionId);
  const anchor = document.querySelector(`[data-anchor-for="${sectionId}"]`);
  const top = anchor.getBoundingClientRect().top + window.scrollY;
  const end = top + section.offsetHeight - window.innerHeight;
  window.scrollTo(0, end);
  await settle();
  const items = [...section.querySelectorAll('h2, h3, p, li, a, button')].filter((el) => {
    if (el.getClientRects().length === 0 || el.closest('[aria-hidden="true"]')) return false;
    const box = el.getBoundingClientRect();
    const x = box.left + box.width / 2;
    return x >= 0 && x <= window.innerWidth;
  });
  const last = items[items.length - 1];
  const inside = last.getBoundingClientRect().top - section.getBoundingClientRect().top;
  window.scrollTo(0, Math.max(top, Math.min(top + inside - window.innerHeight * 0.3, end)));
  await settle();
  const rect = last.getBoundingClientRect();
  const hit = document.elementFromPoint(rect.left + rect.width / 2, rect.top + rect.height / 2);
  return { top: rect.top, bottom: rect.bottom, viewport: window.innerHeight, own: Boolean(hit && section.contains(hit)) };
}, id);

// Semua bagian menumpuk: isi terakhir tiap bagian harus bisa dicapai di dalam rentang
// gulir bagiannya sendiri, tanpa tertutup bagian berikutnya, bar atas, atau tab bar.
export const SECTION_IDS = {
  telko: ['beranda', 'tentang', 'skill', 'riwayat', 'proyek', 'kontak'],
  editor: ['beranda', 'showreel', 'karya', 'studio', 'alat', 'kontak'],
};

export async function expectReachable(page, mode) {
  for (const id of SECTION_IDS[mode]) {
    const result = await reachLast(page, id);
    expect(result.top, `${id}: isi terakhir di atas layar`).toBeGreaterThanOrEqual(0);
    expect(result.bottom, `${id}: isi terakhir di bawah layar`).toBeLessThanOrEqual(result.viewport + 1);
    expect(result.own, `${id}: isi terakhir tertutup bagian lain`).toBe(true);
  }
}

export { expect };

// Kontras teks sebuah elemen terhadap latar yang benar-benar ada di belakangnya (WCAG).
// Latar dihitung dengan menumpuk semua warna latar dari <html> sampai elemen itu,
// termasuk penanda pilihan (thumb/pil) yang digambar di belakang teksnya.
export const contrastOf = (locator) => locator.evaluate((el) => {
  const parse = (value) => {
    const m = value.match(/rgba?\(([^)]+)\)/);
    if (!m) return [0, 0, 0, 0];
    const [r, g, b, a = '1'] = m[1].split(/[\s,/]+/).filter(Boolean);
    return [Number(r), Number(g), Number(b), Number(a)];
  };
  const over = (top, base) => top.slice(0, 3).map((c, i) => c * top[3] + base[i] * (1 - top[3])).concat(1);
  const chain = [];
  for (let node = el; node; node = node.parentElement) chain.unshift(node);
  let bg = [255, 255, 255, 1];
  for (const node of chain) {
    bg = over(parse(getComputedStyle(node).backgroundColor), bg);
    const mark = node.querySelector(':scope > .seg__thumb, :scope > .tabbar__pill, :scope > .nav-link__capsule');
    if (mark) bg = over(parse(getComputedStyle(mark).backgroundColor), bg);
  }
  const fg = over(parse(getComputedStyle(el).color), bg);
  const lum = (c) => [0, 1, 2].map((i) => { const v = c[i] / 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; })
    .reduce((sum, v, i) => sum + v * [0.2126, 0.7152, 0.0722][i], 0);
  const [hi, lo] = [lum(fg), lum(bg)].sort((a, b) => b - a);
  return (hi + 0.05) / (lo + 0.05);
});

// Membuka halaman dan menunggu sampai hidup DAN berada di mode yang diminta alamatnya.
// Pindah dari / ke /#editor di tab yang sama adalah pergantian mode (transisi cairan
// ±2 detik, dan halaman kembali ke puncak), jadi ditunggu sampai selesai sebelum ada
// yang digulir atau diukur.
export async function openPage(page, path = '/') {
  const before = await page.locator('html').getAttribute('data-ready').catch(() => null)
    ? await page.locator('html').getAttribute('data-mode')
    : null;
  await page.goto(path);
  await expect(page.locator('html')).toHaveAttribute('data-ready', 'true');
  const mode = path.includes('#editor') ? 'editor' : 'telko';
  await expect(page.locator('html')).toHaveAttribute('data-mode', mode, { timeout: 8000 });
  if (before && before !== mode) await expect(page.locator('#mode-ghost')).toHaveCount(0, { timeout: 8000 });
}
