'use client';

import { useEffect, useRef, type ReactNode } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { usePathname } from 'next/navigation';

export function MotionPage({ children }: { children: ReactNode }) {
  const path = usePathname();
  const reduced = useReducedMotion();

  return <motion.main id="main-content" key={path} initial={false} animate={{ opacity: 1 }} transition={{ duration: reduced ? 0 : .2 }}>
    {children}
  </motion.main>;
}

export function ScrollReveal({ children, className }: { children: ReactNode; className?: string }) {
  const reduced = useReducedMotion();
  return <motion.div className={className} initial={false} whileInView={reduced ? undefined : { y: [6, 0] }}
    viewport={{ once: true, amount: .15 }} transition={{ duration: .35 }}>
    {children}
  </motion.div>;
}

export function Overlay({ children, close, label, drawer = false }: {
  children: ReactNode; close: () => void; label: string; drawer?: boolean;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const onClose = useRef(close);
  const reduced = useReducedMotion();
  onClose.current = close;

  useEffect(() => {
    const element = dialog.current;
    if (!element) return;
    const previous = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const previousOverflow = document.body.style.overflow;
    const cancel = (event: Event) => {
      event.preventDefault();
      onClose.current();
    };
    element.addEventListener('cancel', cancel);
    document.body.style.overflow = 'hidden';
    element.showModal();
    return () => {
      element.removeEventListener('cancel', cancel);
      element.close();
      document.body.style.overflow = previousOverflow;
      if (previous?.isConnected) previous.focus();
    };
  }, []);

  return <dialog ref={dialog} aria-label={label} className={drawer ? 'drawer-dialog' : 'center-dialog'}
    onClick={event => { if (event.currentTarget === event.target) close(); }}>
    <motion.div className={drawer ? 'drawer-panel' : 'dialog-panel'}
      initial={reduced ? false : drawer ? { x: '100%' } : { y: 12, opacity: 0 }}
      animate={{ x: 0, y: 0, opacity: 1 }} transition={{ duration: reduced ? 0 : .24, ease: 'easeOut' }}>
      {children}
    </motion.div>
  </dialog>;
}
