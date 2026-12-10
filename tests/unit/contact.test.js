import { test } from 'node:test';
import assert from 'node:assert/strict';
import { contactHandle, contactsFor } from '../../src/lib/contact.js';

test('nama yang ditampilkan di baris kontak: alamat email atau @akun', () => {
  assert.equal(contactHandle('mailto:nama@contoh.id'), 'nama@contoh.id');
  assert.equal(contactHandle('mailto:nama@contoh.id?subject=Halo'), 'nama@contoh.id');
  assert.equal(contactHandle('https://github.com/kyospi'), '@kyospi');
  assert.equal(contactHandle('https://www.tiktok.com/@kyoushvi'), '@kyoushvi');
  assert.equal(contactHandle('https://www.instagram.com/kyoushvi/'), '@kyoushvi');
  assert.equal(contactHandle('https://www.youtube.com/@kanal?si=abc'), '@kanal');
});

test('tautan tanpa nama akun ditampilkan sebagai alamat situsnya', () => {
  assert.equal(contactHandle('https://contoh.id/'), 'contoh.id');
  assert.equal(contactHandle('https://www.contoh.id'), 'contoh.id');
  assert.equal(contactHandle(''), '');
  assert.equal(contactHandle(null), '');
});

test('contactsFor: mode Editor memakai editorUrl bila ada; mode Telko dan kontak lain tidak berubah', () => {
  const list = [
    { platform: 'email', url: 'mailto:a@contoh.com', editorUrl: 'mailto:b@contoh.com' },
    { platform: 'github', url: 'https://github.com/x' },
  ];
  assert.deepEqual(contactsFor(list, 'telko').map((item) => item.url), ['mailto:a@contoh.com', 'https://github.com/x']);
  assert.deepEqual(contactsFor(list, 'editor').map((item) => item.url), ['mailto:b@contoh.com', 'https://github.com/x']);
  assert.equal(list[0].url, 'mailto:a@contoh.com');
  assert.deepEqual(contactsFor(undefined, 'editor'), []);
});

test('contactsFor: kontak dengan `modes` hanya tampil di mode yang disebut', () => {
  const list = [
    { platform: 'email', url: 'mailto:a@contoh.com' },
    { platform: 'github', url: 'https://github.com/x' },
    { platform: 'tiktok', url: 'https://www.tiktok.com/@x', modes: ['editor'] },
  ];
  assert.deepEqual(contactsFor(list, 'telko').map((item) => item.platform), ['email', 'github']);
  assert.deepEqual(contactsFor(list, 'editor').map((item) => item.platform), ['email', 'github', 'tiktok']);
});
