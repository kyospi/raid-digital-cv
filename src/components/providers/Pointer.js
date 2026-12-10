'use client';

import { createContext, useContext, useEffect, useMemo, useRef } from 'react';
import { motion, useInView, useMotionValue, useReducedMotion, useSpring, useTransform } from 'motion/react';
import { pointerRatio } from '@/lib/pointer';
import { useSection } from '../shared/StackSection';

// Parallax kursor. Satu pelacak untuk seluruh halaman: posisi mouse dijadikan dua
// nilai berpegas (-1 … 1), lalu tiap lapisan menggeser dirinya sejauh "depth"-nya.
// Hanya mouse (bukan sentuhan), dan mati bila perangkat meminta animasi dikurangi.
const PointerContext = createContext(null);
const SPRING = { stiffness: 70, damping: 20, mass: 0.6 };

export function PointerProvider({ children }) {
  const reduce = useReducedMotion();
  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const x = useSpring(rawX, SPRING);
  const y = useSpring(rawY, SPRING);

  useEffect(() => {
    const rest = () => {
      rawX.set(0);
      rawY.set(0);
    };
    if (reduce) {
      rest();
      return undefined;
    }
    const move = (event) => {
      if (event.pointerType !== 'mouse') return;
      rawX.set(pointerRatio(event.clientX, window.innerWidth));
      rawY.set(pointerRatio(event.clientY, window.innerHeight));
    };
    const root = document.documentElement;
    window.addEventListener('pointermove', move, { passive: true });
    window.addEventListener('blur', rest);
    root.addEventListener('pointerleave', rest);
    return () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('blur', rest);
      root.removeEventListener('pointerleave', rest);
    };
  }, [reduce, rawX, rawY]);

  const value = useMemo(() => ({ x, y }), [x, y]);
  return <PointerContext.Provider value={value}>{children}</PointerContext.Provider>;
}

// Dua nilai gerak posisi kursor (-1 … 1) untuk lapisan di dalam sebuah bagian.
// Nilainya 0 selama bagian itu tidak sedang tampil (belum masuk layar atau sudah
// tertutup), supaya lapisan yang tidak terlihat tidak ikut digerakkan tiap frame.
// `live` (MotionValue 0/1) menggantikan penanda dari bagian, mis. untuk hero.
export function usePointer(live) {
  const pointer = useContext(PointerContext);
  const section = useSection();
  const still = useMotionValue(0);
  const always = useMotionValue(1);
  const gate = live ?? section?.live ?? always;
  const x = useTransform([pointer?.x ?? still, gate], ([value, on]) => value * on);
  const y = useTransform([pointer?.y ?? still, gate], ([value, on]) => value * on);
  return { x, y };
}

// Geseran satu lapisan. `depth` = jarak terjauh (px) saat kursor di tepi layar;
// positif searah kursor (terasa dekat), negatif berlawanan (terasa jauh).
// baseX/baseY: gerak lain yang sudah ada di lapisan itu (mis. dari scroll), dijumlahkan.
export function useParallax(depth, { depthY = depth * 0.65, baseX, baseY, live } = {}) {
  const pointer = usePointer(live);
  const zero = useMotionValue(0);
  const x = useTransform([baseX ?? zero, pointer.x], ([base, value]) => base + value * depth);
  const y = useTransform([baseY ?? zero, pointer.y], ([base, value]) => base + value * depthY);
  return { x, y };
}

// Lapisan siap pakai: bergeser tipis mengikuti kursor selama terlihat di layar dan
// bagiannya belum tertutup penuh oleh bagian berikutnya.
export function Float({ as = 'div', depth, depthY, style, children, ...rest }) {
  const Tag = motion[as];
  const ref = useRef(null);
  const inView = useInView(ref);
  const seen = useMotionValue(0);
  useEffect(() => {
    seen.set(inView ? 1 : 0);
  }, [inView, seen]);
  const section = useSection();
  const open = useMotionValue(1);
  const live = useTransform([seen, section?.live ?? open], ([a, b]) => a * b);
  const shift = useParallax(depth, depthY === undefined ? { live } : { depthY, live });
  return <Tag ref={ref} data-parallax="" style={{ ...style, x: shift.x, y: shift.y }} {...rest}>{children}</Tag>;
}
