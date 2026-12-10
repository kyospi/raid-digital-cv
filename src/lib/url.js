// Tautan yang diizinkan: http(s), mailto, tel, path lokal, dan jangkar (#id).
// Domain tanpa skema (instagram.com/raid) dilengkapi https://.
// Selain itu (javascript:, data:, kosong) menjadi '#'.
export function safeUrl(url) {
  const value = String(url ?? '').trim();
  if (/^(https?:|mailto:|tel:)/i.test(value)) return value;
  if (/^(\/(?!\/)|\.\.?\/|#[\w-]+$)/.test(value)) return value;
  if (/^[a-z0-9-]+(\.[a-z0-9-]+)+([/?#]|$)/i.test(value)) return `https://${value}`;
  return '#';
}

// Atribut tautan: hanya tautan web (http/https) yang dibuka di tab baru.
// mailto:, tel:, dan path lokal dibiarkan memakai perilaku bawaan browser.
export function externalProps(url) {
  return /^https?:/i.test(safeUrl(url)) ? { target: '_blank', rel: 'noopener' } : {};
}
