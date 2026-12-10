'use client';

import { motion } from 'motion/react';
import { useContent } from '../providers/content';
import { useLang } from '../providers/lang';
import { useMode } from '../providers/mode';
import Segmented from '../ios/Segmented';
import { SPRING } from '../ios/motion';

// Bar atas. Desktop: satu pil kaca di tengah berisi pemilih mode, tautan bagian,
// dan pemilih bahasa. HP: judul ringkas bagian yang sedang dibaca di kiri dan
// "pulau" berisi pemilih mode + bahasa di kanan (tautan bagian ada di tab bar).
// Tautan bagian tidak mengubah hash: hash dipakai mode.
export default function TopBar({ sections, current, scrolled, onGo }) {
  const content = useContent();
  const { lang, setLang, t } = useLang();
  const { mode, requestMode } = useMode();
  const { ui } = content;
  const reading = sections.find((section) => section.id === current);
  const title = current === sections[0]?.id ? '' : t(reading?.label);

  return (
    <header className="topbar" data-shell data-scrolled={scrolled}>
      <a className="skip-link" href="#isi" onClick={(event) => onGo(event, sections[1]?.id ?? 'beranda')}>
        {t(ui.skipLink)}
      </a>
      <div className="topbar__row">
        {/* Hiasan: nama bagian yang sama sudah dibacakan lewat judul bagiannya. */}
        <p className="topbar__title" aria-hidden="true">{title}</p>
        <div className="topbar__pill">
          <Segmented
            id="mode-toggle"
            tone="tint"
            label={t(ui.modeSwitchLabel)}
            options={[{ value: 'telko', label: t(ui.modeTelko), icon: 'tower', iconOnly: true }, { value: 'editor', label: t(ui.modeEditor), icon: 'clapper', iconOnly: true, attention: true }]}
            value={mode}
            onChange={requestMode}
          />
          <nav id="section-nav" className="topbar__links" aria-label={t(ui.navLabel)}>
            <ul>
              {sections.map((section) => {
                const active = section.id === current;
                return (
                  <li key={section.id}>
                    <a className="nav-link" href={`#${section.id}`} aria-current={active ? 'true' : undefined} onClick={(event) => onGo(event, section.id)}>
                      {active ? <motion.span layoutId="nav-capsule" className="nav-link__capsule" transition={SPRING} aria-hidden="true" /> : null}
                      <span>{t(section.label)}</span>
                    </a>
                  </li>
                );
              })}
            </ul>
          </nav>
          <Segmented
            id="lang-toggle"
            label={t(ui.langSwitchLabel)}
            options={[{ value: 'id', label: 'ID' }, { value: 'en', label: 'EN' }]}
            value={lang}
            onChange={setLang}
          />
        </div>
      </div>
    </header>
  );
}
