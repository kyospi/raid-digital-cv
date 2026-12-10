'use client';

import { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'motion/react';
import { safePlay } from '@/lib/video';
import { useSection } from './StackSection';

// Video berulang tanpa suara yang hanya berjalan selama terlihat di layar.
// - Berhenti saat keluar layar atau saat bagiannya tertutup bagian berikutnya.
// - Tidak diputar otomatis bila perangkat meminta gerak dikurangi.
// - toggle(): pengunjung menjeda atau memutar sendiri; pilihannya menang atas aturan di atas.
// `key` = penanda sumber video (mis. id alat); berganti → pengamat dipasang ulang.
export function useVisibleVideo({ threshold = 0.5, key } = {}) {
  const reduce = useReducedMotion();
  const video = useRef(null);
  const [visible, setVisible] = useState(false);
  const [want, setWant] = useState('auto'); // 'auto' | 'play' | 'pause'
  const [playing, setPlaying] = useState(false);
  // Bagian yang menempel masih "terlihat" menurut pengamat walau sudah tertutup bagian berikutnya.
  const covered = useSection()?.covered ?? false;

  useEffect(() => {
    const element = video.current;
    if (!element || typeof IntersectionObserver === 'undefined') return undefined;
    // Beberapa laporan bisa datang sekaligus (mis. digulir tepat setelah dimuat): yang berlaku yang terakhir.
    const observer = new IntersectionObserver((entries) => setVisible(entries[entries.length - 1].isIntersecting), { threshold });
    observer.observe(element);
    return () => observer.disconnect();
  }, [threshold, key]);

  useEffect(() => {
    const element = video.current;
    if (!element) return;
    if (visible && !covered && (want === 'play' || (want === 'auto' && !reduce))) safePlay(element);
    else element.pause();
  }, [visible, covered, want, reduce, key]);

  return {
    video,
    playing,
    toggle: () => setWant(playing ? 'pause' : 'play'),
    events: { onPlay: () => setPlaying(true), onPause: () => setPlaying(false) },
  };
}
