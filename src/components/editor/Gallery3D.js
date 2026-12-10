'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { motion, useMotionValueEvent, useReducedMotion, useTransform } from 'motion/react';
import Sheet from '../ios/Sheet';
import { useContent } from '../providers/content';
import { useDetail, useLast } from '../providers/detail';
import { useLang } from '../providers/lang';
import { useSmoothScroll } from '../providers/SmoothScroll';
import { Item, Reveal } from '../shared/Reveal';
import StackSection, { useSection } from '../shared/StackSection';
import ClipPlayer from './ClipPlayer';

const pad = (n) => String(n).padStart(2, '0');
const PLATFORM = { tiktok: 'platformTiktok', reels: 'platformReels', shorts: 'platformShorts' };

// Satu kartu di deretan. `u` = jarak kartu dari posisi terdepan (0 = terdepan,
// positif = masih di belakang, negatif = sudah lewat).
function Card({ work, index, count, wide, onOpen, onFocus }) {
  const { t } = useLang();
  const { pin } = useSection();
  const reduce = useReducedMotion();
  const u = useTransform(pin, (value) => index - value * (count - 1));
  const stepX = wide ? 200 : 104;
  const x = useTransform(u, (value) => (reduce ? 0 : value >= 0 ? value * stepX : value * stepX * 2.6));
  const z = useTransform(u, (value) => (reduce ? 0 : value >= 0 ? value * -310 : value * -240));
  const rotateY = useTransform(u, () => (reduce ? 0 : wide ? -35 : -18));
  const opacity = useTransform(u, (value) => {
    if (reduce) return 1;
    if (value < 0) return Math.max(0, 1 + value * 1.7);
    return Math.max(0, 1 - Math.max(0, value - 3.4) * 0.7);
  });
  // Kartu yang sudah lewat tidak boleh menghalangi klik ke kartu di belakangnya.
  const pointerEvents = useTransform(u, (value) => (!reduce && value < -0.45 ? 'none' : 'auto'));

  return (
    <motion.li className="work-slot" style={{ x, z, rotateY, opacity, pointerEvents, zIndex: count - index }}>
      <button
        className="work-card"
        type="button"
        data-work={work.id}
        aria-haspopup="dialog"
        onClick={() => onOpen(work)}
        onFocus={(event) => {
          // Bagian induk tidak perlu ikut menggulung; galeri mengurusnya sendiri.
          event.stopPropagation();
          // Hanya untuk fokus dari keyboard. Klik mouse juga memberi fokus, dan
          // menggeser kartu saat tombol mouse masih ditekan membuat kliknya meleset.
          if (event.currentTarget.matches(':focus-visible')) onFocus(index);
        }}
      >
        <img src={work.poster} alt="" loading="lazy" decoding="async" width="720" height="1280" draggable="false" />
        <span className="work-card__label"><b>{pad(index + 1)}</b> {t(work.title)}</span>
      </button>
    </motion.li>
  );
}

// Adegan yang tertahan di layar: deretan kartu 3D yang maju satu per satu selama digulir.
function Scene({ works, index }) {
  const content = useContent();
  const { t } = useLang();
  const { ui } = content;
  const { pin } = useSection();
  const { scrollTo } = useSmoothScroll();
  const { open } = useDetail();
  const [current, setCurrent] = useState(0);
  const [wide, setWide] = useState(true);
  const view = useRef(null);
  const count = works.length;

  useMotionValueEvent(pin, 'change', (value) => setCurrent(Math.round(value * (count - 1))));

  useEffect(() => {
    const query = window.matchMedia('(min-width: 1024px)');
    const update = () => setWide(query.matches);
    update();
    query.addEventListener('change', update);
    return () => query.removeEventListener('change', update);
  }, []);

  // Saat sebuah kartu mendapat fokus keyboard, bawa kartu itu ke depan.
  const bringToFront = useCallback((cardIndex) => {
    if (count < 2 || !view.current) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const section = view.current.closest('[data-section]');
    const anchor = document.querySelector('[data-anchor-for="karya"]');
    if (!section || !anchor) return;
    const top = anchor.getBoundingClientRect().top + window.scrollY;
    const length = section.offsetHeight - window.innerHeight;
    if (Math.abs(pin.get() * (count - 1) - cardIndex) < 0.5 && Math.abs(window.scrollY - top) <= length) return;
    scrollTo(top + (cardIndex / (count - 1)) * length, { immediate: true });
  }, [count, pin, scrollTo]);

  const shown = works[Math.min(current, count - 1)];

  return (
    <div ref={view} className="scene__view gallery__view">
      <div className="gallery__inner">
        <div className="gallery__text">
          <Reveal>
            <Item as="p" className="sec-head__no"><span>{pad(index)}</span><i aria-hidden="true" /></Item>
            <Item as="h2" id="karya-title" className="gallery__title">{t(ui.worksTitle)}</Item>
            <Item as="p" className="gallery__lead">{t(ui.worksLead)}</Item>
          </Reveal>
          <p className="gallery__now" aria-live="polite">
            <b>{pad(current + 1)}</b> / {pad(count)}
            <span>{t(shown.title)} · {t(ui[PLATFORM[shown.platform]] ?? ui.platformTiktok)}</span>
          </p>
        </div>
        <ul className="gallery__stage">
          {works.map((work, i) => (
            <Card key={work.id} work={work} index={i} count={count} wide={wide} onOpen={(item) => open('clip', item.id)} onFocus={bringToFront} />
          ))}
        </ul>
      </div>
    </div>
  );
}

// Karya: galeri kartu 3D yang digulir. Ketuk kartu → sheet pemutar.
export default function Gallery3D({ index }) {
  const content = useContent();
  const { t } = useLang();
  const { detail, close } = useDetail();
  const { ui } = content;
  const { works } = content.editor;
  const opened = detail?.kind === 'clip' ? works.find((work) => work.id === detail.id) ?? null : null;
  const shown = useLast(opened);
  const platform = (work) => t(ui[PLATFORM[work.platform]] ?? ui.platformTiktok);

  return (
    <>
      {works.length ? (
        <StackSection id="karya" tone="surface" className="gallery scene" style={{ '--count': works.length }} labelledBy="karya-title">
          <Scene works={works} index={index} />
        </StackSection>
      ) : (
        <StackSection id="karya" tone="surface" className="gallery" labelledBy="karya-title">
          <div className="sec__inner">
            <p className="sec-head__no"><span>{pad(index)}</span><i aria-hidden="true" /></p>
            <h2 id="karya-title" className="gallery__title">{t(ui.worksTitle)}</h2>
            <p className="empty">{t(ui.worksEmpty)}</p>
          </div>
        </StackSection>
      )}
      <Sheet open={opened !== null} onClose={close} title={shown ? t(shown.title) : ''} eyebrow={shown ? platform(shown) : ''}>
        {shown ? <ClipPlayer work={shown} /> : null}
      </Sheet>
    </>
  );
}
