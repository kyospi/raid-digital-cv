'use client';

import { motion } from 'motion/react';
import { useContent } from '../providers/content';
import { useLang } from '../providers/lang';
import Icon from '../ios/Icon';
import { SPRING_BOUNCY } from '../ios/motion';

// Tab bar melayang di bawah layar (HP dan tablet). Paling banyak lima tab;
// sebuah tab aktif selama salah satu bagian yang dinaunginya sedang dibaca.
export default function TabBar({ tabs, current, onGo }) {
  const content = useContent();
  const { t } = useLang();

  return (
    <nav id="tab-bar" className="tabbar" data-shell aria-label={t(content.ui.tabsLabel)}>
      <ul>
        {tabs.map((tab) => {
          const active = tab.covers.includes(current);
          return (
            <li key={tab.id}>
              <a href={`#${tab.id}`} data-tab={tab.id} aria-current={active ? 'true' : undefined} onClick={(event) => onGo(event, tab.id)}>
                {active ? <motion.span layoutId="tab-pill" className="tabbar__pill" transition={SPRING_BOUNCY} aria-hidden="true" /> : null}
                <Icon name={tab.icon} size={22} />
                <span>{t(tab.label)}</span>
              </a>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
