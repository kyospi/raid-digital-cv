'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { useMode } from './mode';
import { useSmoothScroll } from './SmoothScroll';

const DetailContext = createContext({ detail: null, open: () => {}, close: () => {} });
const SETTLE = 420; // ms; sedikit lebih lama dari gerak kembali halaman di belakang

// Detail yang sedang dibuka di sheet: { kind, id } atau null. Hanya satu sheet
// pada satu waktu; membuka detail lain selagi satu terbuka berarti berganti isi.
//
// Selama ada sheet, halaman di belakangnya (semua elemen [data-shell]) tidak bisa
// disentuh, gulirannya terkunci, dan <main> mengecil ke 0,96 dengan sudut membulat
// (lihat ios.css). Saat sheet terakhir ditutup, fokus kembali ke elemen pembukanya.
export function DetailProvider({ children }) {
  const [detail, setDetail] = useState(null);
  const opener = useRef(null);
  const timer = useRef(0);
  const { mode } = useMode();
  const { lock } = useSmoothScroll();
  const isOpen = detail !== null;

  const open = useCallback((kind, id) => {
    setDetail((old) => {
      if (!old) opener.current = document.activeElement;
      return { kind, id };
    });
  }, []);
  const close = useCallback(() => setDetail(null), []);

  // Mengembalikan halaman di belakang ke keadaan biasa, tanpa menunggu apa pun.
  const release = useCallback(() => {
    window.clearTimeout(timer.current);
    const main = document.getElementById('isi');
    if (main) {
      delete main.dataset.behind;
      main.style.clipPath = '';
      main.style.transformOrigin = '';
    }
    delete document.documentElement.dataset.sheet;
    document.documentElement.style.removeProperty('--scrollbar-gap');
    lock(false);
  }, [lock]);

  useEffect(() => {
    const root = document.documentElement;
    const main = document.getElementById('isi');
    const shell = [...document.querySelectorAll('[data-shell]')];
    if (!isOpen) return undefined;

    window.clearTimeout(timer.current);
    // Diukur sebelum gulir dikunci, selagi scrollbar masih ada.
    if (!root.dataset.sheet) root.style.setProperty('--scrollbar-gap', `${window.innerWidth - root.clientWidth}px`);
    root.dataset.sheet = 'open';
    lock(true); // guliran halus berhenti selama sheet terbuka
    for (const el of shell) el.inert = true;
    if (main) {
      // Bagian <main> yang sedang terlihat dipotong membulat, lalu dikecilkan dari tengah layar.
      const top = window.scrollY - main.offsetTop;
      const bottom = Math.max(0, main.offsetHeight - top - window.innerHeight);
      main.style.clipPath = `inset(${Math.max(0, top)}px 0px ${bottom}px 0px round 20px)`;
      main.style.transformOrigin = `50% ${top + window.innerHeight / 2}px`;
      main.dataset.behind = 'true';
    }

    return () => {
      for (const el of shell) el.inert = false;
      if (main) delete main.dataset.behind;
      root.dataset.sheet = 'closing';
      // Potongan membulat dan kunci gulir dilepas setelah halaman kembali ke ukuran penuh.
      timer.current = window.setTimeout(release, SETTLE);
      const target = opener.current;
      opener.current = null;
      if (target?.isConnected) target.focus({ preventScroll: true });
    };
  }, [isOpen, release]);

  // Mode berganti: sheet ditutup dan halaman langsung dilepas (halaman baru mulai dari puncak).
  useEffect(() => {
    opener.current = null;
    setDetail(null);
    return release;
  }, [mode, release]);

  const value = useMemo(() => ({ detail, open, close }), [detail, open, close]);
  return <DetailContext.Provider value={value}>{children}</DetailContext.Provider>;
}

export const useDetail = () => useContext(DetailContext);

// Isi sheet masih perlu tampil selama sheet bergerak menutup: ingat nilai terakhir.
export function useLast(value) {
  const last = useRef(value);
  if (value !== null && value !== undefined) last.current = value;
  return value ?? last.current;
}
