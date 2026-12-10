'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { modeFromHash } from '@/lib/mode';
import { playLiquidFx } from '../hero/liquidFx';
import { useSmoothScroll } from './SmoothScroll';

const ModeContext = createContext({ mode: 'telko', requestMode: () => {}, toggleMode: () => {} });

// Sumber kebenaran mode: state React. html[data-mode] (warna & font) dan hash
// URL selalu disamakan dengannya.
export function ModeProvider({ children }) {
  const [mode, setMode] = useState('telko');
  const modeRef = useRef('telko'); // mode yang sedang tampil
  const targetRef = useRef('telko'); // mode yang diminta terakhir
  const busyRef = useRef(false); // efek ganti kostum sedang berjalan
  const risingRef = useRef(false); // halaman sedang naik ke atas sebelum efek
  const [booted, setBooted] = useState(false); // mode awal (dari hash) sudah diterapkan
  const { scrollTo } = useSmoothScroll();

  const apply = useCallback((next, { updateHash = true } = {}) => {
    modeRef.current = next;
    setMode(next);
    document.documentElement.dataset.mode = next;
    if (updateHash && window.location.hash.toLowerCase() !== `#${next}`) {
      window.history.replaceState(null, '', `#${next}`);
    }
  }, []);

  useEffect(() => {
    const initial = modeFromHash(window.location.hash);
    targetRef.current = initial;
    if (initial !== modeRef.current) apply(initial, { updateHash: false });
    setBooted(true);

    // Hanya hash mode yang mengganti mode; hash lain diabaikan.
    const onHashChange = () => {
      const hash = window.location.hash.toLowerCase();
      if (hash !== '#telko' && hash !== '#editor') return;
      const next = modeFromHash(hash);
      targetRef.current = next;
      // Selama efek berjalan, hash baru hanya mengganti tujuan; efek berikutnya yang membawanya.
      if (!busyRef.current && next !== modeRef.current) apply(next, { updateHash: false });
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, [apply]);

  // Halaman baru ditandai siap (dan ditampilkan, lihat globals.css) setelah isi mode awalnya
  // benar-benar ada di layar; kalau lebih awal, /#editor sempat tampil sebagai Telko lalu bergeser.
  useEffect(() => {
    if (booted) document.documentElement.dataset.ready = 'true';
  }, [booted]);

  // Membawa tampilan ke mode yang diminta.
  // - Biasa: tetesan cairan yang langsung memperlihatkan halaman tujuan (liquidFx).
  //   Mode diganti di awal efek, di bawah salinan halaman lama.
  // - Efek tidak bisa jalan, atau animasi dikurangi: langsung.
  // Permintaan yang datang selama efek berjalan dijalankan setelah efek selesai, dengan
  // efek yang sama (bukan lompatan): klik beruntun selalu berakhir di pilihan terakhir.
  const settle = useCallback(async () => {
    if (busyRef.current) return;
    const next = targetRef.current;
    if (next === modeRef.current) return;

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      apply(next);
      return;
    }

    busyRef.current = true;
    try {
      await playLiquidFx({ from: modeRef.current, apply: () => flushSync(() => apply(next)) });
    } catch {
      // Efek gagal: mode diganti langsung di bawah.
    }
    if (modeRef.current !== next) apply(next);
    busyRef.current = false;
    if (targetRef.current !== modeRef.current) settleRef.current?.();
  }, [apply]);
  const settleRef = useRef(null);
  settleRef.current = settle;

  const requestMode = useCallback((next) => {
    if (next !== 'telko' && next !== 'editor') return;
    // Penanda untuk CSS: sejak mode pertama kali diganti, animasi masuk hero tidak diulang.
    document.documentElement.dataset.switched = 'true';
    targetRef.current = next;
    if (busyRef.current) return;
    // Pergantian selalu dimulai dari puncak halaman, tempat hero berada. Dari
    // tengah halaman, halaman naik dulu dengan halus (bukan melompat), baru
    // transisinya dimulai. Klik berikutnya selama naik hanya mengganti tujuan.
    if (window.scrollY <= 2) {
      settle();
      return;
    }
    if (risingRef.current) return;
    risingRef.current = true;
    const duration = Math.min(0.85, Math.max(0.4, window.scrollY / 3200));
    let done = false;
    const arrive = () => {
      if (done) return;
      done = true;
      risingRef.current = false;
      if (window.scrollY > 0) scrollTo(0, { immediate: true });
      requestAnimationFrame(() => requestAnimationFrame(settle));
    };
    scrollTo(0, { duration, onComplete: arrive });
    // Bila guliran terputus (mis. pengguna ikut menggulir), tetap lanjut.
    window.setTimeout(arrive, duration * 1000 + 400);
  }, [scrollTo, settle]);

  const toggleMode = useCallback(() => {
    requestMode(targetRef.current === 'telko' ? 'editor' : 'telko');
  }, [requestMode]);

  const value = useMemo(() => ({ mode, requestMode, toggleMode }), [mode, requestMode, toggleMode]);
  return <ModeContext.Provider value={value}>{children}</ModeContext.Provider>;
}

export const useMode = () => useContext(ModeContext);
