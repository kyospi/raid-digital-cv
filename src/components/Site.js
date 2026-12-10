'use client';

import { useEffect } from 'react';
import { validateContent } from '@/content/validate';
import { sectionsFor, tabsFor } from '@/lib/sections';
import { useContent } from './providers/content';
import { useLang } from './providers/lang';
import { useMode } from './providers/mode';
import { useSmoothScroll } from './providers/SmoothScroll';
import Hero from './hero/Hero';
import TabBar from './nav/TabBar';
import TopBar from './nav/TopBar';
import { useSpy } from './nav/useSpy';
import SectionHead from './shared/SectionHead';
import Contact from './shared/Contact';
import StackSection from './shared/StackSection';
import Gallery3D from './editor/Gallery3D';
import Showreel from './editor/Showreel';
import Studio from './editor/Studio';
import Tools from './editor/Tools';
import About from './telko/About';
import Experience from './telko/Experience';
import Projects from './telko/Projects';
import Skills from './telko/Skills';

// Komponen tiap bagian, per mode. Urutannya ditentukan lib/sections.js.
const PARTS = {
  telko: { tentang: About, skill: Skills, riwayat: Experience, proyek: Projects, kontak: Contact },
  editor: { showreel: Showreel, karya: Gallery3D, studio: Studio, alat: Tools, kontak: Contact },
};

export default function Site() {
  const content = useContent();
  const { mode } = useMode();
  const { t } = useLang();
  const { scrollTo } = useSmoothScroll();
  const sections = sectionsFor(mode, content);
  const tabs = tabsFor(mode, content);
  const { current, scrolled } = useSpy(sections.map((section) => section.id));

  // Tautan bagian (pil desktop, tab bar HP, tautan lewati): gulir ke bagiannya dan
  // pindahkan fokus ke sana, supaya Tab berikutnya lanjut dari bagian itu.
  const go = (event, id) => {
    event.preventDefault();
    scrollTo(id === sections[0]?.id ? 0 : `#${id}`);
    document.getElementById(id)?.focus({ preventScroll: true });
  };

  useEffect(() => {
    for (const error of validateContent(content)) console.warn(`[content] ${error}`);
  }, [content]);

  return (
    <>
      <TopBar sections={sections} current={current} scrolled={scrolled} onGo={go} />
      <main id="isi" data-shell>
        <Hero />
        {sections.slice(1).map((section, i) => {
          const Part = PARTS[mode]?.[section.id];
          if (Part) return <Part key={`${mode}-${section.id}`} index={i + 2} />;
          return (
            <StackSection key={`${mode}-${section.id}`} id={section.id}>
              <div className="sec__inner"><SectionHead index={i + 2} title={t(section.label)} /></div>
            </StackSection>
          );
        })}
      </main>
      <TabBar tabs={tabs} current={current} onGo={go} />
    </>
  );
}
