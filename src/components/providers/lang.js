'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

const KEY = 'portfolio.lang';
// Bahasa bawaan: Inggris. Pilihan pengunjung disimpan di browser.
const LangContext = createContext({ lang: 'en', setLang: () => {}, t: (text) => text?.en ?? '' });

export function LangProvider({ children }) {
  const [lang, setLangState] = useState('en');

  useEffect(() => {
    // ?lang=id|en di alamat menang atas pilihan tersimpan, dan tidak ikut
    // disimpan (dipakai halaman /cv saat dijadikan PDF).
    const asked = new URLSearchParams(window.location.search).get('lang');
    if (asked === 'id' || asked === 'en') {
      setLangState(asked);
      return;
    }
    try {
      if (window.localStorage.getItem(KEY) === 'id') setLangState('id');
    } catch {
      // Penyimpanan diblokir (mode privat/iframe): tetap bahasa bawaan.
    }
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  const setLang = useCallback((next) => {
    const value = next === 'id' ? 'id' : 'en';
    setLangState(value);
    try {
      window.localStorage.setItem(KEY, value);
    } catch {
      // Pilihan hanya berlaku sampai halaman ditutup.
    }
  }, []);

  const value = useMemo(() => ({
    lang,
    setLang,
    // Teks { id, en } → teks bahasa aktif; teks biasa dikembalikan apa adanya.
    t: (text) => (typeof text === 'string' ? text : text ? text[lang] || text.id || '' : ''),
  }), [lang, setLang]);

  return <LangContext.Provider value={value}>{children}</LangContext.Provider>;
}

export const useLang = () => useContext(LangContext);
