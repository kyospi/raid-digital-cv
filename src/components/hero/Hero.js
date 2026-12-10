'use client';

import { motion, useReducedMotion, useTransform } from 'motion/react';
import CountUp from '../ios/CountUp';
import Icon from '../ios/Icon';
import Reveal from '../ios/Reveal';
import { Float } from '../providers/Pointer';
import { useContent } from '../providers/content';
import { useLang } from '../providers/lang';
import { useMode } from '../providers/mode';
import { useSmoothScroll } from '../providers/SmoothScroll';
import StackSection, { useSection } from '../shared/StackSection';
import { useCopyEmail } from '../shared/useCopyEmail';
import Portrait from './Portrait';

// Isi hero. Saat bagian berikutnya naik menutupinya, teksnya naik dan memudar.
function HeroBody() {
  const content = useContent();
  const { lang, t } = useLang();
  const { mode } = useMode();
  const { scrollTo } = useSmoothScroll();
  const email = useCopyEmail();
  const reduce = useReducedMotion();
  const { cover } = useSection();
  const textY = useTransform(cover, (value) => (reduce ? 0 : value * -120));
  const textOpacity = useTransform(cover, [0, 0.7], [1, 0]);
  const { hero, profile, ui } = content;
  const [first, ...rest] = profile.name.split(' ');
  const alias = mode === 'editor' ? profile.alias : null;
  const stats = mode === 'editor' ? content.editor.stats : null;
  const photo = Boolean(profile.photo?.[mode]);

  return (
    <div className="hero__inner">
      <motion.div className="hero__text" style={{ y: textY, opacity: textOpacity }}>
        <Reveal className="hero__cascade">
          <p className="hero__eyebrow">{t(alias ? hero.knownAs : hero.hello)}</p>
          {alias ? (
            <h1 id="beranda-title" data-alias><span className="hero__first">{alias}</span></h1>
          ) : (
            <h1 id="beranda-title">{t(hero.intro)} <span className="hero__first">{first}</span> {rest.join(' ')}</h1>
          )}
          <p className="hero__role" data-hero-role>{t(profile.roles[mode])}</p>
          <p className="hero__lead" data-hero-lead>{t(profile.tagline[mode])}</p>
          {stats?.items?.length ? (
            <div className="hero__stats">
              <dl>
                {stats.items.map((item) => (
                  <div key={item.id} data-stat={item.id}>
                    <dt>{t(item.label)}</dt>
                    <dd><CountUp value={t(item.value)} /></dd>
                  </div>
                ))}
              </dl>
              <p className="hero__stats-note">{t(stats.period)}</p>
            </div>
          ) : null}
          <div className="hero__actions">
            {mode === 'telko' ? (
              <a className="btn" data-cta="primary" href={`/cv-raid-${lang}.pdf`} download>
                <Icon name="download" size={18} />{t(hero.cta.cv)}
              </a>
            ) : (
              <a className="btn" data-cta="primary" href="#karya" onClick={(event) => { event.preventDefault(); scrollTo('#karya'); }}>
                {t(hero.cta.works)}
              </a>
            )}
            {email ? (
              <button id="copy-email" className="btn btn--plain" type="button" onClick={email.copy}>
                <Icon name="copy" size={18} />{t(ui.copyEmail)}
              </button>
            ) : null}
          </div>
        </Reveal>
      </motion.div>
      {/* Dengan foto asli: besar, tanpa kartu, berdiri di dasar hero; hanya bergeser mendatar. */}
      <Float className="hero__figure" data-photo={photo ? '' : undefined} depth={10} depthY={photo ? 0 : undefined}>
        <Portrait />
      </Float>
    </div>
  );
}

// Hero kedua mode: nama, peran, satu kalimat, dan dua tombol. Yang berganti per
// mode: nama (lengkap / nama panggung), teks, tombol utama, dan kostum foto.
export default function Hero() {
  return (
    <StackSection id="beranda" className="hero" labelledBy="beranda-title">
      <HeroBody />
    </StackSection>
  );
}
