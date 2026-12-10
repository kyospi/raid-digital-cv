'use client';

import { createContext, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { motion, useMotionValue, useReducedMotion, useScroll, useTransform } from 'motion/react';
import { useSmoothScroll } from '../providers/SmoothScroll';

const SectionContext = createContext(null);

// Dipakai isi bagian: { enter, through, cover, pin, live } (MotionValue 0..1) dan `covered`.
// - enter: puncak bagian naik dari dasar layar (0) sampai puncak layar (1).
// - through: seberapa jauh bagian sudah dilewati dari awal sampai akhirnya.
// - cover: bagian berikutnya naik menutupi bagian ini (1 = tertutup penuh).
// - pin: untuk bagian yang lebih tinggi dari layar ("adegan"): 0 saat puncaknya
//   menyentuh puncak layar, 1 saat dasarnya menyentuh dasar layar.
// - live: 1 selama bagian sedang tampil (sudah masuk layar dan belum tertutup penuh),
//   selain itu 0. Dipakai parallax kursor supaya bagian yang tidak terlihat tidak digerakkan.
export const useSection = () => useContext(SectionContext);

const clamp = (value) => Math.min(1, Math.max(0, value));

// Bagian yang "menempel" lalu ditutupi bagian berikutnya. Bagian yang lebih
// tinggi dari layar menempel dengan `top` negatif (tinggi layar − tinggi
// bagian), sehingga seluruh isinya lewat dulu sebelum ditutupi.
// `tone` boleh berupa fungsi (pin) => nama, untuk bagian yang latarnya berubah.
export default function StackSection({ id, tone = 'base', className = '', style, labelledBy, children }) {
  const anchor = useRef(null);
  const section = useRef(null);
  const box = useRef({ top: 0, height: 1, viewport: 1 });
  const [covered, setCovered] = useState(false);
  const reduce = useReducedMotion();
  const { scrollY } = useScroll();
  const { scrollTo } = useSmoothScroll();
  const enter = useMotionValue(0);
  const through = useMotionValue(0);
  const cover = useMotionValue(0);
  const pin = useMotionValue(0);
  const live = useMotionValue(0);
  const toneRef = useRef(tone);
  toneRef.current = tone;

  useEffect(() => {
    const update = (y) => {
      const { top, height, viewport } = box.current;
      const entered = clamp((y + viewport - top) / viewport);
      enter.set(entered);
      through.set(clamp((y + viewport * 0.8 - top) / height));
      const hidden = clamp((y - top - height + viewport) / viewport);
      cover.set(hidden);
      live.set(entered > 0 && hidden < 0.999 ? 1 : 0);
      setCovered(hidden > 0.9);
      if (section.current) section.current.dataset.covered = hidden >= 0.999 ? 'true' : 'false';
      const pinned = clamp((y - top) / Math.max(1, height - viewport));
      pin.set(pinned);
      if (typeof toneRef.current === 'function' && section.current) section.current.dataset.tone = toneRef.current(pinned);
    };
    const measure = () => {
      if (!section.current || !anchor.current) return;
      const viewport = window.innerHeight;
      const height = Math.max(1, section.current.offsetHeight);
      box.current = { top: anchor.current.offsetTop, height, viewport };
      // Langsung ke DOM (bukan state) supaya posisi menempel tidak tertinggal satu render.
      section.current.style.top = `${Math.min(0, viewport - height)}px`;
      update(window.scrollY);
    };
    measure();
    // Tinggi bagian ini atau bagian di atasnya bisa berubah (bahasa, font, lebar layar).
    const observer = new ResizeObserver(measure);
    observer.observe(section.current);
    if (section.current.parentElement) observer.observe(section.current.parentElement);
    window.addEventListener('resize', measure);
    const stop = scrollY.on('change', update);
    return () => {
      observer.disconnect();
      window.removeEventListener('resize', measure);
      stop();
    };
  }, [scrollY, enter, through, cover, pin, live]);

  // Fokus keyboard ke tombol/tautan di bagian yang sedang tertutup bagian
  // berikutnya (mis. Shift+Tab dari bawah): gulung supaya fokusnya terlihat.
  const reveal = (event) => {
    const target = event.target;
    if (target === section.current || !target.matches?.(':focus-visible')) return;
    const { top, height, viewport } = box.current;
    const rect = target.getBoundingClientRect();
    const edge = top + height - window.scrollY; // puncak bagian berikutnya di layar
    if (rect.top >= 0 && rect.bottom <= Math.min(edge, viewport)) return;
    const inside = rect.top - section.current.getBoundingClientRect().top;
    scrollTo(Math.max(top, Math.min(top + inside - viewport * 0.35, top + height - viewport)), { immediate: true });
  };

  // Saat ditutupi, isi bagian mundur sedikit dan meredup.
  const scale = useTransform(cover, (value) => (reduce ? 1 : 1 - value * 0.05));
  const shade = useTransform(cover, (value) => (reduce ? 0 : value * 0.4));
  const value = useMemo(() => ({ enter, through, cover, pin, live, covered }), [enter, through, cover, pin, live, covered]);

  return (
    <>
      <div ref={anchor} data-anchor-for={id} aria-hidden="true" />
      <section ref={section} id={id} data-section data-tone={typeof tone === 'function' ? tone(0) : tone} className={`stack ${className}`} style={style} tabIndex={-1} aria-labelledby={labelledBy} onFocus={reveal} suppressHydrationWarning>
        <SectionContext.Provider value={value}>
          <motion.div className="stack__body" style={{ scale }}>{children}</motion.div>
        </SectionContext.Provider>
        <motion.div className="stack__shade" style={{ opacity: shade }} aria-hidden="true" />
      </section>
    </>
  );
}

// Nilai gerak untuk lapisan hiasan: bergeser `distance` px selama bagian dilewati.
export function useDrift(distance) {
  const sectionValue = useSection();
  const reduce = useReducedMotion();
  const fallback = useMotionValue(0.5);
  return useTransform(sectionValue?.through ?? fallback, (value) => (reduce ? 0 : (value - 0.5) * distance));
}
