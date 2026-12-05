import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { byId } from "../data/characters";
import { HAND } from "../data/hand";
import { useCtx } from "../ctx";
import { Item, Portrait, Redact, Stamp, Tape, TagChip } from "./ui";
import { parseTag } from "../data/types";

export function LifeStamp({ life }: { life: "alive" | "dead" | "unknown" }) {
  if (life === "dead") return <Stamp className="text-[15px] md:text-xl">{HAND.stamp2}</Stamp>;
  if (life === "unknown") return <Stamp ink className="text-[15px] md:text-xl">{HAND.stamp3}</Stamp>;
  return null;
}

export default function Dossier({ rootId, shared, onClose }: { rootId: string; shared: boolean; onClose: () => void }) {
  const { spoiler, setSpoiler } = useCtx();
  const [cur, setCur] = useState(rootId);
  const c = byId(cur);
  const scroller = useRef<HTMLDivElement>(null);
  const redact = spoiler && !!c.spoiler;

  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", k);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", k);
      document.body.style.overflow = prev;
    };
  }, [onClose]);

  useEffect(() => {
    scroller.current?.scrollTo({ top: 0 });
  }, [cur]);

  return (
    <div className="fixed inset-0 z-[80] flex items-end justify-center md:items-center md:p-8" role="dialog" aria-modal="true" aria-label={`${c.name} 的档案`}>
      <motion.div className="absolute inset-0 bg-night/85 backdrop-blur-sm" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} />
      <motion.div
        layoutId={shared ? `card-${rootId}` : undefined}
        initial={shared ? undefined : { opacity: 0, y: 60, scale: 0.97 }}
        animate={shared ? undefined : { opacity: 1, y: 0, scale: 1 }}
        exit={shared ? undefined : { opacity: 0, y: 40, scale: 0.98 }}
        transition={{ type: "spring", stiffness: 240, damping: 30 }}
        className="manila relative z-10 flex h-[94svh] w-full max-w-[980px] flex-col rounded-t-lg p-2 md:h-[88vh] md:rounded-md md:p-3"
        style={{ borderRadius: 8 }}
      >
        <motion.div className="flex min-h-0 flex-1 flex-col" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ delay: 0.22, duration: 0.35 }}>
          {/* 文件夹标签条 */}
          <div className="flex items-center justify-between px-3 pb-2 pt-1">
            <div className="typed text-[11px] font-bold uppercase tracking-[0.3em] text-[#4b3d1c]">dossier · {c.id}</div>
            <button onClick={onClose} className="grid h-8 w-8 place-items-center rounded-full bg-[#4b3d1c]/15 text-[#3a2e12] transition-colors hover:bg-blood hover:text-paper" aria-label="关闭">
              <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round"><path d="M6 6l12 12M18 6L6 18" /></svg>
            </button>
          </div>

          <div ref={scroller} className="paper slim min-h-0 flex-1 overflow-y-auto rounded-sm px-5 pb-10 pt-8 md:px-10">
            {/* 头部 */}
            <div className="grid gap-6 md:grid-cols-[210px_1fr] md:gap-9">
              <div className="relative mx-auto w-[190px] md:w-full">
                <div className="polaroid -rotate-2">
                  <Tape className="-top-3 left-1/2 -translate-x-1/2" />
                  <Portrait id={c.id} token={c.token} dead={c.life === "dead"} className="aspect-[3/4] w-full" />
                  <div className="px-1 pb-3 pt-2 text-center">
                    <div className="typed text-[10px] tracking-[0.2em] text-black/55">{c.tokenNote || c.role}</div>
                  </div>
                </div>
                <div className="absolute -right-4 bottom-10 md:-right-6"><LifeStamp life={c.life} /></div>
              </div>

              <div>
                <div className="typed text-[11px] uppercase tracking-[0.3em] text-black/50">{c.role}</div>
                <h3 className="mt-1 flex flex-wrap items-baseline gap-x-4 text-[40px] font-black leading-[1.1] tracking-[0.06em] text-[#16181a] md:text-[56px]">
                  {c.name}
                  {c.sub && <span className="text-[17px] font-bold tracking-[0.2em] text-blood md:text-[20px]">{c.sub}</span>}
                </h3>
                {c.line && (
                  <p className="hand mt-4 -rotate-1 text-[24px] leading-[1.35] text-biro md:text-[28px]">“{c.line.replace(/^[(（]|[)）]$/g, "")}”</p>
                )}
                <div className="mt-4 flex flex-wrap items-center gap-3 text-[13px] text-[#4a4a42]">
                  <span className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 ${c.life === "alive" ? "border-[#2d6a4d]/50 text-[#2d6a4d]" : c.life === "dead" ? "border-blood/50 text-blood" : "border-[#1f2a44]/50 text-[#1f2a44]"}`}>
                    <span className={`h-2 w-2 rounded-full ${c.life === "alive" ? "bg-[#2d8a5d]" : c.life === "dead" ? "bg-blood" : "bg-[#1f2a44]"}`} />
                    {c.lifeText}
                  </span>
                  {c.spoiler && (
                    <button onClick={() => setSpoiler(!spoiler)} className="rounded-full border border-black/25 px-3 py-1 text-[12px] tracking-[0.1em] hover:border-blood hover:text-blood">
                      含剧透 · {spoiler ? "已涂黑,点击条目揭开" : "点此涂黑"}
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* 基本信息 */}
            {c.facts.length > 0 && (
              <dl className="mt-9 border-t-2 border-[#20231f]/70">
                {c.facts.map((f) => {
                  const pt = parseTag(f.v);
                  return (
                    <div key={f.k + f.v} className="grid grid-cols-[72px_1fr] gap-3 border-b border-dashed border-black/20 py-2.5 md:grid-cols-[96px_1fr]">
                      <dt className="text-[13px] font-black tracking-[0.18em] text-blood">{f.k}</dt>
                      <dd className="text-[14.5px] leading-[1.8] text-[#262a25] md:text-[15px]">
                        {(f.tag || pt.tag) && <><TagChip tag={(f.tag || pt.tag)!} />{" "}</>}
                        <Redact on={redact && /死|真凶|收容|去向|2026|解除/.test(f.v) && c.id === "qi"}>{pt.text}</Redact>
                      </dd>
                    </div>
                  );
                })}
              </dl>
            )}

            {/* 分块 */}
            <div className="mt-8 grid gap-x-10 gap-y-7 md:grid-cols-2">
              {c.blocks.map((b) => (
                <section key={b.title} className={b.items.length > 4 ? "md:col-span-2" : ""}>
                  <h4 className="mb-2.5 flex items-center gap-2 text-[15px] font-black tracking-[0.2em] text-[#16181a]">
                    <span className="h-3.5 w-[3px] bg-blood" />{b.title}
                  </h4>
                  <ul className="space-y-2">
                    {b.items.map((it) => (
                      <li key={it} className="relative pl-4 text-[14.5px] leading-[1.95] text-[#2a2e28] before:absolute before:left-0 before:top-[0.85em] before:h-[5px] before:w-[5px] before:rotate-45 before:bg-blood/70 md:text-[15px]">
                        <Item s={it} redact={redact} />
                      </li>
                    ))}
                  </ul>
                </section>
              ))}
            </div>

            {/* 关系 */}
            {c.rel && c.rel.length > 0 && (
              <section className="mt-9">
                <h4 className="mb-3 flex items-center gap-2 text-[15px] font-black tracking-[0.2em] text-[#16181a]"><span className="h-3.5 w-[3px] bg-blood" />关系</h4>
                <div className="grid gap-3 sm:grid-cols-2">
                  {c.rel.map((r) => {
                    const o = byId(r.to);
                    return (
                      <button key={r.to} onClick={() => setCur(r.to)} className="group flex items-start gap-3 rounded-sm border border-black/15 bg-white/25 p-3 text-left transition-all hover:-translate-y-0.5 hover:border-blood/60 hover:bg-white/50">
                        <Portrait id={o.id} token={o.token} className="h-12 w-10 shrink-0" />
                        <span>
                          <span className="block text-[15px] font-black tracking-[0.1em] text-[#16181a] group-hover:text-blood">{o.name}</span>
                          <span className="mt-0.5 block text-[13px] leading-[1.7] text-[#454740]">{r.note}</span>
                        </span>
                      </button>
                    );
                  })}
                </div>
              </section>
            )}

            {c.voice && (
              <section className="mt-9 border-l-4 border-biro/50 bg-white/20 px-5 py-4">
                <div className="typed text-[11px] uppercase tracking-[0.3em] text-black/50">voice · 口吻</div>
                <p className="mt-1 text-[15px] leading-[1.9] text-[#262a25]">{c.voice}</p>
              </section>
            )}

            {c.canon && c.canon.length > 0 && (
              <section className="relative mt-9 rounded-sm border-2 border-dashed border-blood/50 px-5 pb-4 pt-6">
                <div className="absolute -top-4 left-4"><Stamp className="bg-[#e8dfc9] px-3 text-[15px]" rot={-3}>{HAND.hardCanon}</Stamp></div>
                <ul className="space-y-1.5">
                  {c.canon.map((t) => (
                    <li key={t} className="text-[15px] font-bold leading-[1.8] text-[#2a1410]">◆ <Redact on={redact}>{t}</Redact></li>
                  ))}
                </ul>
              </section>
            )}

            {c.hooks && c.hooks.length > 0 && (
              <section className="mt-9">
                <h4 className="mb-2.5 flex items-center gap-2 text-[15px] font-black tracking-[0.2em] text-[#16181a]"><span className="h-3.5 w-[3px] bg-amber" />续写钩子</h4>
                <ul className="space-y-2">
                  {c.hooks.map((h) => (
                    <li key={h} className="hand text-[22px] leading-[1.4] text-biro">· {h}</li>
                  ))}
                </ul>
              </section>
            )}
          </div>
        </motion.div>
      </motion.div>
    </div>
  );
}
