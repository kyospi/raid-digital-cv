'use client';

import { Item, Reveal, WordReveal } from './Reveal';

// Kepala bagian: nomor urut kecil dengan garis, lalu judul besar.
export default function SectionHead({ index, title, id, className = '' }) {
  return (
    <header className={`sec-head ${className}`}>
      <Reveal>
        <Item as="p" className="sec-head__no"><span>{String(index).padStart(2, '0')}</span><i aria-hidden="true" /></Item>
      </Reveal>
      <WordReveal as="h2" id={id} className="sec-head__title" text={title} delay={0.08} />
    </header>
  );
}
