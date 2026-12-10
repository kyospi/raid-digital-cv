'use client';

import { useRef } from 'react';
import { motion, useInView } from 'motion/react';
import { useSection } from '../shared/StackSection';

const EASE = [0.2, 0.7, 0.2, 1];
const HIDDEN = { opacity: 0, y: 40, scale: 0.96, filter: 'blur(10px)' };
// Setelah sampai, filter dilepas supaya isi tidak terus digambar lewat lapisan filter.
const SHOWN = { opacity: 1, y: 0, scale: 1, filter: 'blur(0px)', transitionEnd: { filter: 'none' } };

// Isi yang naik, membesar sedikit, dan menajam saat bagiannya terlihat, berurutan lewat `delay`.
// "Terlihat" = sudah masuk layar DAN bagiannya belum tertutup bagian berikutnya,
// jadi animasinya terulang saat bagian dibuka lagi dengan gulir balik.
// Isinya selalu ada di HTML; tanpa JavaScript aturan <noscript> di layout.js
// memaksanya terlihat.
export default function Reveal({ as = 'div', delay = 0, className, children, ...rest }) {
  const ref = useRef(null);
  const inView = useInView(ref, { margin: '0px 0px -10% 0px' });
  const covered = useSection()?.covered ?? false;
  const shown = inView && !covered;
  const Tag = motion[as];
  return (
    <Tag
      ref={ref}
      className={className}
      data-reveal
      initial={HIDDEN}
      animate={shown ? SHOWN : HIDDEN}
      transition={{ duration: 0.85, ease: EASE, delay: shown ? delay : 0 }}
      {...rest}
    >
      {children}
    </Tag>
  );
}
