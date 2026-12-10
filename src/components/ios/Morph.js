'use client';

import { useLayoutEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { SPRING } from './motion';

// Wadah yang berubah bentuk. Saat isinya berganti (panel lain, daftar lain),
// tingginya berpindah dengan pegas ke ukuran isi yang baru, tidak melompat.
// Isi barunya masuk dengan animasi CSS (.morph-in / .stagger di ios.css).
export default function Morph({ className = '', children, ...rest }) {
  const reduce = useReducedMotion();
  const inner = useRef(null);
  const [height, setHeight] = useState(null);

  useLayoutEffect(() => {
    const el = inner.current;
    if (!el || typeof ResizeObserver === 'undefined') return undefined;
    const observer = new ResizeObserver(() => setHeight(el.offsetHeight));
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <motion.div
      className={`morph ${className}`}
      initial={false}
      animate={height === null ? undefined : { height }}
      transition={reduce ? { duration: 0 } : SPRING}
      {...rest}
    >
      <div ref={inner} className="morph__inner">{children}</div>
    </motion.div>
  );
}
