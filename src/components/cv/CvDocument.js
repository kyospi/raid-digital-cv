'use client';

import { contactsFor } from '@/lib/contact';
import { period } from '@/lib/period';
import { safeUrl } from '@/lib/url';
import { useContent } from '../providers/content';
import { useLang } from '../providers/lang';

const KIND_LABEL = { work: 'kindWork', internship: 'kindInternship', organization: 'kindOrganization', committee: 'kindCommittee' };
const bare = (url) => String(url).replace(/^(https?:\/\/)?(www\.)?/, '').replace(/^mailto:|^tel:/, '').replace(/\/$/, '');

export default function CvDocument() {
  const content = useContent();
  const { lang, t } = useLang();
  const { profile, about, ui, telko, contacts } = content;

  return (
    <div className="cv-page">
      <div className="cv-bar">
        <a href={lang === 'id' ? '/?lang=id' : '/'}>{t(ui.cvBack)}</a>
        <button type="button" onClick={() => window.print()}>{t(ui.cvPrint)}</button>
      </div>

      <main className="cv">
        <header className="cv-head">
          <div>
            <p className="cv-kicker">{t(ui.cvTitle)}</p>
            <h1>{profile.name}</h1>
            <p className="cv-role">{t(profile.roles.telko)} · {t(profile.roles.editor)}</p>
          </div>
        </header>

        <section className="cv-sec">
          <h2>{t(ui.aboutTitle)}</h2>
          <div className="cv-body">
            <p>{t(about.summary)}{about.detail ? ` ${t(about.detail)}` : ''}</p>
            <dl className="cv-facts">
              <div><dt>{t(ui.interestsTitle)}</dt><dd>{about.interests.map((item) => t(item)).join(', ')}</dd></div>
              <div><dt>{t(ui.characterTitle)}</dt><dd>{about.character.map((item) => t(item)).join(', ')}</dd></div>
              <div><dt>{t(ui.careerGoalTitle)}</dt><dd>{t(about.careerGoal)}</dd></div>
            </dl>
          </div>
        </section>

        <section className="cv-sec">
          <h2>{t(ui.educationTitle)}</h2>
          <div className="cv-body">
            {telko.education.map((item) => (
              <article className="cv-row cv-edu" key={`${item.school?.id ?? item.school}-${item.start}`}>
                <p className="cv-when">{period(item, t(ui.present))}</p>
                <div>
                  <h3>{t(item.school)}</h3>
                  <p className="cv-sub">{t(item.major)}</p>
                  {item.desc ? <p>{t(item.desc)}</p> : null}
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="cv-sec">
          <h2>{t(ui.skillsTitle)}</h2>
          <div className="cv-body">
            <dl className="cv-facts">
              {telko.skillGroups.map((group) => (
                <div key={group.id}>
                  <dt>{t(group.title)}</dt>
                  <dd>{group.items.map((item) => t(item.name)).join(', ')}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        <section className="cv-sec">
          <h2>{t(ui.experienceTitle)}</h2>
          <div className="cv-body">
            {telko.experience.length ? telko.experience.map((item) => (
              <article className="cv-row cv-exp" key={`${item.title.id}-${item.start ?? item.year}`}>
                <p className="cv-when">{period(item, t(ui.present), t)}<span>{t(ui[KIND_LABEL[item.kind]] ?? ui.kindWork)}</span></p>
                <div>
                  <h3>{t(item.title)}</h3>
                  {item.org ? <p className="cv-sub">{t(item.org)}</p> : null}
                  {item.desc ? <p>{t(item.desc)}</p> : null}
                  {item.points?.length ? (
                    <ul className="cv-points">
                      {item.points.map((point) => <li key={point.id}>{t(point)}</li>)}
                    </ul>
                  ) : null}
                </div>
              </article>
            )) : <p>{t(ui.experienceEmpty)}</p>}
          </div>
        </section>

        <section className="cv-sec">
          <h2>{t(ui.projectsTitle)}</h2>
          <div className="cv-body">
            {telko.projects.length ? telko.projects.map((item) => (
              <article className="cv-row cv-project" key={item.id}>
                <p className="cv-when">{item.tools.join(', ')}</p>
                <div>
                  <div className="cv-line">
                    <h3>{t(item.title)}</h3>
                    {item.label ? <span className="cv-tag">{t(item.label)}{item.status === 'ongoing' ? ` · ${t(ui.statusOngoing)}` : ''}</span> : null}
                  </div>
                  {/* Proyek yang masih berjalan cukup satu kalimat; uraian dan detail teknisnya ada di situs. */}
                  <p>{t(item.status === 'ongoing' ? item.summary : item.desc)}</p>
                  {item.details?.length && item.status !== 'ongoing' ? (
                    <ul className="cv-points">
                      {item.details.map((point) => <li key={point.id}>{t(point)}</li>)}
                    </ul>
                  ) : null}
                </div>
              </article>
            )) : <p>{t(ui.projectsEmpty)}</p>}
          </div>
        </section>

        {telko.certificates.length ? (
          <section className="cv-sec">
            <h2>{t(ui.certificatesTitle)}</h2>
            <div className="cv-body">
              {telko.certificates.map((item) => (
                <article className="cv-row cv-cert" key={item.id}>
                  <p className="cv-when">{item.year}</p>
                  <div className="cv-line">
                    <h3>{item.name}</h3>
                    <span className="cv-tag">{item.issuer}</span>
                  </div>
                </article>
              ))}
            </div>
          </section>
        ) : null}

        <section className="cv-sec">
          <h2>{t(ui.navContact)}</h2>
          <div className="cv-body">
            <ul className="cv-links">
              {/* CV adalah sisi Telko: kontaknya sama dengan mode Telko. */}
              {contactsFor(contacts, 'telko').map((contact) => (
                <li key={contact.platform}><span>{t(contact.label)}</span><a href={safeUrl(contact.url)}>{bare(contact.url)}</a></li>
              ))}
            </ul>
          </div>
        </section>
      </main>
    </div>
  );
}
