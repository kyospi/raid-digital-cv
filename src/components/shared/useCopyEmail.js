'use client';

import { useCallback } from 'react';
import { contactHandle, contactsFor } from '@/lib/contact';
import { useToast } from '../ios/Toast';
import { useContent } from '../providers/content';
import { useLang } from '../providers/lang';
import { useMode } from '../providers/mode';

// Tombol "Salin email". Mengembalikan null bila tidak ada kontak email.
// Bila browser tidak mengizinkan menyalin (izin ditolak, atau halaman tidak
// dibuka lewat HTTPS), yang dibuka adalah aplikasi email, tanpa mengaku "disalin".
export function useCopyEmail() {
  const content = useContent();
  const { t } = useLang();
  const { show } = useToast();
  const { mode } = useMode();
  const mail = contactsFor(content.contacts, mode).find((contact) => contact.platform === 'email');
  const url = mail?.url ?? '';
  const done = t(content.ui.toastCopied);

  const copy = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(contactHandle(url));
      show(done);
    } catch {
      window.open(url, '_self');
    }
  }, [url, done, show]);

  return mail ? { address: contactHandle(url), copy } : null;
}
