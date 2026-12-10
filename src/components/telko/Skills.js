'use client';

import { useState } from 'react';
import Icon from '../ios/Icon';
import Morph from '../ios/Morph';
import Reveal from '../ios/Reveal';
import Segmented from '../ios/Segmented';
import { useContent } from '../providers/content';
import { useLang } from '../providers/lang';
import Section from '../shared/Section';

// Skill: satu tab per kelompok (ikon, nama, jumlah). Desktop: daftar tab tegak di
// kiri, panel besar di kanan; HP: tab mendatar di atas panel. Penanda tab dan panelnya
// berubah bentuk saat kelompok diganti, dan chip-nya masuk berurutan.
// Semua panel ada di HTML; yang tidak aktif disembunyikan lewat CSS ([data-off]),
// bukan atribut `hidden`, supaya aturan <noscript> di layout.js bisa menampilkan
// semuanya saat JavaScript mati.
export default function Skills() {
  const content = useContent();
  const { t } = useLang();
  const { ui } = content;
  const groups = content.telko.skillGroups;
  const [picked, setPicked] = useState(groups[0]?.id);
  const active = groups.some((group) => group.id === picked) ? picked : groups[0]?.id;

  return (
    <Section id="skill" title={t(ui.skillsTitle)}>
      {groups.length ? (
        <Reveal className="skills__card tabs-col">
          <Segmented
            className="skills__tabs tabs-col__tabs"
            kind="tabs"
            scrollable
            label={t(ui.skillsFilter)}
            value={active}
            onChange={setPicked}
            options={groups.map((group) => ({
              value: group.id,
              label: t(group.short ?? group.title),
              icon: group.icon,
              meta: group.items.length,
              id: `skill-tab-${group.id}`,
              controls: `skill-panel-${group.id}`,
            }))}
          />
          <Morph className="card skills__panels">
            {groups.map((group) => (
              <div
                key={group.id}
                id={`skill-panel-${group.id}`}
                className="skills__panel"
                role="tabpanel"
                aria-labelledby={`skill-tab-${group.id}`}
                data-off={group.id === active ? undefined : ''}
                tabIndex={0}
              >
                {group.icon ? <Icon name={group.icon} size={200} className="skills__ghost" /> : null}
                <div className="skills__head">
                  {group.icon ? <span className="skills__icon" aria-hidden="true"><Icon name={group.icon} size={24} /></span> : null}
                  <h3 className="skills__title">{t(group.title)}</h3>
                </div>
                <ul className="chip-list stagger">
                  {group.items.map((item, i) => <li className="chip" style={{ '--i': i }} key={t(item.name)}>{t(item.name)}</li>)}
                </ul>
              </div>
            ))}
          </Morph>
        </Reveal>
      ) : null}
    </Section>
  );
}
