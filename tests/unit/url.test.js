import { test } from 'node:test';
import assert from 'node:assert/strict';
import { externalProps, safeUrl } from '../../src/lib/url.js';

test('externalProps: hanya tautan web yang dibuka di tab baru', () => {
  const newTab = { target: '_blank', rel: 'noopener' };
  assert.deepEqual(externalProps('https://github.com/kyospi'), newTab);
  assert.deepEqual(externalProps('instagram.com/raid'), newTab);
  assert.deepEqual(externalProps('mailto:halo@contoh.id'), {});
  assert.deepEqual(externalProps('tel:+6281234'), {});
  assert.deepEqual(externalProps('/cv'), {});
});

test('safeUrl: domain tanpa skema dilengkapi https://', () => {
  assert.equal(safeUrl('instagram.com/raid'), 'https://instagram.com/raid');
  assert.equal(safeUrl('wa.me/6281234'), 'https://wa.me/6281234');
});

test('safeUrl: tautan yang sudah benar dan path lokal tidak diubah', () => {
  for (const url of ['https://github.com/kyospi', 'mailto:halo@contoh.id', 'tel:+6281234', '/assets/x.pdf', '#karya']) {
    assert.equal(safeUrl(url), url);
  }
});

test('safeUrl: skema berbahaya dan nilai kosong menjadi #', () => {
  assert.equal(safeUrl('javascript:alert(1)'), '#');
  assert.equal(safeUrl('data:text/html,hi'), '#');
  assert.equal(safeUrl(null), '#');
});
