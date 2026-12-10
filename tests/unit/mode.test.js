import { test } from 'node:test';
import assert from 'node:assert/strict';
import { MODES, modeFromHash } from '../../src/lib/mode.js';

test('modeFromHash: tanpa hash dan hash lain berarti telko', () => {
  assert.equal(modeFromHash(''), 'telko');
  assert.equal(modeFromHash('#telko'), 'telko');
  assert.equal(modeFromHash('#foo'), 'telko');
  assert.equal(modeFromHash(undefined), 'telko');
});

test('modeFromHash: #editor berarti editor, tanpa peduli huruf besar', () => {
  assert.equal(modeFromHash('#editor'), 'editor');
  assert.equal(modeFromHash('#EDITOR'), 'editor');
});

test('MODES berisi telko lalu editor', () => {
  assert.deepEqual(MODES, ['telko', 'editor']);
});
