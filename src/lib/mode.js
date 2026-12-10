// Mode situs: 'telko' (bawaan) atau 'editor'. Hash URL: #telko / #editor.
export const MODES = ['telko', 'editor'];

export function modeFromHash(hash) {
  return String(hash ?? '').replace(/^#/, '').toLowerCase() === 'editor' ? 'editor' : 'telko';
}
