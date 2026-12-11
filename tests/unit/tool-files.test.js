import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, statSync } from 'node:fs';
import { content } from '../../src/content/content.js';

// Video demo alat harus ada, ringan, dan tanpa suara; posternya harus ada.
for (const tool of content.editor.tools.filter((item) => !item.demo.image)) {
  test(`demo ${tool.id}: video MP4 di bawah 2 MB dan poster JPG ada`, () => {
    const video = new URL(`../../public${tool.demo.src}`, import.meta.url);
    const poster = new URL(`../../public${tool.demo.poster}`, import.meta.url);
    const head = readFileSync(video).subarray(4, 8).toString('latin1');
    assert.equal(head, 'ftyp');
    assert.ok(statSync(video).size < 2 * 1024 * 1024, 'video harus di bawah 2 MB');
    assert.equal(readFileSync(video).includes(Buffer.from('mp4a')), false, 'video demo tidak boleh memuat trek suara');
    assert.deepEqual([...readFileSync(poster).subarray(0, 2)], [0xff, 0xd8]);
  });
}

// Demo berupa tangkapan layar: WebP ringan tanpa metadata.
for (const tool of content.editor.tools.filter((item) => item.demo.image)) {
  test(`demo ${tool.id}: tangkapan layar WebP di bawah 200 KB`, () => {
    const file = new URL(`../../public${tool.demo.image}`, import.meta.url);
    const bytes = readFileSync(file);
    assert.equal(bytes.subarray(0, 4).toString('latin1'), 'RIFF');
    assert.equal(bytes.subarray(8, 12).toString('latin1'), 'WEBP');
    assert.ok(statSync(file).size < 200 * 1024);
    assert.equal(bytes.includes(Buffer.from('EXIF')), false);
  });
}

// Ukuran gambar sebuah MP4, dibaca dari kotak 'tkhd' trek videonya (lebar dan tinggi
// tersimpan sebagai bilangan 16.16 di 8 byte terakhir kotak itu).
function videoSize(buffer) {
  for (let at = buffer.indexOf('tkhd', 0, 'latin1'); at !== -1; at = buffer.indexOf('tkhd', at + 4, 'latin1')) {
    const end = at - 4 + buffer.readUInt32BE(at - 4);
    const width = buffer.readUInt32BE(end - 8) >>> 16;
    const height = buffer.readUInt32BE(end - 4) >>> 16;
    if (width && height) return [width, height];
  }
  return null;
}

// Klip karya dan ikon game: file-nya harus ada dan ringan. Klip biasa 720×1280 (≤ 10 MB);
// klip utama boleh 1080×1920 (≤ 25 MB).
for (const work of content.editor.works) {
  test(`karya ${work.id}: video MP4 dalam batas ukuran dan poster JPG ada`, () => {
    const video = new URL(`../../public${work.src}`, import.meta.url);
    const data = readFileSync(video);
    assert.equal(data.subarray(4, 8).toString('latin1'), 'ftyp');
    const [width, height] = videoSize(data);
    assert.ok([720, 1080].includes(width) && height === width * 16 / 9, `${width}×${height}`);
    assert.ok(statSync(video).size <= (width === 1080 ? 25 : 10) * 1024 * 1024);
    assert.deepEqual([...readFileSync(new URL(`../../public${work.poster}`, import.meta.url)).subarray(0, 2)], [0xff, 0xd8]);
  });
}
test('klip pertama (yang tampil di Showreel) beresolusi penuh 1080×1920', () => {
  const [first] = content.editor.works;
  assert.deepEqual(videoSize(readFileSync(new URL(`../../public${first.src}`, import.meta.url))), [1080, 1920]);
});
test('ikon game: ketujuh game punya ikon WebP di bawah 40 KB', () => {
  assert.equal(content.editor.games.length, 7);
  for (const game of content.editor.games) {
    const file = new URL(`../../public${game.art}`, import.meta.url);
    assert.equal(readFileSync(file).subarray(8, 12).toString('latin1'), 'WEBP', game.id);
    assert.ok(statSync(file).size < 40 * 1024, game.id);
  }
});
