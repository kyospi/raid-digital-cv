'use client';

import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import Icon from '../ios/Icon';
import Reveal from '../ios/Reveal';
import Segmented from '../ios/Segmented';
import Sheet from '../ios/Sheet';
import { useContent } from '../providers/content';
import { useDetail, useLast } from '../providers/detail';
import { useLang } from '../providers/lang';
import Section from '../shared/Section';
import { useVisibleVideo } from '../shared/useVisibleVideo';

const KIND_LABEL = { blender: 'toolKindBlender', 'after-effects': 'toolKindAfterEffects', software: 'toolKindSoftware' };
const KIND_ICON = { blender: 'cube', 'after-effects': 'layers', software: 'window' };
const WINDOW_TITLE = { blender: 'Blender', 'after-effects': 'After Effects', software: 'App' };

// Video demo: berjalan hanya selama terlihat; bisa dijeda.
function DemoVideo({ tool }) {
  const { t } = useLang();
  const { ui } = useContent();
  const { demo } = tool;
  const { video, playing, toggle, events } = useVisibleVideo({ threshold: 0.35, key: tool.id });
  return (
    <>
      <video ref={video} src={demo.src} poster={demo.poster} width={demo.width} height={demo.height} muted playsInline loop preload="none" tabIndex={-1} {...events} />
      <button id="tool-demo-toggle" className="play-toggle" type="button" aria-label={t(playing ? ui.toolDemoPause : ui.toolDemoPlay)} onClick={toggle}>
        <Icon name={playing ? 'pause' : 'play-solid'} size={20} />
      </button>
    </>
  );
}

// Pergantian isi saat alat diganti: isi lama memudar keluar, lalu isi baru memudar masuk
// di tempat yang sama. Tidak ada yang bergeser; ukuran wadahnya tetap (editor.css).
const SWAP = {
  initial: { opacity: 0, filter: 'blur(6px)' },
  animate: { opacity: 1, filter: 'blur(0px)', transitionEnd: { filter: 'none' } },
  exit: { opacity: 0, filter: 'blur(6px)' },
  transition: { duration: 0.22, ease: [0.2, 0.7, 0.2, 1] },
};

// Layar demo: ukurannya sama untuk semua alat. Demo lebar mengisinya; demo tinggi (panel
// After Effects) berdiri di tengah dengan posternya yang diburamkan sebagai latar.
// Tidak ikut kursor: videonya ber-fps rendah, dan geseran membuatnya tampak patah-patah.
function Demo({ tool }) {
  const { t } = useLang();
  const { ui } = useContent();
  const { demo } = tool;
  const kind = demo.note ?? (demo.image ? ui.toolDemoShot : demo.real ? ui.toolDemoReal : ui.toolDemoMixed);
  const backdrop = demo.poster ?? demo.image;

  return (
    <div className="tool-demo" data-shape={demo.width >= demo.height ? 'wide' : 'tall'} role="group" aria-label={`Demo: ${tool.name}`}>
      <div className="tool-screen">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div key={tool.id} className="tool-screen__swap" {...SWAP}>
            {backdrop ? <span className="tool-screen__bg" style={{ backgroundImage: `url(${backdrop})` }} aria-hidden="true" /> : null}
            <div className="tool-demo__frame" style={{ '--ratio': `${demo.width} / ${demo.height}` }}>
              <div className="tool-demo__bar" aria-hidden="true"><i /><i /><i /><span>{WINDOW_TITLE[tool.kind]} · {tool.name}</span></div>
              <div className="tool-demo__view">
                {demo.image
                  ? <img src={demo.image} alt="" width={demo.width} height={demo.height} loading="lazy" decoding="async" />
                  : <DemoVideo tool={tool} />}
              </div>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
      <p className="tool-demo__kind">{t(kind)}</p>
    </div>
  );
}

// Alat buatan sendiri, dengan pola yang sama seperti Skills: daftar alat (tab berikon) di
// kiri dan satu panel di kanan; di HP tab berada di atas panel. Panel: nama, satu kalimat,
// tag (jenis, versi, status), tombol Details, lalu layar demo. Butir lengkap dan catatan
// ada di sheet "Details". Ukuran panel dan layar demo tetap untuk semua alat.
export default function Tools() {
  const content = useContent();
  const { t } = useLang();
  const { detail, open, close } = useDetail();
  const { ui } = content;
  const { tools } = content.editor;
  const [picked, setPicked] = useState(tools[0]?.id);
  const tool = tools.find((item) => item.id === picked) ?? tools[0];
  const opened = detail?.kind === 'tool' ? tools.find((item) => item.id === detail.id) ?? null : null;
  const shown = useLast(opened);
  const kind = (item) => t(ui[KIND_LABEL[item.kind]]);
  const tabbed = tools.length > 1;
  if (!tool) return null;

  return (
    <Section id="alat" title={t(ui.toolsTitle)} className="tools">
      <Reveal className="tabs-col tools__layout">
        {tabbed ? (
          <Segmented
            className="tabs-col__tabs tools__tabs"
            kind="tabs"
            label={t(ui.toolsPick)}
            value={tool.id}
            onChange={setPicked}
            options={tools.map((item) => ({ value: item.id, label: item.name, icon: KIND_ICON[item.kind], id: `tool-tab-${item.id}`, controls: 'tool-panel' }))}
          />
        ) : null}
        <div
          id="tool-panel"
          className="card tool"
          role={tabbed ? 'tabpanel' : undefined}
          aria-labelledby={tabbed ? `tool-tab-${tool.id}` : undefined}
          data-tool={tool.id}
        >
          <div className="tool__head">
            <div className="tool__stage">
              <AnimatePresence mode="wait" initial={false}>
                <motion.div key={tool.id} className="tool__body" {...SWAP}>
                  <h3 className="tool__name">{tool.name}</h3>
                  <p className="tool__tagline">{t(tool.tagline)}</p>
                  <p className="tag-list">
                    <span className="tag">{kind(tool)}</span>
                    {tool.version ? <span className="tag">v{tool.version}</span> : null}
                    {tool.status === 'development' ? <span className="tag" data-status="development">{t(ui.toolStatusDevelopment)}</span> : null}
                  </p>
                </motion.div>
              </AnimatePresence>
            </div>
            <button id="tool-details" className="btn btn--plain tool__more" type="button" aria-haspopup="dialog" onClick={() => open('tool', tool.id)}>
              {t(ui.detailsOpen)}<Icon name="chevron-right" size={18} />
            </button>
          </div>
          <Demo tool={tool} />
        </div>
      </Reveal>

      <Sheet
        open={opened !== null}
        onClose={close}
        title={shown?.name ?? ''}
        eyebrow={shown ? [kind(shown), shown.version ? `v${shown.version}` : null].filter(Boolean).join(' · ') : ''}
      >
        {shown ? (
          <>
            <p className="sheet__text">{t(shown.tagline)}</p>
            <h3 className="sheet__label">{t(ui.toolPointsTitle)}</h3>
            <ul className="sheet__points">
              {shown.points.map((point) => <li key={point.id}>{t(point)}</li>)}
            </ul>
            {shown.note ? <p className="sheet__note">{t(shown.note)}</p> : null}
          </>
        ) : null}
      </Sheet>
    </Section>
  );
}
