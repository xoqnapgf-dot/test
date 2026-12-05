import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, ArrowUpRight, Maximize2, X } from "lucide-react";
import { entries, images, plates, type Plate, type WorldEntry } from "../data/world";
import { Reveal, SectionHeading } from "./Primitives";

export function Gallery({ onOpenEntry }: { onOpenEntry: (entry: WorldEntry) => void }) {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const [index, setIndex] = useState(0);
  const [lightbox, setLightbox] = useState<Plate | null>(null);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    const onScroll = () => {
      const cards = [...track.querySelectorAll<HTMLElement>(".plate-card")];
      const left = track.scrollLeft + track.clientWidth * 0.25;
      let best = 0;
      cards.forEach((card, i) => {
        if (card.offsetLeft <= left) best = i;
      });
      setIndex(best);
    };
    track.addEventListener("scroll", onScroll, { passive: true });
    return () => track.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!lightbox) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setLightbox(null);
      if (event.key === "ArrowRight") step(1, lightbox);
      if (event.key === "ArrowLeft") step(-1, lightbox);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  const step = (direction: number, from?: Plate) => {
    if (from) {
      const i = plates.indexOf(from);
      setLightbox(plates[(i + direction + plates.length) % plates.length]);
      return;
    }
    const track = trackRef.current;
    if (!track) return;
    const cards = [...track.querySelectorAll<HTMLElement>(".plate-card")];
    const next = Math.min(cards.length - 1, Math.max(0, index + direction));
    cards[next]?.scrollIntoView({ behavior: "smooth", inline: "start", block: "nearest" });
  };

  const entryFor = (plate: Plate) => entries.find((entry) => entry.id === plate.entry);

  return (
    <section className="section gallery" id="plates" aria-labelledby="gallery-title">
      <div className="container-wide">
        <Reveal>
          <SectionHeading
            eyebrow="PLATES · 图版长廊"
            title={
              <>
                <span id="gallery-title">
                  十幅图版，
                  <br />
                  <span className="gold-text">十个不存在的地点</span>
                </span>
              </>
            }
            english="CONCEPT PLATES · GENERATED FOR THIS ARCHIVE"
            intro={
              <p>
                这些是为本档案生成的概念图版，不是原文插图。它们的任务只有一个：给那些原本无法被画出的层级一个可以停留的视觉锚点。点击任意一幅可放大，或跳到它对应的档案。
              </p>
            }
            side={
              <div className="gallery-controls">
                <span className="font-latin text-[11px] tracking-[0.2em] text-[rgba(200,169,110,0.6)]">
                  {String(index + 1).padStart(2, "0")} / {String(plates.length).padStart(2, "0")}
                </span>
                <button type="button" className="map-tool" aria-label="上一幅" onClick={() => step(-1)}>
                  <ArrowLeft size={13} />
                </button>
                <button type="button" className="map-tool" aria-label="下一幅" onClick={() => step(1)}>
                  <ArrowRight size={13} />
                </button>
              </div>
            }
          />
        </Reveal>
      </div>

      <div className="plate-track" ref={trackRef}>
        {plates.map((plate, i) => (
          <figure
            key={plate.key}
            className={`plate-card ${plate.orientation} ${i === index ? "is-current" : ""}`}
          >
            <button
              type="button"
              className="plate-media"
              onClick={() => setLightbox(plate)}
              aria-label={`放大图版 ${plate.no} ${plate.title}`}
            >
              <img src={images[plate.key]} alt={`概念图版 ${plate.no}：${plate.title}`} loading="lazy" decoding="async" />
              <span className="plate-zoom" aria-hidden="true">
                <Maximize2 size={13} />
              </span>
            </button>
            <figcaption>
              <span className="plate-no">PLATE {plate.no}</span>
              <strong>{plate.title}</strong>
              <p>{plate.caption}</p>
              {entryFor(plate) && (
                <button type="button" className="plate-link" onClick={() => onOpenEntry(entryFor(plate)!)}>
                  {entryFor(plate)!.name} <ArrowUpRight size={11} />
                </button>
              )}
            </figcaption>
          </figure>
        ))}
        <div className="plate-end" aria-hidden="true">
          <span>∞</span>
          <p>图版可以继续增加，世界也是。</p>
        </div>
      </div>

      {lightbox && (
        <div
          className="lightbox"
          role="dialog"
          aria-modal="true"
          aria-label={`图版 ${lightbox.no} ${lightbox.title}`}
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setLightbox(null);
          }}
        >
          <button type="button" className="lightbox-close" aria-label="关闭" onClick={() => setLightbox(null)}>
            <X size={18} />
          </button>
          <button type="button" className="lightbox-nav prev" aria-label="上一幅" onClick={() => step(-1, lightbox)}>
            <ArrowLeft size={18} />
          </button>
          <figure>
            <img src={images[lightbox.key]} alt={`概念图版 ${lightbox.no}：${lightbox.title}`} />
            <figcaption>
              <span className="plate-no">PLATE {lightbox.no}</span>
              <strong>{lightbox.title}</strong>
              <p>{lightbox.caption}</p>
              {entryFor(lightbox) && (
                <button
                  type="button"
                  className="btn !min-h-9 !px-4"
                  onClick={() => {
                    setLightbox(null);
                    onOpenEntry(entryFor(lightbox)!);
                  }}
                >
                  打开对应档案 <ArrowUpRight size={12} />
                </button>
              )}
            </figcaption>
          </figure>
          <button type="button" className="lightbox-nav next" aria-label="下一幅" onClick={() => step(1, lightbox)}>
            <ArrowRight size={18} />
          </button>
        </div>
      )}
    </section>
  );
}
