'use client';

import { useState } from 'react';
import { motion, useMotionValueEvent, useReducedMotion, useTransform } from 'motion/react';
import { showreelSource } from '@/lib/showreel';
import { useContent } from '../providers/content';
import { useLang } from '../providers/lang';
import { usePointer } from '../providers/Pointer';
import SectionHead from '../shared/SectionHead';
import StackSection, { useSection } from '../shared/StackSection';
import Phone from './Phone';
import ToolTile from './ToolTile';

// Dengan animasi dikurangi adegan tidak ditahan, jadi latarnya tidak boleh
// tiba-tiba berganti warna saat di-scroll.
const calm = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
// Layar sempit (HP): HP showreel sudah terlihat sebagian besar sejak awal adegan,
// supaya tidak ada layar kosong panjang sebelum ia muncul.
const narrow = () => window.innerWidth < 1024;

// Banyaknya ubin software yang melayang di sekitar HP. Letaknya diatur di editor.css.
const TILES = 5;

function FloatingTool({ tool, order }) {
  const { pin } = useSection();
  const reduce = useReducedMotion();
  const start = 0.3 + order * 0.05;
  const arrive = useTransform(pin, [start, start + 0.3], [0, 1], { clamp: true });
  // Muncul di tempatnya (membesar sambil memudar masuk), jadi tidak pernah terpotong tepi layar.
  const scale = useTransform(arrive, (value) => (reduce ? 1 : 0.6 + value * 0.4));
  const opacity = useTransform(arrive, (value) => (reduce ? 1 : value));
  return (
    <motion.span className="float-tool" data-tool={tool.id} style={{ scale, opacity, '--bob': `${order * -0.9}s` }}>
      <ToolTile tool={tool} />
    </motion.span>
  );
}

// Adegan yang tertahan di layar selama di-scroll: HP naik dari bawah ke tengah,
// lingkaran warna aksen membesar dari belakangnya sampai memenuhi layar, dan ubin
// software muncul di sekelilingnya.
function Scene({ source, index }) {
  const content = useContent();
  const { t } = useLang();
  const { pin } = useSection();
  const reduce = useReducedMotion();
  const [lit, setLit] = useState(false);
  useMotionValueEvent(pin, 'change', (value) => setLit(value > 0.5 && !calm()));

  // Dengan animasi dikurangi adegan tidak ditahan: HP langsung di tempatnya dan
  // latar tetap gelap (lihat editor.css).
  const rise = useTransform(pin, [0, 0.42], [1, 0], { clamp: true });
  // HP ikut kursor dengan halus (salah satu dari tiga benda yang mengikuti kursor).
  const pointer = usePointer();
  const phoneX = useTransform(pointer.x, (at) => at * 10);
  const phoneY = useTransform([rise, pointer.y], ([value, at]) => (reduce ? '0vh' : `calc(${(value * (narrow() ? 22 : 62)).toFixed(3)}vh + ${(at * 6.5).toFixed(2)}px)`));
  const phoneTilt = useTransform(rise, (value) => (reduce ? 0 : value * 9));
  const grow = useTransform(pin, [0.26, 0.66], [0, 1], { clamp: true });
  const bloom = useTransform(grow, (value) => `circle(${(value * 150).toFixed(2)}vmax at var(--bloom-x) var(--bloom-y))`);
  const { software } = content.editor;

  return (
    <div className="scene__view" data-lit={lit}>
      <motion.i className="showreel__bloom" style={{ clipPath: bloom }} aria-hidden="true" />
      <div className="showreel__tools" aria-hidden="true">
        {software.slice(0, TILES).map((tool, i) => <FloatingTool key={tool.id} tool={tool} order={i} />)}
      </div>
      <div className="showreel__inner">
        <div className="showreel__text">
          <SectionHead index={index} title={t(content.ui.showreelTitle)} id="showreel-title" />
          {/* Ubin di sekitar HP hanya gambar; nama software-nya untuk pembaca layar. */}
          <p className="sr-only">{t(content.ui.toolkitTitle)}: {software.map((tool) => tool.name).join(', ')}</p>
        </div>
        <motion.div className="showreel__phone" data-parallax="" style={{ x: phoneX, y: phoneY, rotate: phoneTilt }}>
          <Phone src={source.src} poster={source.poster} />
        </motion.div>
      </div>
    </div>
  );
}

export default function Showreel({ index }) {
  const content = useContent();
  const { t } = useLang();
  const source = showreelSource(content.editor);

  if (!source) {
    return (
      <StackSection id="showreel" tone="base" className="showreel" labelledBy="showreel-title">
        <div className="sec__inner"><SectionHead index={index} title={t(content.ui.showreelTitle)} id="showreel-title" /></div>
      </StackSection>
    );
  }
  return (
    <StackSection id="showreel" tone={(pin) => (pin > 0.5 && !calm() ? 'accent' : 'base')} className="showreel scene" labelledBy="showreel-title">
      <Scene source={source} index={index} />
    </StackSection>
  );
}
