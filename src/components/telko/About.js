'use client';

import { period } from '@/lib/period';
import { externalProps, safeUrl } from '@/lib/url';
import CountUp from '../ios/CountUp';
import Icon from '../ios/Icon';
import Reveal from '../ios/Reveal';
import Sheet from '../ios/Sheet';
import { useContent } from '../providers/content';
import { useDetail, useLast } from '../providers/detail';
import { useLang } from '../providers/lang';
import Section from '../shared/Section';

// Tentang: bento empat kartu yang terbaca sekilas. Pendidikan dan sertifikat
// tinggal di sini (bukan bagian sendiri), masing-masing dengan judul yang terlihat.
// Paragraf panjang dan "karakter" dari content.js hanya dipakai PDF CV.
export default function About() {
  const content = useContent();
  const { t } = useLang();
  const { about, telko, ui } = content;
  const hasEducation = telko.education.length > 0;
  const hasCertificates = telko.certificates.length > 0;
  const count = 2 + Number(hasEducation) + Number(hasCertificates);
  // Sertifikat yang punya tautan bisa diketuk; yang lain sudah lengkap di barisnya.
  const { detail, open, close } = useDetail();
  const picked = detail?.kind === 'certificate' ? telko.certificates.find((item) => item.id === detail.id) ?? null : null;
  const certificate = useLast(picked);
  const caption = (item) => [item.issuer, item.year].filter(Boolean).join(' · ');

  return (
    <Section id="tentang" title={t(ui.aboutTitle)}>
      <div className="bento-grid" data-count={count}>
        <Reveal as="article" className="card" data-card="profile">
          <h3 className="card__label">{t(ui.profileTitle)}</h3>
          <p className="profile__summary">{t(about.summary)}</p>
          <p className="profile__goal">
            <span className="card__label">{t(ui.careerGoalTitle)}</span>
            {t(about.careerGoal)}
          </p>
        </Reveal>

        {hasEducation ? (
          <Reveal as="article" id="pendidikan" className="card" data-card="education" delay={0.04}>
            <h3 className="card__label">{t(ui.educationTitle)}</h3>
            {telko.education.map((item) => (
              <div className="edu" key={`${t(item.school)}-${item.start}`}>
                <div className="edu__text">
                  <p className="edu__school">{t(item.school)}</p>
                  <p className="edu__meta">{[t(item.major), item.degree ? t(item.degree) : null].filter(Boolean).join(' · ')}</p>
                  <p className="edu__meta">{period(item, t(ui.present), t)}</p>
                </div>
                {item.gpa ? (
                  <p className="edu__gpa">
                    <span className="card__label">{t(ui.gpaLabel)}</span>
                    <span className="gpa"><CountUp value={t(item.gpa)} /></span>
                    {item.gpaScale ? <span className="edu__scale">/ {t(item.gpaScale)}</span> : null}
                  </p>
                ) : null}
              </div>
            ))}
          </Reveal>
        ) : null}

        <Reveal as="article" className="card" data-card="interests" delay={0.08}>
          <h3 className="card__label">{t(ui.interestsTitle)}</h3>
          <ul className="chip-list">
            {about.interests.map((item) => <li className="chip" key={item.id}>{t(item)}</li>)}
          </ul>
        </Reveal>

        {hasCertificates ? (
          <Reveal as="article" id="sertifikat" className="card" data-card="certificates" delay={0.12}>
            <h3 className="card__label">{t(ui.certificatesTitle)}</h3>
            <ul className="cert-list">
              {telko.certificates.map((item) => {
                const inner = (
                  <>
                    <span className="cert__icon" aria-hidden="true"><Icon name="rosette" size={20} /></span>
                    <span className="cert__text">
                      <span className="cert__name">{item.name}</span>
                      <span className="cert__issuer">{caption(item)}</span>
                    </span>
                  </>
                );
                return item.link ? (
                  <li key={item.id}>
                    <button className="cert cert--open" type="button" aria-haspopup="dialog" onClick={() => open('certificate', item.id)}>
                      {inner}
                      <Icon name="chevron-right" size={18} className="cert__chevron" />
                    </button>
                  </li>
                ) : (
                  <li className="cert" key={item.id}>{inner}</li>
                );
              })}
            </ul>
          </Reveal>
        ) : null}
      </div>

      <Sheet open={picked !== null} onClose={close} title={certificate?.name ?? ''} eyebrow={certificate ? caption(certificate) : ''}>
        {certificate?.link ? (
          <div className="sheet__actions">
            <a className="btn" href={safeUrl(certificate.link)} {...externalProps(certificate.link)}>
              {t(ui.certificateLink)}<Icon name="arrow-up-right" size={18} />
            </a>
          </div>
        ) : null}
      </Sheet>
    </Section>
  );
}
