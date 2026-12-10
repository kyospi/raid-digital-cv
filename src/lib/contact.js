// Teks kecil di baris kontak: alamat email, atau nama akun (@nama) dari tautannya.
// Tautan tanpa nama akun ditampilkan sebagai alamat situsnya.
export function contactHandle(url) {
  const value = String(url ?? '').trim();
  if (!value) return '';
  if (/^mailto:/i.test(value)) return value.replace(/^mailto:/i, '').split('?')[0];
  try {
    const { hostname, pathname } = new URL(value);
    const [name] = pathname.split('/').filter(Boolean);
    return name ? `@${name.replace(/^@/, '')}` : hostname.replace(/^www\./, '');
  } catch {
    return value;
  }
}

// Daftar kontak untuk satu mode. Kontak dengan `modes` hanya tampil di mode yang disebut;
// di mode Editor, kontak yang punya `editorUrl` memakainya.
export function contactsFor(contacts, mode) {
  return (contacts ?? [])
    .filter((contact) => !contact.modes || contact.modes.includes(mode))
    .map((contact) => (mode === 'editor' && contact.editorUrl ? { ...contact, url: contact.editorUrl } : contact));
}
