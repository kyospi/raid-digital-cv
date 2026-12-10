'use client';

import { period } from '@/lib/period';
import { externalProps, safeUrl } from '@/lib/url';
import { GroupedList, GroupedRow } from '../ios/GroupedList';
import Icon from '../ios/Icon';
import Reveal from '../ios/Reveal';
import Sheet from '../ios/Sheet';
import { useContent } from '../providers/content';
import { useDetail, useLast } from '../providers/detail';
import { useLang } from '../providers/lang';
import Section from '../shared/Section';

const KIND_ICON = { work: 'briefcase', internship: 'cap', organization: 'person', committee: 'grid' };
const KIND_LABEL = { work: 'kindWork', internship: 'kindInternship', organization: 'kindOrganization', committee: 'kindCommittee' };

// Pengalaman: daftar ringkas (judul, tempat · masa, satu baris dampak). Butir
// lengkapnya ada di sheet; detail teknis proyek terkait ada di sheet proyeknya.
export default function Experience() {
  const content = useContent();
  const { t } = useLang();
  const { detail, open, close } = useDetail();
  const { ui } = content;
  const items = content.telko.experience;
  const when = (item) => period(item, t(ui.present), t);
  const index = detail?.kind === 'experience' ? detail.id : null;
  const shown = useLast(index === null ? null : items[index]);
  const linked = shown?.project ? content.telko.projects.find((project) => project.id === shown.project) : null;

  return (
    <Section id="riwayat" title={t(ui.experienceTitle)}>
      {items.length ? (
        <Reveal>
          <GroupedList label={t(ui.experienceTitle)}>
            {items.map((item, i) => (
              <GroupedRow
                key={`${t(item.title)}-${i}`}
                as="button"
                data-experience={i}
                aria-haspopup="dialog"
                onClick={() => open('experience', i)}
                icon={<Icon name={KIND_ICON[item.kind] ?? 'briefcase'} size={20} />}
                title={t(item.title)}
                subtitle={[item.org ? t(item.org) : null, when(item)].filter(Boolean).join(' · ')}
                note={t(item.summary)}
                trailing={<Icon name="chevron-right" size={18} />}
              />
            ))}
          </GroupedList>
        </Reveal>
      ) : (
        <p className="empty">{t(ui.experienceEmpty)}</p>
      )}

      <Sheet
        open={index !== null && Boolean(items[index])}
        onClose={close}
        title={shown ? t(shown.title) : ''}
        eyebrow={shown ? [t(ui[KIND_LABEL[shown.kind]]), when(shown)].filter(Boolean).join(' · ') : ''}
      >
        {shown ? (
          <>
            {shown.org ? <p className="sheet__lead">{t(shown.org)}</p> : null}
            {shown.desc ? <p className="sheet__text">{t(shown.desc)}</p> : null}
            {shown.points?.length ? (
              <>
                <h3 className="sheet__label">{t(ui.highlightsTitle)}</h3>
                <ul className="sheet__points">
                  {shown.points.map((point) => <li key={point.id}>{t(point)}</li>)}
                </ul>
              </>
            ) : null}
            <div className="sheet__actions">
              {linked ? (
                <button className="btn" type="button" onClick={() => open('project', linked.id)}>
                  {t(ui.seeProject)}<Icon name="chevron-right" size={18} />
                </button>
              ) : null}
              {shown.link ? (
                <a className="btn btn--plain" href={safeUrl(shown.link)} {...externalProps(shown.link)}>
                  {t(ui.projectLink)}<Icon name="arrow-up-right" size={18} />
                </a>
              ) : null}
            </div>
          </>
        ) : null}
      </Sheet>
    </Section>
  );
}
