import type { Block, Chapter } from "../content/types";
import {
  Battle,
  ChairsFigure,
  ClapperFigure,
  DialFigure,
  EndMark,
  OpBoard,
  Paragraph,
  Photo,
  Quote,
  Scene,
  Slip,
  SmsGroup,
  Verse,
  Vignette,
} from "./Blocks";

type SmsBlock = Extract<Block, { type: "sms" }>;

/** 连续的短信合并成一组气泡 */
function groupBlocks(blocks: Block[]) {
  const out: (Block | { type: "smsgroup"; items: SmsBlock[] })[] = [];
  for (const b of blocks) {
    if (b.type === "sms") {
      const last = out[out.length - 1];
      if (last && last.type === "smsgroup") last.items.push(b);
      else out.push({ type: "smsgroup", items: [b] });
    } else out.push(b);
  }
  return out;
}

export function ChapterView({ ch }: { ch: Chapter }) {
  const grouped = groupBlocks(ch.blocks);
  const up = !!ch.up;
  return (
    <section
      id={ch.id}
      className={`chapter scroll-mt-4 pt-14 lg:pt-20 ${up ? "is-up" : "is-down"}`}
      aria-labelledby={`${ch.id}-title`}
    >
      <div className="mx-auto max-w-[var(--measure)] px-5 sm:px-0">
        <div className={`ch-rule ${up ? "up" : ""}`} />
        <header className="mt-6 flex flex-col-reverse sm:flex-row sm:items-start sm:justify-between gap-3 sm:gap-5">
          <div className="min-w-0">
            <div className="flex items-start gap-4">
              <span className="ch-num-box vertical shrink-0" aria-hidden="true">
                第{ch.num}章
              </span>
              <h2 id={`${ch.id}-title`} className="ch-title">
                <span className="sr-only">第{ch.num}章 </span>
                {ch.title}
              </h2>
            </div>
            <dl className="ch-meta mt-5">
              <dt>时</dt>
              <dd>{ch.when}</dd>
              <dt>地</dt>
              <dd>{ch.where}</dd>
              {ch.tick && (
                <>
                  <dt>拨</dt>
                  <dd>{ch.tick}</dd>
                </>
              )}
            </dl>
          </div>
          <div
            className="ch-depth shrink-0 self-end sm:self-auto"
            aria-label={`${up ? "上行" : "下行"}，深度 ${ch.depth} 米`}
          >
            <span className="ch-dir" aria-hidden="true">
              {up ? "上行 ↑" : "下行 ↓"}
            </span>
            −{ch.depth}
            <small>m</small>
          </div>
        </header>

        <figure className={`ch-fig reveal ${ch.wide ? "wide" : ""}`}>
          <img
            src={ch.image}
            width={ch.imageW ?? 1400}
            height={ch.imageH ?? 933}
            loading="lazy"
            decoding="async"
            alt={ch.imageAlt}
          />
          <figcaption>{ch.imageAlt}</figcaption>
        </figure>

        <div className="prose">
          {grouped.map((b, i) => {
            switch (b.type) {
              case "p":
                return <Paragraph key={i} text={b.text} note={b.note} />;
              case "scene":
                return <Scene key={i} text={b.text} />;
              case "smsgroup":
                return <SmsGroup key={i} items={b.items} />;
              case "quote":
                return <Quote key={i} lines={b.lines} cite={b.cite} />;
              case "verse":
                return <Verse key={i} {...b} />;
              case "battle":
                return <Battle key={i} {...b} />;
              case "figure":
                return b.id === "dial" ? (
                  <DialFigure key={i} />
                ) : b.id === "chairs" ? (
                  <ChairsFigure key={i} />
                ) : b.id === "ban" ? (
                  <ClapperFigure key={i} />
                ) : (
                  <OpBoard key={i} />
                );
              case "vignette":
                return <Vignette key={i} {...b} />;
              case "photo":
                return <Photo key={i} {...b} />;
              case "slip":
                return <Slip key={i} {...b} />;
              case "end":
                return <EndMark key={i} text={b.text} />;
              default:
                return null;
            }
          })}
        </div>
      </div>
    </section>
  );
}
