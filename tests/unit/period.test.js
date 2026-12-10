import { test } from 'node:test';
import assert from 'node:assert/strict';
import { period } from '../../src/lib/period.js';

const t = (value) => (typeof value === 'string' ? value : value.en);

test('period: rentang tahun, masih berjalan, dan satu tahun', () => {
  assert.equal(period({ start: 2020, end: 2022 }, 'present', t), '2020 – 2022');
  assert.equal(period({ start: 2020, end: null }, 'present', t), '2020 – present');
  assert.equal(period({ year: 2024 }, 'present', t), '2024');
});

test('period: teks masa (period) dipakai apa adanya dan mengalahkan tahun', () => {
  assert.equal(period({ year: 2026, period: { id: 'Mar – Agu 2026', en: 'Mar – Aug 2026' } }, 'present', t), 'Mar – Aug 2026');
});
