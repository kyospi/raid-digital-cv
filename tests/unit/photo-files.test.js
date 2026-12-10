import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { content } from '../../src/content/content.js';

// Foto hero: file harus ada, ringan, berlatar transparan, dan tanpa metadata
// (foto dari HP menyimpan lokasi GPS di EXIF).
const photos = Object.entries(content.profile.photo).filter(([, src]) => src);

test('foto Telko sudah dipasang', () => {
  assert.ok(content.profile.photo.telko, 'profile.photo.telko masih kosong');
});

for (const [mode, src] of photos) {
  test(`foto ${mode}: WebP transparan di bawah 200 KB, tanpa EXIF atau XMP`, () => {
    const file = new URL(`../../public${src}`, import.meta.url);
    assert.ok(existsSync(file), `${src} tidak ada di public/`);
    const bytes = readFileSync(file);
    assert.equal(bytes.subarray(0, 4).toString('latin1'), 'RIFF');
    assert.equal(bytes.subarray(8, 12).toString('latin1'), 'WEBP');
    assert.ok(statSync(file).size < 200 * 1024, 'foto harus di bawah 200 KB');
    // WebP ber-alpha memakai wadah VP8X dengan bendera alpha (0x10).
    assert.equal(bytes.subarray(12, 16).toString('latin1'), 'VP8X');
    assert.equal(bytes[20] & 0x10, 0x10, 'foto harus punya kanal alpha (latar transparan)');
    assert.equal(bytes[20] & 0x08, 0, 'foto tidak boleh memuat EXIF');
    assert.equal(bytes[20] & 0x04, 0, 'foto tidak boleh memuat XMP');
    assert.equal(bytes.includes(Buffer.from('EXIF')), false);
  });
}
