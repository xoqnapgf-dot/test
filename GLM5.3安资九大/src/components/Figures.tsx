import type { ReactNode } from "react";
import type { SectionImage } from "../data/sections";

export function Plate({ image, variant }: { image: SectionImage; variant?: "vignette" }) {
  return (
    <figure className={`plate ${variant === "vignette" ? "vignette" : ""}`}>
      <div className="plate-frame">
        <img src={image.src} alt={image.alt} width={1400} height={933} loading="lazy" decoding="async" />
      </div>
      <figcaption>
        <span className="lbl">图版</span>
        <span>{image.caption}</span>
      </figcaption>
    </figure>
  );
}

export function Attachment({ code, title, children }: { code: string; title: string; children: ReactNode }) {
  return (
    <div className="attachment">
      <div className="attachment-head">
        <span className="mono">附件 {code}</span>
        <h4>{title}</h4>
      </div>
      <div className="attachment-body">{children}</div>
    </div>
  );
}
