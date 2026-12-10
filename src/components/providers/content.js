'use client';

import { createContext, useContext, useEffect, useState } from 'react';
import { content as base } from '@/content/content';

const ContentContext = createContext(base);

// Isi situs. Tes e2e boleh mengubahnya lewat window.__contentPatch(salinan),
// yang diterapkan setelah halaman hidup supaya HTML awal tetap cocok.
export function ContentProvider({ children }) {
  const [content, setContent] = useState(base);

  useEffect(() => {
    if (typeof window.__contentPatch !== 'function') return;
    const copy = structuredClone(base);
    setContent(window.__contentPatch(copy) ?? copy);
  }, []);

  return <ContentContext.Provider value={content}>{children}</ContentContext.Provider>;
}

export const useContent = () => useContext(ContentContext);
