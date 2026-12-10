'use client';

import { motion } from 'motion/react';
import { useParallax } from '../providers/Pointer';

// Garis pandu tegak di latar bagian. Bergeser tipis berlawanan arah kursor,
// sehingga isi bagian terasa berada di depannya.
export default function Guides({ className = 'sec-guides', live }) {
  const { x } = useParallax(-10, { live });
  return (
    <motion.div className={className} data-parallax="" style={{ x }} aria-hidden="true"><i /><i /><i /><i /></motion.div>
  );
}
