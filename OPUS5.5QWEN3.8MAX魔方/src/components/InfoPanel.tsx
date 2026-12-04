import { useEffect, useRef, useState } from "react";
import {
  AIS,
  ABILITIES,
  TAGS,
  LINK_NAMES,
  LINK_DESC,
  PAIR_LIST,
  PASSAGE_NAME,
  PASSAGE_DESC,
  HYBRID_DESC,
  EGG_HINTS,
  CONTROLS_DESC,
} from "../engine/data";

const TABS = ["操作", "六面", "五十四格", "组合", "世界", "彩蛋"] as const;
type Tab = (typeof TABS)[number];

// the net of the cube: which family sits on which face
const NET: [number, number, number][] = [
  [5, 0, 1],
  [1, 1, 1],
  [3, 2, 1],
  [0, 3, 1],
  [2, 1, 0],
  [4, 1, 2],
];
const DIR = ["+X 右", "+Z 前", "+Y 上", "−Z 后", "−Y 下", "−X 左"];

const S = {
  stroke: "currentColor",
  strokeWidth: 1.5,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  fill: "none",
};

function TagIcon({ tag }: { tag: number }) {
  const c = (
    <svg viewBox="0 0 24 24" width="15" height="15" className="tagicon" aria-hidden {...S}>
      {tag === 0 && (
        <>
          <path pathLength={1} d="M4 6.5h16M4 12h11M4 17.5h14" />
          <path pathLength={1} d="M18.5 10.5v8" />
        </>
      )}
      {tag === 1 && (
        <>
          <path pathLength={1} d="M5 19V9a3 3 0 0 1 3-3h3" />
          <path pathLength={1} d="M11 6h7M11 13h7" />
          <circle pathLength={1} cx="20" cy="6" r="1.6" />
          <circle pathLength={1} cx="20" cy="13" r="1.6" />
        </>
      )}
      {tag === 2 && (
        <>
          <path pathLength={1} d="M2.5 12S6.5 6 12 6s9.5 6 9.5 6-4 6-9.5 6-9.5-6-9.5-6Z" />
          <circle pathLength={1} cx="12" cy="12" r="2.6" />
        </>
      )}
      {tag === 3 && <path pathLength={1} d="M3 10.5v3M7 7.5v9M11 4.5v15M15 8.5v7M19 11v2M22 9.5v5" />}
      {tag === 4 && <path pathLength={1} d="M8.5 6 3 12l5.5 6M15.5 6 21 12l-5.5 6M13.5 4.5l-3 15" />}
      {tag === 5 && (
        <>
          <circle pathLength={1} cx="10.5" cy="10.5" r="6" />
          <path pathLength={1} d="m15 15 5 5" />
        </>
      )}
      {tag === 6 && (
        <>
          <path pathLength={1} d="m5 3 5.5 16 2.2-6.3 6.3-2.2L5 3Z" />
          <path pathLength={1} d="M3 20h5" />
        </>
      )}
      {tag === 7 && (
        <>
          <rect pathLength={1} x="4" y="4" width="16" height="16" rx="2.5" />
          <rect pathLength={1} x="8.5" y="8.5" width="7" height="7" rx="1.5" />
          <path pathLength={1} d="M12 1.8v2.2M12 20v2.2M1.8 12H4M20 12h2.2" />
        </>
      )}
    </svg>
  );
  return c;
}

function CubeNet() {
  const F = 34;
  const G = 5;
  const w = F * 4 + G * 3;
  const h = F * 3 + G * 2;
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="mx-auto w-[240px]">
      {NET.map(([ai, fc, fr]) => {
        const x = fc * (F + G);
        const y = fr * (F + G);
        const a = AIS[ai];
        return (
          <g key={a.key} className="net-cell" style={{ transformOrigin: `${x + F / 2}px ${y + F / 2}px` }}>
            <rect x={x} y={y} width={F} height={F} rx={3} fill={a.ground} opacity={0.16} />
            <rect x={x} y={y} width={F} height={F} rx={3} fill="none" stroke={a.accent} strokeOpacity={0.55} />
            {[0, 1, 2].map((r) =>
              [0, 1, 2].map((c) => (
                <rect
                  key={`${r}-${c}`}
                  x={x + 4 + c * 9}
                  y={y + 4 + r * 9}
                  width={7.4}
                  height={7.4}
                  rx={1.6}
                  fill={a.accent}
                  opacity={r === 1 && c === 1 ? 0.95 : 0.5}
                />
              ))
            )}
          </g>
        );
      })}
      {NET.map(([ai, fc, fr]) => (
        <text
          key={`t-${ai}`}
          x={fc * (F + G) + F / 2}
          y={fr * (F + G) + F / 2 + 3}
          textAnchor="middle"
          fontSize="8.5"
          fill="rgba(255,255,255,0.82)"
          style={{ paintOrder: "stroke", letterSpacing: "0.06em" }}
        >
          {AIS[ai].name}
        </text>
      ))}
    </svg>
  );
}

function useReveal(dep: unknown, ref: React.RefObject<HTMLDivElement | null>) {
  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    const els = Array.from(root.querySelectorAll<HTMLElement>(".reveal"));
    if (!("IntersectionObserver" in window)) {
      els.forEach((e) => e.classList.add("in"));
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((en) => {
          if (en.isIntersecting) {
            en.target.classList.add("in");
            io.unobserve(en.target);
          }
        });
      },
      { root, rootMargin: "0px 0px -6% 0px", threshold: 0.05 }
    );
    els.forEach((e, i) => {
      e.style.transitionDelay = `${Math.min(i, 8) * 45}ms`;
      io.observe(e);
    });
    return () => io.disconnect();
  }, [dep, ref]);
}

export default function InfoPanel({ onClose }: { onClose: () => void }) {
  const [tab, setTab] = useState<Tab>("操作");
  const scroll = useRef<HTMLDivElement>(null);
  useReveal(tab, scroll);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-40" onPointerDown={onClose}>
      <aside
        className="panel panel-in absolute right-0 top-0 flex h-full w-[min(474px,95vw)] flex-col text-[13px] leading-relaxed text-white/72 shadow-[0_0_80px_rgba(0,0,0,0.6)]"
        onPointerDown={(e) => e.stopPropagation()}
      >
        <header className="flex items-start justify-between px-6 pb-3 pt-6">
          <div>
            <h1 className="ui-display text-[19px] leading-tight text-white/92">六面 · 五十四格 · 六个世界</h1>
            <p className="mt-1 text-[11px] tracking-[0.22em] text-white/32">AI CUBE — FIELD GUIDE</p>
          </div>
          <button
            aria-label="关闭"
            onClick={onClose}
            className="-mr-2 rounded-full p-2 text-white/35 transition hover:rotate-90 hover:bg-white/8 hover:text-white/85"
            style={{ transitionDuration: "400ms" }}
          >
            <svg width="13" height="13" viewBox="0 0 14 14">
              <path d="M2 2l10 10M12 2L2 12" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
            </svg>
          </button>
        </header>

        <nav className="tabs flex overflow-x-auto border-b border-white/8 px-6">
          {TABS.map((t) => (
            <button key={t} onClick={() => setTab(t)} className={`tab ${tab === t ? "tab-on" : ""}`}>
              {t}
            </button>
          ))}
        </nav>

        <div ref={scroll} className="info-scroll flex-1 overflow-y-auto px-6 pb-14 pt-5">
          {tab === "操作" && (
            <div className="space-y-5">
              <div className="reveal">
                <CubeNet />
                <p className="mt-3 text-center text-[11px] tracking-[0.1em] text-white/32">魔方展开图 · 中央格为各面之“魂”，固定不动</p>
              </div>
              {CONTROLS_DESC.map((c, i) => (
                <p key={i} className="reveal rounded-[3px] border-l border-white/12 bg-white/[0.035] px-3.5 py-2.5 text-white/62">
                  {c}
                </p>
              ))}
              <div className="reveal sect" style={{ ["--sc" as string]: "rgba(255,255,255,0.22)" }}>
                <p className="text-white/58">
                  六个面分别代表六个主流 AI 系列，每面九格是该 AI 的九种能力。扭动魔方会把不同 AI 的能力混排到同一面，相邻格子之间随即产生组合反应；每面外侧悬浮的小世界，其地貌、天气、天空与居民状态完全由该面当前的九格决定。九格归位同源时，该面与它的世界一同进入“完满态”。
                </p>
              </div>
              <div className="reveal sect" style={{ ["--sc" as string]: "rgba(255,255,255,0.22)" }}>
                <div className="mb-1.5 text-[11px] tracking-[0.18em] text-white/34">选面依据（2026 年检索）</div>
                <p className="text-white/50">
                  GPT、Claude、Gemini、Grok 在各大盲测榜单中长期位列前十；DeepSeek 与 Qwen 是影响力最大的两个开源权重家族（Qwen 占 Hugging Face 开源下载过半、衍生模型数遥遥领先，DeepSeek R1 曾引发行业震动）。Llama 的衍生生态已明显收缩，GLM、Kimi 等上升迅速但生态体量仍不及前两者。各家型号与名次变化很快、来源之间亦不一致，故只取“系列”层级。
                </p>
              </div>
            </div>
          )}

          {tab === "六面" && (
            <div className="space-y-5">
              {AIS.map((a, i) => (
                <section key={a.key} className="reveal sect" style={{ ["--sc" as string]: a.accent }}>
                  <div className="flex items-baseline gap-3">
                    <span className="sect-num" style={{ color: a.accent, opacity: 0.75 }}>
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <div>
                      <div className="ui-display text-[16px] text-white/92">{a.name}</div>
                      <div className="text-[11px] tracking-[0.12em] text-white/34">
                        {a.maker} · {DIR[i]}
                      </div>
                    </div>
                  </div>
                  <p className="mt-2 text-white/58">{a.background}</p>
                  <dl className="mt-2.5 space-y-1.5 text-[12.5px]">
                    {[
                      ["入选理由", a.why],
                      ["气质", a.persona],
                      ["整面机制", a.faceMechanism],
                      ["完满态", a.peak],
                    ].map(([k, v]) => (
                      <div key={k} className="grid grid-cols-[62px_1fr] gap-2">
                        <dt className="text-white/30">{k}</dt>
                        <dd className="text-white/56">{v}</dd>
                      </div>
                    ))}
                  </dl>
                </section>
              ))}
            </div>
          )}

          {tab === "五十四格" && (
            <div className="space-y-6">
              <p className="reveal text-white/48">
                每格只有一个能力标签（{TAGS.join(" / ")}），它决定该格与邻居的组合反应。第 5 格是各面内核，永远留在本面中心。
              </p>
              {AIS.map((a, ai) => (
                <section key={a.key} className="reveal" style={{ ["--sc" as string]: a.accent }}>
                  <div className="mb-2 flex items-center gap-2 border-b border-white/8 pb-1.5">
                    <span className="h-2 w-2 rounded-[2px]" style={{ background: a.accent }} />
                    <span className="ui-display text-[14px] text-white/88">{a.name}</span>
                    <span className="ml-auto text-[10.5px] tracking-[0.16em] text-white/28">{DIR[ai]}</span>
                  </div>
                  <div>
                    {ABILITIES.filter((x) => x.ai === ai).map((x) => (
                      <div key={x.id} className="row" style={{ ["--sc" as string]: a.accent }}>
                        <span className="row-idx">{String(x.idx + 1).padStart(2, "0")}</span>
                        <TagIcon tag={x.tag} />
                        <span>
                          <span className="text-white/88">{x.name}</span>
                          <span className="mt-0.5 block text-[12px] text-white/50">{x.effect}</span>
                          <span className="mt-0.5 block text-[11.5px] text-white/32">{x.visual}</span>
                        </span>
                        <span className="shrink-0 text-[10.5px] tracking-[0.1em] text-white/28">{TAGS[x.tag]}</span>
                      </div>
                    ))}
                  </div>
                </section>
              ))}
            </div>
          )}

          {tab === "组合" && (
            <div className="space-y-5">
              <p className="reveal text-white/52">
                同一面上上下左右相邻的两格，依其来源与能力标签产生反应：在两格交界处画出细线，改变格子自身的节奏或色调，并在对应世界的地面上点亮一条“地脉”。
              </p>
              {[1, 2, 3, 4, 5].map((k) => (
                <div key={k} className="reveal sect" style={{ ["--sc" as string]: "rgba(255,255,255,0.24)" }}>
                  <div className="flex items-baseline gap-2.5">
                    <span className="sect-num text-[19px]">{String(k).padStart(2, "0")}</span>
                    <span className="ui-display text-[14.5px] text-white/88">{LINK_NAMES[k]}</span>
                  </div>
                  <p className="mt-1 text-white/54">{LINK_DESC[k]}</p>
                </div>
              ))}
              <div className="reveal">
                <div className="mb-2 text-[11px] tracking-[0.18em] text-white/34">互补能力配对表</div>
                <div className="grid grid-cols-2 gap-1.5">
                  {PAIR_LIST.map((p, i) => (
                    <div key={i} className="rounded-[3px] bg-white/[0.035] px-2.5 py-2 transition hover:bg-white/[0.07]">
                      <div className="flex items-baseline justify-between gap-1">
                        <span className="text-[11.5px] text-white/44">
                          {p.a} × {p.b}
                        </span>
                        <span className="text-[12.5px] text-white/82">{p.name}</span>
                      </div>
                      <div className="mt-0.5 text-[10.5px] tracking-[0.1em] text-white/28">{LINK_NAMES[p.type]}</div>
                    </div>
                  ))}
                </div>
                <p className="mt-2.5 text-[12px] text-white/38">
                  “推理 × 声音”“声音 × 代码”刻意不产生反应——并非所有能力叠加都会更强。“规模”类格子与任何非规模格子相邻即为“增益”；两个规模格相邻为“算力同频”。
                </p>
              </div>
              <p className="reveal sect text-white/50" style={{ ["--sc" as string]: "rgba(255,255,255,0.2)" }}>
                整面层面：外来格子的底色会略微染上宿主面的色调；在 Claude 面上外来格子放慢，在 Grok 面上加快。九格同源时进入完满态——个体符号退为底纹，整面浮现该 AI 的巨大徽记，并有一圈涟漪自核心扩散一次。
              </p>
            </div>
          )}

          {tab === "世界" && (
            <div className="space-y-5">
              <p className="reveal text-white/52">
                每面沿法线方向悬浮一座方形浮岛，岛面是与魔方面一一对应的 3×3 地块：某格来自哪个 AI，对应地块便长出哪个 AI 的地貌（中央地块是该世界的地标，永不改变）。天空颜色与天气构成按九格来源比例混合；相邻格产生反应时，两地块之间亮起地脉。当你正对某面观看时，它的世界会礼貌地变半透明，让格子保持可读。
              </p>
              {AIS.map((a, i) => (
                <div key={a.key} className="reveal sect" style={{ ["--sc" as string]: a.accent }}>
                  <div className="flex items-baseline gap-2.5">
                    <span className="sect-num text-[19px]" style={{ color: a.accent, opacity: 0.7 }}>
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <span className="ui-display text-[14.5px] text-white/88">{a.name} 世界</span>
                  </div>
                  <p className="mt-1 text-white/54">{a.world}</p>
                  <p className="text-[12px] text-white/40">天气　{a.weather}</p>
                  <p className="text-[12px] text-white/40">居民　{a.creature}</p>
                </div>
              ))}
              <div className="reveal sect" style={{ ["--sc" as string]: "rgba(190,205,255,0.5)" }}>
                <div className="ui-display text-[14.5px] text-white/88">{PASSAGE_NAME}</div>
                <p className="mt-1 text-white/54">{PASSAGE_DESC}</p>
              </div>
              <div className="reveal sect" style={{ ["--sc" as string]: "rgba(190,205,255,0.5)" }}>
                <div className="ui-display text-[14.5px] text-white/88">混血</div>
                <p className="mt-1 text-white/54">{HYBRID_DESC}</p>
              </div>
              <p className="reveal text-[12px] text-white/36">世界与居民独立于魔方存在：扭动魔方时它们保持原位，只会因格子构成的变化而缓慢演变。</p>
            </div>
          )}

          {tab === "彩蛋" && (
            <div className="space-y-2">
              <p className="reveal mb-3 text-white/44">以下只是暗示。缩放靠近各世界的角落、岛底与语脉，慢慢找。</p>
              {EGG_HINTS.map((e, i) => (
                <details key={i} className="egg reveal rounded-[3px] bg-white/[0.03] px-3 py-2 transition hover:bg-white/[0.06]">
                  <summary className="flex cursor-pointer list-none items-baseline gap-2.5 text-white/72">
                    <span className="ui-display text-[13px] text-white/26">{String(i + 1).padStart(2, "0")}</span>
                    {e.title}
                  </summary>
                  <div className="mt-1.5 pl-[26px] text-[12.5px] text-white/50">{e.hint}</div>
                </details>
              ))}
            </div>
          )}
        </div>
      </aside>
    </div>
  );
}
