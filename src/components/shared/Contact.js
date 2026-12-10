'use client';

import { contactHandle, contactsFor } from '@/lib/contact';
import { externalProps, safeUrl } from '@/lib/url';
import { GroupedList, GroupedRow } from '../ios/GroupedList';
import Icon from '../ios/Icon';
import Reveal from '../ios/Reveal';
import { useContent } from '../providers/content';
import { useLang } from '../providers/lang';
import { useMode } from '../providers/mode';
import { BrandIcon } from './icons';
import StackSection from './StackSection';
import { useCopyEmail } from './useCopyEmail';

// Bagian terakhir di kedua mode: daftar kontak dan tombol salin email. Telko: unduh CV.
// Pindah mode hanya lewat pemilih mode di bar atas.
// Alamat email yang tidak muat sebaris dipatah tepat sebelum "@", bukan di tengah kata.
function breakBeforeAt(handle) {
  const at = handle.indexOf('@');
  return at > 0 ? <>{handle.slice(0, at)}<wbr />{handle.slice(at)}</> : handle;
}

export default function Contact() {
  const content = useContent();
  const { lang, t } = useLang();
  const { mode } = useMode();
  const email = useCopyEmail();
  const { ui } = content;
  const telko = mode === 'telko';

  return (
    <StackSection id="kontak" className="section contact" labelledBy="kontak-title">
      <div className="section__inner contact__grid">
        <Reveal className="contact__intro">
          <h2 id="kontak-title" className="section__title">{t(telko ? ui.contactTitle : ui.closingTitle)}</h2>
          {telko ? <p className="section__lead">{t(ui.contactLead)}</p> : null}
          {telko ? (
            <div className="contact__actions">
              <a className="btn" data-cta="cv" href={`/cv-raid-${lang}.pdf`} download>
                <Icon name="download" size={18} />{t(content.hero.cta.cv)}
              </a>
            </div>
          ) : null}
        </Reveal>
        <Reveal delay={0.05}>
          <GroupedList label={t(ui.navContact)}>
            {contactsFor(content.contacts, mode).map((contact) => (
              <GroupedRow
                key={contact.platform}
                as="a"
                href={safeUrl(contact.url)}
                {...externalProps(contact.url)}
                data-platform={contact.platform}
                icon={<BrandIcon name={contact.platform} size={18} />}
                title={t(contact.label)}
                subtitle={breakBeforeAt(contactHandle(contact.url))}
                trailing={<Icon name="arrow-up-right" size={18} />}
                after={contact.platform === 'email' && email ? (
                  <button className="glist__action" type="button" data-copy-email onClick={email.copy}>
                    <Icon name="copy" size={20} />
                    <span className="sr-only">{t(ui.copyEmail)}</span>
                  </button>
                ) : null}
              />
            ))}
          </GroupedList>
        </Reveal>
      </div>
    </StackSection>
  );
}
