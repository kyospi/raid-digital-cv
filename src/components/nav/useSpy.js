'use client';

import { useEffect, useState } from 'react';

// Bagian yang sedang dibaca: bagian terakhir yang puncaknya sudah melewati 40%
// tinggi layar (bagian terakhir, bila halaman sudah mentok di bawah). Dihitung
// paling banyak sekali per frame, dan React hanya diberi tahu saat hasilnya berubah.
export function useSpy(ids) {
  const [state, setState] = useState({ current: ids[0], scrolled: false });
  const key = ids.join(',');

  useEffect(() => {
    const list = key.split(',');
    let frame = 0;
    const update = () => {
      frame = 0;
      const line = window.innerHeight * 0.4;
      let current = list[0];
      for (const id of list) {
        const mark = document.querySelector(`[data-anchor-for="${id}"]`) ?? document.getElementById(id);
        if (mark && mark.getBoundingClientRect().top <= line) current = id;
      }
      const page = document.documentElement;
      if (window.scrollY > 0 && window.innerHeight + window.scrollY >= page.scrollHeight - 2) current = list[list.length - 1];
      const scrolled = window.scrollY > 8;
      setState((old) => (old.current === current && old.scrolled === scrolled ? old : { current, scrolled }));
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    schedule();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
    };
  }, [key]);

  return state;
}
