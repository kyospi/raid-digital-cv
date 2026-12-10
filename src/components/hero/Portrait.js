'use client';

import { useEffect, useRef } from 'react';
import { useContent } from '../providers/content';
import { useLang } from '../providers/lang';
import { useMode } from '../providers/mode';

// Siluet pengganti bila foto sebuah mode dikosongkan (null) di content.js.
// Dua kostum: Telko (kemeja berkerah + lanyard), Editor (hoodie + headphone + beanie).
function Standin({ costume }) {
  return (
    <svg data-standin viewBox="0 0 460 650" aria-hidden="true" focusable="false">
      <path className="p-cloth" d="M36 650C36 500 84 432 172 410h116c88 22 136 90 136 240Z" />
      {costume === 'telko' ? (
        <>
          <path className="p-skin" d="M198 330h64v74q-32 44-64 0Z" />
          <path className="p-cloth-2" d="M170 408l60 68-26 34-58-84ZM290 408l-60 68 26 34 58-84Z" />
          <path className="p-line" d="M192 452l32 112M268 452l-32 112" />
          <rect className="p-card" x="205" y="558" width="50" height="66" rx="7" />
          <rect className="p-accent" x="215" y="570" width="30" height="8" rx="4" />
        </>
      ) : (
        <>
          <path className="p-cloth-2" d="M140 432c0-76 180-76 180 0-34-26-146-26-180 0Z" />
          <path className="p-skin" d="M198 330h64v66q-32 30-64 0Z" />
          <path className="p-line p-line--thick" d="M160 398c0 86 140 86 140 0" />
          <rect className="p-hair" x="140" y="356" width="40" height="64" rx="16" />
          <rect className="p-hair" x="280" y="356" width="40" height="64" rx="16" />
          <path className="p-line" d="M210 470v54M250 470v54" />
        </>
      )}
      <ellipse className="p-skin" cx="230" cy="238" rx="74" ry="92" />
      {costume === 'telko' ? (
        <path className="p-hair" d="M154 234c-8-84 42-108 84-106 54 2 82 44 68 110-10-42-30-56-74-54-42 2-66 16-78 50Z" />
      ) : (
        <>
          <path className="p-accent" d="M150 226c0-108 160-108 160 0v10H150Z" />
          <rect className="p-accent-2" x="144" y="216" width="172" height="30" rx="12" />
        </>
      )}
    </svg>
  );
}

export default function Portrait() {
  const content = useContent();
  const { t } = useLang();
  const { mode } = useMode();
  const photos = content.profile.photo ?? {};
  const src = photos[mode];
  const alt = mode === 'editor' ? content.ui.photoAltEditor : content.ui.photoAltTelko;
  const zoom = content.profile.photoZoom?.[mode] ?? 1;

  // Foto kedua mode dimuat dan diurai sejak halaman dibuka. Tanpa ini foto mode tujuan baru
  // diunduh saat mode diganti, dan selama itu foto lama masih tampil di halaman baru.
  const warm = useRef([]);
  useEffect(() => {
    warm.current = [photos.telko, photos.editor].filter(Boolean).map((url) => {
      const image = new Image();
      image.src = url;
      image.decode?.().catch(() => {});
      return image;
    });
  }, [photos.telko, photos.editor]);

  // Animasi masuk hanya untuk foto yang tampil saat halaman dibuka; foto yang muncul karena
  // ganti mode langsung di tempatnya (yang memperlihatkannya adalah transisi cairan).
  const first = useRef(true);
  const entering = first.current;
  useEffect(() => { first.current = false; }, []);

  return (
    <div className="portrait" data-portrait data-costume={mode} style={{ '--photo-zoom': zoom }}>
      {/* key: tiap mode punya elemen foto sendiri, jadi tidak pernah menampilkan gambar mode lain. */}
      {src ? <img key={mode} src={src} alt={t(alt)} data-enter={entering ? '' : undefined} /> : <Standin costume={mode} />}
    </div>
  );
}
