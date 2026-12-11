import { test } from 'node:test';
import assert from 'node:assert/strict';
import { showreelSource } from '../../src/lib/showreel.js';
import { content } from '../../src/content/content.js';

const work = (n) => ({ id: `w${n}`, src: `/assets/video/w${n}.mp4`, poster: `/assets/poster/w${n}.jpg` });

test('showreelSource: memakai showreel bila ada', () => {
  const showreel = { src: '/assets/video/s.mp4', poster: '/assets/poster/s.jpg' };
  assert.deepEqual(showreelSource({ showreel, works: [work(1)] }), showreel);
});

test('showreelSource: tanpa showreel memakai karya pertama', () => {
  assert.deepEqual(showreelSource({ showreel: null, works: [work(1), work(2)] }), { src: '/assets/video/w1.mp4', poster: '/assets/poster/w1.jpg' });
});

test('showreelSource: tanpa showreel dan tanpa karya menghasilkan null', () => {
  assert.equal(showreelSource({ showreel: null, works: [] }), null);
  assert.equal(showreelSource({}), null);
});

test('klip pertama galeri, yang juga tampil di Showreel, adalah Darkside (work-8)', () => {
  const { works } = content.editor;
  assert.equal(works.length, 8);
  assert.equal(works[0].id, 'work-8');
  assert.equal(works[0].title.en, 'Darkside');
  assert.equal(works[1].id, 'work-7'); // klip lama bergeser satu tempat, urutannya tetap
  assert.deepEqual(showreelSource(content.editor), { src: '/assets/video/work-8.mp4', poster: '/assets/poster/work-8.jpg' });
});
