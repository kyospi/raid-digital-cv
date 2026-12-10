// Menjadikan halaman /cv sebagai PDF A4: public/cv-raid-id.pdf dan
// public/cv-raid-en.pdf (tujuan tombol "Unduh CV").
//
// Cara pakai:  npm run cv     (membangun situs dulu, lalu menjalankan skrip ini)
// Butuh Chromium milik Playwright (npx playwright install chromium).
import { spawn } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const port = 4188;
const base = `http://localhost:${port}`;

// Dijalankan lewat node langsung (bukan node_modules/.bin) supaya juga jalan di Windows.
const server = spawn(process.execPath, [path.join(root, 'node_modules/next/dist/bin/next'), 'start', '-p', String(port)], { cwd: root, stdio: 'ignore' });
const stop = () => { if (!server.killed) server.kill(); };
process.on('exit', stop);

async function waitUntilUp() {
  for (let i = 0; i < 80; i += 1) {
    try {
      if ((await fetch(`${base}/cv`)).ok) return;
    } catch {
      // Server belum siap.
    }
    await new Promise((resolve) => setTimeout(resolve, 250));
  }
  throw new Error('Server tidak menyala. Jalankan "npm run build" dulu.');
}

try {
  await waitUntilUp();
  const browser = await chromium.launch();
  const page = await browser.newPage();
  for (const lang of ['id', 'en']) {
    await page.goto(`${base}/cv?lang=${lang}`);
    await page.locator(`html[lang="${lang}"] .cv h1`).waitFor();
    await page.evaluate(() => document.fonts.ready);
    const file = path.join(root, 'public', `cv-raid-${lang}.pdf`);
    await page.pdf({ path: file, format: 'A4', printBackground: true, preferCSSPageSize: true });
    console.log(`cv-raid-${lang}.pdf: selesai`);
  }
  await browser.close();
} finally {
  stop();
}
