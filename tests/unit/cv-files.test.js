import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, statSync } from 'node:fs';

for (const lang of ['id', 'en']) {
  test(`public/cv-raid-${lang}.pdf ada, berupa PDF, dan di bawah 1 MB`, () => {
    const file = new URL(`../../public/cv-raid-${lang}.pdf`, import.meta.url);
    assert.equal(readFileSync(file).subarray(0, 4).toString('latin1'), '%PDF');
    assert.ok(statSync(file).size < 1024 * 1024, 'ukuran PDF harus di bawah 1 MB');
  });
}

// CV yang baik ringkas: paling banyak dua halaman. Halaman dihitung dari objek
// /Type /Page di dalam berkas PDF.
for (const lang of ['id', 'en']) {
  test(`public/cv-raid-${lang}.pdf paling banyak dua halaman`, () => {
    const file = new URL(`../../public/cv-raid-${lang}.pdf`, import.meta.url);
    const pages = (readFileSync(file).toString('latin1').match(/\/Type\s*\/Page(?!s)/g) ?? []).length;
    assert.ok(pages >= 1 && pages <= 2, `jumlah halaman: ${pages}`);
  });
}
