'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import Icon from './Icon';
import { SPRING } from './motion';

const ToastContext = createContext({ show: () => {} });
const STAY = 2200; // ms

// Pesan singkat ala Dynamic Island di puncak layar. Wadahnya selalu ada
// (role="status"), supaya pembaca layar ikut membacakan pesan yang muncul.
export function ToastProvider({ children }) {
  const [toast, setToast] = useState(null);
  const timer = useRef(0);

  const show = useCallback((message) => {
    window.clearTimeout(timer.current);
    setToast({ id: Date.now(), message });
    timer.current = window.setTimeout(() => setToast(null), STAY);
  }, []);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const value = useMemo(() => ({ show }), [show]);
  return (
    <ToastContext.Provider value={value}>
      {children}
      <div id="toast" className="toast" role="status" aria-live="polite">
        <AnimatePresence>
          {toast ? (
            <motion.p
              key={toast.id}
              className="toast__pill"
              initial={{ opacity: 0, y: -18, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -12, scale: 0.94 }}
              transition={SPRING}
            >
              <Icon name="check" size={16} />
              {toast.message}
            </motion.p>
          ) : null}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  );
}

export const useToast = () => useContext(ToastContext);
