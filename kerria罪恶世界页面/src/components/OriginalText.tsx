import { paragraphs, text } from '../content';

export function OriginalText({ index, className = '', emphasize = false }: { index: number; className?: string; emphasize?: boolean }) {
  const value = text(index);
  const split = emphasize ? value.indexOf('：') : -1;
  return <p id={paragraphs[index].id} data-original={index} tabIndex={-1} className={`original-text ${className}`}>
    {split > -1 ? <><strong>{value.slice(0, split + 1)}</strong>{value.slice(split + 1)}</> : value}
  </p>;
}

export function Subheading({ index, english, children }: { index: number; english: string; children?: React.ReactNode }) {
  return <div className="subheading-row flex items-center justify-between gap-4">
    <h3 id={paragraphs[index].id} data-original={index} tabIndex={-1} className="flex items-center gap-3"><span className="small-diamond" aria-hidden="true" />{text(index)}</h3>
    <span className="micro-label hidden sm:block">{english}</span>
    {children}
  </div>;
}
