'use client';

import { useId, useRef } from 'react';
import { motion } from 'motion/react';
import Icon from './Icon';
import { SPRING } from './motion';

const STEP = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 };

// Segmented control ala iOS. Penanda pilihan (thumb) bergeser dengan pegas.
// kind="radio": memilih satu nilai (mode, bahasa).
// kind="tabs":  memilih panel; tiap pilihan menunjuk panelnya lewat `controls`.
// Keyboard: panah memindah pilihan (dan fokus), Home/End ke ujung.
// Pilihan boleh punya `icon`. Dengan `iconOnly` hanya ikonnya yang tampil; labelnya
// tetap untuk pembaca layar dan muncul sebagai tooltip. `meta` = angka kecil hiasan
// (lewat CSS, jadi tidak ikut dibaca sebagai nama pilihan). `attention`: selama belum
// dipilih, ikonnya bergoyang singkat tiap 2 detik untuk mengundang klik.
export default function Segmented({ id, kind = 'radio', label, options, value, onChange, tone, scrollable = false, className = '' }) {
  const thumb = useId();
  const items = useRef({});
  const tabs = kind === 'tabs';

  const pick = (option) => {
    onChange(option.value);
    if (scrollable) items.current[option.value]?.scrollIntoView({ inline: 'nearest', block: 'nearest' });
  };
  const onKeyDown = (event, index) => {
    const next = event.key in STEP
      ? (index + STEP[event.key] + options.length) % options.length
      : event.key === 'Home' ? 0 : event.key === 'End' ? options.length - 1 : null;
    if (next === null) return;
    event.preventDefault();
    pick(options[next]);
    items.current[options[next].value]?.focus();
  };

  return (
    <div
      id={id}
      className={`seg ${className}`}
      role={tabs ? 'tablist' : 'radiogroup'}
      aria-label={label}
      data-tone={tone}
      data-scrollable={scrollable ? '' : undefined}
    >
      {options.map((option, index) => {
        const selected = option.value === value;
        const state = tabs ? { 'aria-selected': selected, 'aria-controls': option.controls } : { 'aria-checked': selected };
        return (
          <button
            key={option.value}
            ref={(el) => { items.current[option.value] = el; }}
            id={option.id}
            type="button"
            className="seg__item"
            role={tabs ? 'tab' : 'radio'}
            {...state}
            data-value={option.value}
            data-icon-only={option.iconOnly ? '' : undefined}
            data-meta={option.meta}
            data-attention={option.attention ? '' : undefined}
            title={option.iconOnly ? option.label : undefined}
            tabIndex={selected ? 0 : -1}
            onClick={() => pick(option)}
            onKeyDown={(event) => onKeyDown(event, index)}
          >
            {selected ? <motion.span layoutId={thumb} className="seg__thumb" transition={SPRING} aria-hidden="true" /> : null}
            <span className="seg__label">
              {option.icon ? <Icon name={option.icon} size={20} className="seg__icon" /> : null}
              {option.iconOnly ? <span className="sr-only">{option.label}</span> : option.label}
            </span>
          </button>
        );
      })}
    </div>
  );
}
