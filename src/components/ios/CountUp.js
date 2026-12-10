'use client';

import { useEffect, useRef, useState } from 'react';
import { animate, useInView, useReducedMotion } from 'motion/react';

// Angka yang menghitung naik dari nol saat pertama terlihat ("2.5M", "3,46").
// Teks awalnya (juga tanpa JavaScript, atau bila animasi dikurangi) adalah nilai akhirnya.
export default function CountUp({ value }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true });
  const reduce = useReducedMotion();
  const [text, setText] = useState(value);

  useEffect(() => {
    setText(value);
    const match = /^(\d+(?:[.,]\d+)?)(.*)$/.exec(value);
    if (!match || !inView || reduce) return undefined;
    const [, number, suffix] = match;
    const comma = number.includes(',');
    const decimals = (number.split(/[.,]/)[1] ?? '').length;
    const format = (n) => `${comma ? n.toFixed(decimals).replace('.', ',') : n.toFixed(decimals)}${suffix}`;
    const controls = animate(0, Number(number.replace(',', '.')), {
      duration: 1.2,
      ease: [0.2, 0.7, 0.2, 1],
      onUpdate: (n) => setText(format(n)),
      onComplete: () => setText(value),
    });
    return () => controls.stop();
  }, [value, inView, reduce]);

  // data-value: CSS memesan lebar nilai akhirnya (ios.css), jadi tata letak tidak bergeser selama menghitung.
  return <span ref={ref} className="countup" data-value={value}>{text}</span>;
}
