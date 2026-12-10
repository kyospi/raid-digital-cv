'use client';

import { WordReveal } from './Reveal';
import StackSection from './StackSection';

// Kerangka satu bagian halaman: menempel di layar lalu ditutupi bagian berikutnya
// (StackSection), berjudul h2 yang muncul kata demi kata.
export default function Section({ id, title, lead, tone = 'base', className = '', children }) {
  const titleId = `${id}-title`;
  return (
    <StackSection id={id} tone={tone} className={`section ${className}`} labelledBy={titleId}>
      <div className="section__inner">
        <header className="section__head">
          <WordReveal as="h2" id={titleId} className="section__title" text={title} />
          {lead ? <p className="section__lead">{lead}</p> : null}
        </header>
        {children}
      </div>
    </StackSection>
  );
}
