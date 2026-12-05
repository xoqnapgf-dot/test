import type { ReactNode } from "react";

type SectionHeadProps = {
  index: string;
  kicker: string;
  title: ReactNode;
  description?: ReactNode;
  actions?: ReactNode;
  aside?: ReactNode;
};

export function SectionHead({
  index,
  kicker,
  title,
  description,
  actions,
  aside,
}: SectionHeadProps) {
  return (
    <div className="section-head" data-reveal>
      <div>
        <div className="section-kicker">
          <span className="idx">{index}</span>
          <span className="name">{kicker}</span>
        </div>
        <h2 className="section-title">{title}</h2>
        {actions && <div className="section-actions">{actions}</div>}
      </div>
      <div>
        {description && <p className="section-copy">{description}</p>}
        {aside}
      </div>
    </div>
  );
}
