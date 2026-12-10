'use client';

import { useEffect, useId, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion, useDragControls } from 'motion/react';
import { useContent } from '../providers/content';
import { useLang } from '../providers/lang';
import Icon from './Icon';
import { SPRING } from './motion';

const FOCUSABLE = 'a[href], button:not([disabled]), video[controls], [tabindex]:not([tabindex="-1"])';
const DESKTOP = '(min-width: 1024px)';

// Sheet ala iOS. HP: naik dari bawah, bisa diseret turun lewat header untuk menutup.
// Desktop: modal di tengah. Ditutup dengan Esc, tombol tutup, ketuk latar, atau seret.
// Fokus pindah ke dialog saat terbuka dan Tab berputar di dalamnya. Mengunci halaman
// di belakang dan mengembalikan fokus adalah tugas DetailProvider (providers/detail.js).
function Panel({ onClose, title, eyebrow, children }) {
  const { t } = useLang();
  const { ui } = useContent();
  const titleId = useId();
  const dialog = useRef(null);
  const drag = useDragControls();
  const [desktop] = useState(() => window.matchMedia(DESKTOP).matches);

  useEffect(() => {
    dialog.current?.focus({ preventScroll: true });
  }, []);

  useEffect(() => {
    const onKey = (event) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
        return;
      }
      if (event.key !== 'Tab' || !dialog.current) return;
      const items = [...dialog.current.querySelectorAll(FOCUSABLE)];
      const first = items[0];
      const last = items[items.length - 1];
      const at = document.activeElement;
      if (!items.length) event.preventDefault();
      else if (event.shiftKey && (at === first || at === dialog.current)) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && (at === last || !dialog.current.contains(at))) {
        event.preventDefault();
        first.focus();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [onClose]);

  const hidden = desktop ? { opacity: 0, scale: 0.96, y: 12 } : { y: '100%' };
  const shown = desktop ? { opacity: 1, scale: 1, y: 0 } : { y: 0 };
  const startDrag = (event) => {
    if (!desktop && !event.target.closest('button')) drag.start(event);
  };

  return (
    <div className="sheet-root">
      <motion.div
        className="sheet__backdrop"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.25 }}
        onClick={onClose}
      />
      <motion.div
        ref={dialog}
        className="sheet"
        role="dialog"
        data-lenis-prevent=""
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        initial={hidden}
        animate={shown}
        exit={hidden}
        transition={SPRING}
        drag={desktop ? false : 'y'}
        dragControls={drag}
        dragListener={false}
        dragConstraints={{ top: 0, bottom: 0 }}
        dragElastic={{ top: 0, bottom: 1 }}
        onDragEnd={(_, info) => {
          if (info.offset.y > 120 || info.velocity.y > 700) onClose();
        }}
      >
        <header className="sheet__head" onPointerDown={startDrag}>
          <span className="sheet__grabber" aria-hidden="true" />
          <div className="sheet__titles">
            {eyebrow ? <p className="sheet__eyebrow">{eyebrow}</p> : null}
            <h2 id={titleId} className="sheet__title">{title}</h2>
          </div>
          <button className="sheet__close" type="button" aria-label={t(ui.sheetClose)} onClick={onClose}>
            <Icon name="xmark" size={18} />
          </button>
        </header>
        <div className="sheet__body">{children}</div>
      </motion.div>
    </div>
  );
}

export default function Sheet({ open, onClose, title, eyebrow, children }) {
  // Portal hanya ada di browser.
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  if (!mounted) return null;
  return createPortal(
    <AnimatePresence>
      {open ? <Panel key="sheet" onClose={onClose} title={title} eyebrow={eyebrow}>{children}</Panel> : null}
    </AnimatePresence>,
    document.body,
  );
}
