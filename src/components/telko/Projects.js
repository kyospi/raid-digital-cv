'use client';

import { useEffect, useState } from 'react';
import { externalProps, safeUrl } from '@/lib/url';
import Carousel from '../ios/Carousel';
import Icon from '../ios/Icon';
import Reveal from '../ios/Reveal';
import Segmented from '../ios/Segmented';
import Sheet from '../ios/Sheet';
import { useContent } from '../providers/content';
import { useDetail, useLast } from '../providers/detail';
import { useLang } from '../providers/lang';
import Section from '../shared/Section';

const GROUPS = [['embedded', 'projectsEmbedded'], ['labs', 'projectsLabs']];
const MAX_TAGS = 3;

function ProjectCard({ project, onOpen }) {
  const { t } = useLang();
  const ongoing = t(useContent().ui.statusOngoing);
  return (
    <li>
      <button className="card project" type="button" data-project={project.id} aria-haspopup="dialog" onClick={onOpen}>
        <span className="project__top">
          <span className="project__icon" aria-hidden="true"><Icon name={project.icon} size={22} /></span>
          {project.status === 'ongoing' ? <span className="project__status" data-status="ongoing">{ongoing}</span> : null}
        </span>
        <span className="project__title">{t(project.title)}</span>
        <span className="project__summary">{t(project.summary)}</span>
        <span className="tag-list">
          {project.tools.slice(0, MAX_TAGS).map((tool) => <span className="tag" key={tool}>{tool}</span>)}
        </span>
      </button>
    </li>
  );
}

// Proyek: dua segmen (R&D embedded dulu, lalu praktikum telekomunikasi). Kartu hanya
// memuat ikon, judul, satu baris, dan paling banyak tiga tag; uraian lengkap, detail
// teknis, dan semua alat ada di sheet. HP: carousel geser; desktop: satu baris.
export default function Projects() {
  const content = useContent();
  const { t } = useLang();
  const { detail, open, close } = useDetail();
  const { ui } = content;
  const projects = content.telko.projects;
  // Proyek berkategori tak dikenal masuk ke kelompok pertama, supaya tidak hilang.
  const known = GROUPS.map(([id]) => id);
  const groups = GROUPS
    .map(([id, label], i) => ({ id, label: ui[label], items: projects.filter((p) => p.category === id || (i === 0 && !known.includes(p.category))) }))
    .filter((group) => group.items.length);
  const [picked, setPicked] = useState(groups[0]?.id);
  const active = groups.some((group) => group.id === picked) ? picked : groups[0]?.id;

  const opened = detail?.kind === 'project' ? projects.find((p) => p.id === detail.id) ?? null : null;
  const shown = useLast(opened);
  // Proyek yang dibuka dari tempat lain (sheet pengalaman) ikut memindahkan segmennya.
  const openedGroup = opened ? groups.find((group) => group.items.includes(opened))?.id : null;
  useEffect(() => {
    if (openedGroup) setPicked(openedGroup);
  }, [openedGroup]);

  const tabbed = groups.length > 1;

  return (
    <Section id="proyek" title={t(ui.projectsTitle)}>
      {tabbed ? (
        <Segmented
          className="projects__filter"
          kind="tabs"
          label={t(ui.projectsFilter)}
          value={active}
          onChange={setPicked}
          options={groups.map((group) => ({
            value: group.id,
            label: t(group.label),
            id: `project-tab-${group.id}`,
            controls: `project-panel-${group.id}`,
          }))}
        />
      ) : null}

      {groups.map((group) => {
        const list = (
          <Carousel label={t(group.label)}>
            {group.items.map((project) => (
              <ProjectCard key={project.id} project={project} onOpen={() => open('project', project.id)} />
            ))}
          </Carousel>
        );
        return tabbed ? (
          <div
            key={group.id}
            id={`project-panel-${group.id}`}
            className="projects__panel"
            role="tabpanel"
            aria-labelledby={`project-tab-${group.id}`}
            data-off={group.id === active ? undefined : ''}
          >
            {list}
          </div>
        ) : (
          <Reveal key={group.id}>{list}</Reveal>
        );
      })}

      {projects.length ? null : <p className="empty">{t(ui.projectsEmpty)}</p>}

      <Sheet open={opened !== null} onClose={close} title={shown ? t(shown.title) : ''} eyebrow={shown ? [shown.label ? t(shown.label) : null, shown.status === 'ongoing' ? t(ui.statusOngoing) : null].filter(Boolean).join(' · ') : ''}>
        {shown ? (
          <>
            {shown.image ? <img className="sheet__image" src={shown.image} alt="" loading="lazy" decoding="async" width="1600" height="900" /> : null}
            <p className="sheet__text">{t(shown.desc)}</p>
            {shown.details?.length ? (
              <>
                <h3 className="sheet__label">{t(ui.detailsTitle)}</h3>
                <ul className="sheet__points">
                  {shown.details.map((point) => <li key={point.id}>{t(point)}</li>)}
                </ul>
              </>
            ) : null}
            <h3 className="sheet__label">{t(ui.toolsUsedTitle)}</h3>
            <ul className="chip-list">
              {shown.tools.map((tool) => <li className="chip" key={tool}>{tool}</li>)}
            </ul>
            {shown.link ? (
              <div className="sheet__actions">
                <a className="btn" href={safeUrl(shown.link)} {...externalProps(shown.link)}>
                  {t(ui.projectLink)}<Icon name="arrow-up-right" size={18} />
                </a>
              </div>
            ) : null}
          </>
        ) : null}
      </Sheet>
    </Section>
  );
}
