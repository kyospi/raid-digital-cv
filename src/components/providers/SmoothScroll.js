'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useRef } from 'react';
import Lenis from 'lenis';

const ScrollContext = createContext({ scrollTo: () => {}, lock: () => {} });

// Kurva luncur: mulai pelan, cepat di tengah, melambat di akhir.
const glide = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);

// Posisi asli sebuah bagian. Bagian memakai position: sticky, jadi posisinya
// dibaca dari penanda statis [data-anchor-for] yang diletakkan tepat sebelumnya.
function naturalTop(target) {
  const id = target.replace(/^#/, '');
  const anchor = document.querySelector(`[data-anchor-for="${CSS.escape(id)}"]`) ?? document.getElementById(id);
  return anchor ? anchor.getBoundingClientRect().top + window.scrollY : null;
}

// Scroll halus (Lenis). Dimatikan bila perangkat meminta animasi dikurangi.
export function SmoothScroll({ children }) {
  const lenisRef = useRef(null);

  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)');
    let frame = 0;
    // Scrollbar dipegang (penunjuk di luar lebar isi): sisa guliran halus dari roda mouse
    // dihentikan. Tanpa ini Lenis terus menulis posisinya sendiri dan melawan scrollbar,
    // sehingga halaman berkedip.
    const onGrab = (event) => {
      const lenis = lenisRef.current;
      const root = document.documentElement;
      if (!lenis || (event.clientX < root.clientWidth && event.clientY < root.clientHeight)) return;
      lenis.scrollTo(window.scrollY, { immediate: true, force: true });
    };
    const start = () => {
      if (query.matches || lenisRef.current) return;
      const lenis = new Lenis({ lerp: 0.1, wheelMultiplier: 0.9 });
      lenisRef.current = lenis;
      const loop = (time) => {
        lenis.raf(time);
        frame = requestAnimationFrame(loop);
      };
      frame = requestAnimationFrame(loop);
    };
    const stop = () => {
      cancelAnimationFrame(frame);
      lenisRef.current?.destroy();
      lenisRef.current = null;
    };
    const onChange = () => (query.matches ? stop() : start());
    start();
    query.addEventListener('change', onChange);
    window.addEventListener('pointerdown', onGrab, true);
    window.addEventListener('mousedown', onGrab, true);
    return () => {
      query.removeEventListener('change', onChange);
      window.removeEventListener('pointerdown', onGrab, true);
      window.removeEventListener('mousedown', onGrab, true);
      stop();
    };
  }, []);

  // Menggulir ke sebuah bagian (atau angka posisi). Bawaannya meluncur: mulai
  // pelan, melaju, lalu melambat; lamanya mengikuti jarak. `immediate` = langsung.
  // `onComplete` dipanggil saat sampai (langsung, bila tanpa animasi).
  const scrollTo = useCallback((target, { immediate = false, duration, onComplete } = {}) => {
    const top = typeof target === 'number' ? target : naturalTop(target);
    const lenis = lenisRef.current;
    if (top === null) {
      onComplete?.();
      return;
    }
    if (!lenis) {
      window.scrollTo(0, top);
      onComplete?.();
      return;
    }
    // Lenis menyimpan tinggi halaman dan baru memperbaruinya beberapa saat setelah tata
    // letak berubah (mis. tepat setelah halaman dimuat atau mode berganti). Tanpa
    // penyegaran ini, tujuan yang jauh dipotong ke batas lama dan guliran berhenti terlalu awal.
    lenis.resize();
    const distance = Math.abs(top - window.scrollY);
    if (immediate || distance < 2) {
      lenis.scrollTo(top, { immediate: true, force: true });
      onComplete?.();
      return;
    }
    lenis.scrollTo(top, {
      duration: duration ?? Math.min(2.2, Math.max(0.9, 0.75 + distance / 3000)),
      easing: glide,
      force: true,
      onComplete: () => onComplete?.(),
    });
  }, []);

  // Mengunci scroll halaman selama lapisan penuh (detail karya) terbuka.
  const lock = useCallback((on) => {
    document.documentElement.style.overflow = on ? 'hidden' : '';
    if (on) lenisRef.current?.stop();
    else lenisRef.current?.start();
  }, []);

  const value = useMemo(() => ({ scrollTo, lock }), [scrollTo, lock]);
  return <ScrollContext.Provider value={value}>{children}</ScrollContext.Provider>;
}

export const useSmoothScroll = () => useContext(ScrollContext);
