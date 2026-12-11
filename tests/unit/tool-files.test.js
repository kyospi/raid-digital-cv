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

// Klip karya dan ikon game: file-nya harus ada dan ringan.
for (const work of content.editor.works) {
  test(`karya ${work.id}: video MP4 ≤ 10 MB dan poster JPG ada`, () => {
    const video = new URL(`../../public${work.src}`, import.meta.url);
    assert.equal(readFileSync(video).subarray(4, 8).toString('latin1'), 'ftyp');
    assert.ok(statSync(video).size <= 10 * 1024 * 1024);
    assert.deepEqual([...readFileSync(new URL(`../../public${work.poster}`, import.meta.url)).subarray(0, 2)], [0xff, 0xd8]);
  });
}
test('ikon game: ketujuh game punya ikon WebP di bawah 40 KB', () => {
  assert.equal(content.editor.games.length, 7);
  for (const game of content.editor.games) {
    const file = new URL(`../../public${game.art}`, import.meta.url);
    assert.equal(readFileSync(file).subarray(8, 12).toString('latin1'), 'WEBP', game.id);
    assert.ok(statSync(file).size < 40 * 1024, game.id);
  }
});
