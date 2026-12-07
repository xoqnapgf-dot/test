import { useEffect, useRef, type ReactNode } from 'react';
import { X } from 'lucide-react';

export function ReadingOverlay({ title, children, onClose, wide = false }: { title: string; children: ReactNode; onClose: () => void; wide?: boolean }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const closeRef = useRef(onClose);
  closeRef.current = onClose;

  useEffect(() => {
    const element = dialog.current;
    const previousFocus = document.activeElement as HTMLElement | null;
    const previousOverflow = document.body.style.overflow;
    element?.showModal();
    document.body.style.overflow = 'hidden';
    return () => {
      element?.close();
      document.body.style.overflow = previousOverflow;
      previousFocus?.focus({ preventScroll: true });
    };
  }, []);

  return (
    <dialog ref={dialog} className={`reading-overlay ${wide ? 'overlay-wide' : ''}`} aria-label={title} onCancel={(event) => { event.preventDefault(); closeRef.current(); }} onClick={(event) => { if (event.target === dialog.current) closeRef.current(); }}>
      <div className="overlay-inner">
        <div className="overlay-topline"><span>{title}</span><button className="icon-button" onClick={onClose} aria-label="关闭窗口"><X size={22} /></button></div>
        {children}
      </div>
    </dialog>
  );
}