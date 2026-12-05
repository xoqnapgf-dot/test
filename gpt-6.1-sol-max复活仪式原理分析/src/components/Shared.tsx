import { createContext, useContext, useEffect, useRef, type ReactNode } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { X } from 'lucide-react';

export const ReadingContext = createContext({
  openSource: (_id: number) => {},
  motionEnabled: true,
});

export function Cite({ id }: { id: number }) {
  const { openSource } = useContext(ReadingContext);
  return <sup className="citation"><button type="button" onClick={() => openSource(id)} aria-label={`查看参考资料 ${id}`}>[{id}]</button></sup>;
}

export function BrandMark({ className = '' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 42 46" fill="none" aria-hidden="true">
      <path d="M21 40V19M21 29 9 22M21 24 32 17M21 19 14 11M21 32 30 27M21 36 13 31M21 19 24 8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M14 11C5 8 2 17 7 22M24 8C32 3 39 10 34 17M13 31C6 33 3 28 6 24M30 27C37 28 40 21 35 18" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
      <circle cx="14" cy="11" r="2.1" fill="currentColor" />
      <circle cx="24" cy="8" r="2.1" fill="currentColor" />
      <circle cx="9" cy="22" r="1.7" fill="currentColor" />
      <circle cx="32" cy="17" r="1.7" fill="currentColor" />
      <circle cx="30" cy="27" r="1.7" fill="currentColor" />
      <circle cx="13" cy="31" r="1.7" fill="currentColor" />
    </svg>
  );
}

export function Reveal({ children, className = '', delay = 0 }: { children: ReactNode; className?: string; delay?: number }) {
  const { motionEnabled } = useContext(ReadingContext);
  const reduced = useReducedMotion();
  const animate = motionEnabled && !reduced;
  return <motion.div className={className} initial={animate ? { clipPath: 'inset(0 0 100% 0)', y: 20 } : false} whileInView={{ clipPath: 'inset(0 0 0% 0)', y: 0 }} viewport={{ once: true, margin: '0px 0px -35px 0px' }} transition={{ duration: 0.75, delay, ease: [0.22, 1, 0.36, 1] }}>{children}</motion.div>;
}

export function SectionHeading({ number, english, title, description }: { number: string; english: string; title: ReactNode; description?: ReactNode }) {
  return (
    <Reveal className="section-heading">
      <div className="section-kicker"><span>{number}</span><span className="kicker-rule" /><span>{english}</span></div>
      <h2>{title}</h2>
      {description && <p className="section-description">{description}</p>}
    </Reveal>
  );
}

export function Modal({ title, eyebrow, children, onClose, className = '' }: { title: ReactNode; eyebrow?: string; children: ReactNode; onClose: () => void; className?: string }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    if (dialog && !dialog.open) dialog.showModal();
    // Removing the node closes it; calling close() here fires onClose during StrictMode's effect replay.
    return () => { document.body.style.overflow = previous; };
  }, []);

  return (
    <dialog ref={ref} className={`reading-dialog ${className}`} aria-labelledby="dialog-heading" onClose={onClose} onClick={(e) => { if (e.target === e.currentTarget) e.currentTarget.close(); }} onKeyDown={(event) => {
      if (event.key !== 'Tab') return;
      const items = [...event.currentTarget.querySelectorAll<HTMLElement>('button:not([disabled]), a[href], input:not([disabled]), select:not([disabled]), [tabindex="0"]')].filter((element) => element.getClientRects().length > 0);
      const first = items[0];
      const last = items[items.length - 1];
      if (!first || !last) return;
      if (event.shiftKey && (document.activeElement === first || !event.currentTarget.contains(document.activeElement))) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }}>
      <div className="dialog-sheet">
        <button className="dialog-close icon-button" type="button" aria-label="关闭弹窗" onClick={() => ref.current?.close()}><X size={21} /></button>
        {eyebrow && <p className="eyebrow">{eyebrow}</p>}
        <h2 id="dialog-heading">{title}</h2>
        {children}
      </div>
    </dialog>
  );
}