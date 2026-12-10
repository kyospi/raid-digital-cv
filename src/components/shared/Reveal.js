'use client';

import { Fragment, useRef } from 'react';
import { motion, useInView } from 'motion/react';
import { useSection } from './StackSection';

const EASE = [0.2, 0.7, 0.2, 1];
const rise = {
  hidden: { opacity: 0, y: 34 },
  show: { opacity: 1, y: 0, transition: { duration: 0.8, ease: EASE } },
};
const word = {
  hidden: { y: '110%' },
  show: { y: 0, transition: { duration: 0.7, ease: EASE } },
};

// Terlihat = sudah masuk layar DAN bagiannya belum tertutup bagian berikutnya.
// Karena itu animasi diulang saat bagian dibuka lagi dengan scroll balik.
function useShown(ref) {
  const inView = useInView(ref, { margin: '0px 0px -10% 0px' });
  const covered = useSection()?.covered ?? false;
  return inView && !covered;
}

// Kelompok yang anak-anaknya (<Item>) masuk berurutan.
export function Reveal({ as = 'div', delay = 0, gap = 0.09, className, children, ...rest }) {
  const ref = useRef(null);
  const shown = useShown(ref);
  const Tag = motion[as];
  const group = { hidden: {}, show: { transition: { staggerChildren: gap, delayChildren: delay } } };
  return (
    <Tag ref={ref} className={className} variants={group} initial="hidden" animate={shown ? 'show' : 'hidden'} {...rest}>
      {children}
    </Tag>
  );
}

export function Item({ as = 'div', className, children, ...rest }) {
  const Tag = motion[as];
  return <Tag className={className} variants={rise} data-reveal {...rest}>{children}</Tag>;
}

// Teks yang muncul kata demi kata. Pembaca layar mendapat teks utuhnya.
export function WordReveal({ text, as = 'p', id, className, delay = 0 }) {
  const ref = useRef(null);
  const shown = useShown(ref);
  const Tag = motion[as];
  const group = { hidden: {}, show: { transition: { staggerChildren: 0.04, delayChildren: delay } } };
  return (
    <Tag ref={ref} id={id} className={className} variants={group} initial="hidden" animate={shown ? 'show' : 'hidden'}>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {String(text).split(' ').map((part, i) => (
          // Spasi diletakkan di luar .word supaya tidak ikut terpotong.
          // eslint-disable-next-line react/no-array-index-key
          <Fragment key={i}><span className="word"><motion.span variants={word}>{part}</motion.span></span>{' '}</Fragment>
        ))}
      </span>
    </Tag>
  );
}
