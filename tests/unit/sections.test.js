import { test } from 'node:test';
import assert from 'node:assert/strict';
import { content } from '../../src/content/content.js';
import { ICON_NAMES } from '../../src/lib/icon-paths.js';
import { sectionsFor, tabsFor } from '../../src/lib/sections.js';

test('bagian Telko: enam bagian; pendidikan dan sertifikat ada di dalam Tentang', () => {
  assert.deepEqual(sectionsFor('telko', content).map((s) => s.id),
    ['beranda', 'tentang', 'skill', 'riwayat', 'proyek', 'kontak']);
});

test('bagian Editor berurutan sesuai rancangan', () => {
  assert.deepEqual(sectionsFor('editor', content).map((s) => s.id),
    ['beranda', 'showreel', 'karya', 'studio', 'alat', 'kontak']);
});

test('tanpa alat buatan sendiri: bagian alat hilang', () => {
  const c = structuredClone(content);
  c.editor.tools = [];
  assert.deepEqual(sectionsFor('editor', c).map((s) => s.id), ['beranda', 'showreel', 'karya', 'studio', 'kontak']);
});

test('setiap bagian punya label dua bahasa', () => {
  for (const mode of ['telko', 'editor']) {
    for (const s of sectionsFor(mode, content)) assert.ok(s.label?.id && s.label?.en, `${mode}/${s.id}`);
  }
});

test('tab bar HP: paling banyak lima tab; dua bagian berbagi satu tab', () => {
  const telko = tabsFor('telko', content);
  assert.deepEqual(telko.map((tab) => tab.id), ['beranda', 'tentang', 'riwayat', 'proyek', 'kontak']);
  assert.deepEqual(telko[1].covers, ['tentang', 'skill']);
  const editor = tabsFor('editor', content);
  assert.deepEqual(editor.map((tab) => tab.id), ['beranda', 'showreel', 'studio', 'alat', 'kontak']);
  assert.deepEqual(editor[1].covers, ['showreel', 'karya']);
  assert.equal(editor[1].label.en, 'Work');
});

test('tab bar: semua bagian tercakup tepat sekali, tiap tab punya ikon dan label', () => {
  for (const mode of ['telko', 'editor']) {
    const tabs = tabsFor(mode, content);
    assert.ok(tabs.length <= 5);
    assert.deepEqual(tabs.flatMap((tab) => tab.covers), sectionsFor(mode, content).map((s) => s.id));
    for (const tab of tabs) {
      assert.ok(ICON_NAMES.includes(tab.icon), `${mode}/${tab.id}: ikon ${tab.icon}`);
      assert.ok(tab.label?.id && tab.label?.en);
      assert.ok(tab.label.id.length <= 10 && tab.label.en.length <= 10, `label tab terlalu panjang: ${tab.label.id} / ${tab.label.en}`);
    }
  }
});

test('tab bar tanpa alat buatan sendiri: empat tab', () => {
  const c = structuredClone(content);
  c.editor.tools = [];
  assert.deepEqual(tabsFor('editor', c).map((tab) => tab.id), ['beranda', 'showreel', 'studio', 'kontak']);
});
