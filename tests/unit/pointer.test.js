import { test } from 'node:test';
import assert from 'node:assert/strict';
import { pointerRatio } from '../../src/lib/pointer.js';

test('pointerRatio: tengah layar 0, tepi kiri -1, tepi kanan 1', () => {
  assert.equal(pointerRatio(500, 1000), 0);
  assert.equal(pointerRatio(0, 1000), -1);
  assert.equal(pointerRatio(1000, 1000), 1);
  assert.equal(pointerRatio(750, 1000), 0.5);
});

test('pointerRatio: posisi di luar layar dibatasi, ukuran nol menghasilkan 0', () => {
  assert.equal(pointerRatio(-40, 1000), -1);
  assert.equal(pointerRatio(1400, 1000), 1);
  assert.equal(pointerRatio(10, 0), 0);
});
