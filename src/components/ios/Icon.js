import { ICON_PATHS } from '@/lib/icon-paths';

// Ikon garis buatan sendiri. Hiasan saja: teks di sebelahnya yang dibaca pembaca layar.
export default function Icon({ name, size = 22, className }) {
  const d = ICON_PATHS[name];
  if (!d) return null;
  return (
    <svg className={className} viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      <path d={d} />
    </svg>
  );
}
