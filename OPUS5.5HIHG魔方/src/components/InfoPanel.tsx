import { useState } from "react";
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

const TABS = ["操作", "六面", "54 格", "组合", "世界", "彩蛋"] as const;
type Tab = (typeof TABS)[number];

const dirName = (n: number[]) => {
  const [x, y, z] = n;
  if (x === 1) return "+X 右";
  if (x === -1) return "−X 左";
  if (y === 1) return "+Y 上";
  if (y === -1) return "−Y 下";
  if (z === 1) return "+Z 前";
  return "−Z 后";
};

export default function InfoPanel({ onClose }: { onClose: () => void }) {
  const [tab, setTab] = useState<Tab>("操作");
  return (
    <div className="fixed inset-0 z-40" onPointerDown={onClose}>
      <aside
        className="absolute right-0 top-0 h-full w-[min(460px,94vw)] overflow-hidden border-l border-white/10 bg-[#0b0d14]/80 text-[13px] leading-relaxed text-white/80 shadow-2xl backdrop-blur-xl panel-in"
        onPointerDown={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-5 pb-2 pt-5">
          <div>
            <div className="text-[15px] font-medium tracking-wide text-white/90">六面 · 五十四格 · 六个世界</div>
            <div className="mt-0.5 text-[11px] text-white/40">AI 魔方世界说明</div>
          </div>
          <button aria-label="关闭" onClick={onClose} className="rounded-full p-2 text-white/40 transition hover:bg-white/10 hover:text-white/80">
            <svg width="14" height="14" viewBox="0 0 14 14"><path d="M2 2l10 10M12 2L2 12" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" /></svg>
          </button>
        </div>
        <nav className="flex gap-1 overflow-x-auto px-4 pb-3">
          {TABS.map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`shrink-0 rounded-full px-3 py-1 text-[12px] transition ${tab === t ? "bg-white/15 text-white" : "text-white/45 hover:text-white/75"}`}
            >
              {t}
            </button>
          ))}
        </nav>
        <div className="h-[calc(100%-104px)] overflow-y-auto px-5 pb-10 info-scroll">
          {tab === "操作" && (
            <div className="space-y-3">
              {CONTROLS_DESC.map((c, i) => (
                <p key={i} className="rounded-lg bg-white/[0.04] px-3 py-2">{c}</p>
              ))}
              <p className="text-white/50">
                魔方的六个面分别代表六个主流 AI 系列；每面九格是该 AI 的九种能力。扭动魔方会让不同 AI 的能力混排到同一面，相邻格子之间产生组合反应；每个面外侧悬浮着一个小世界，它的地貌、天气、天空与居民状态完全由该面当前的九格决定。九格归位同源时，该面与它的世界进入“完满态”。
              </p>
              <p className="text-white/40">
                选择依据（2026 年检索）：GPT、Claude、Gemini、Grok 在各大盲测榜单中长期位列前十；DeepSeek 与 Qwen 是影响力最大的两大开源权重家族（Qwen 占 Hugging Face 开源下载过半、衍生模型数遥遥领先；DeepSeek R1 引发行业震动）。Llama 的衍生生态已明显收缩，GLM、Kimi 等虽然上升迅速，但整体生态体量仍不及上述两家。各家具体型号与榜单名次变化很快、来源之间也不一致，因此这里只按“系列”选取。
              </p>
            </div>
          )}
          {tab === "六面" && (
            <div className="space-y-4">
              {AIS.map((a) => (
                <section key={a.key} className="rounded-xl border border-white/[0.06] bg-white/[0.03] p-3">
                  <div className="flex items-center gap-2">
                    <span className="h-3 w-3 rounded-full" style={{ background: a.accent, boxShadow: `0 0 0 2px ${a.ground}33` }} />
                    <span className="text-[14px] font-medium text-white/90">{a.name}</span>
                    <span className="text-white/35">· {a.maker}</span>
                    <span className="ml-auto text-[11px] text-white/35">{dirName(a.normal)}</span>
                  </div>
                  <p className="mt-2 text-white/60">{a.background}</p>
                  <p className="mt-2"><span className="text-white/40">入选理由　</span>{a.why}</p>
                  <p className="mt-1"><span className="text-white/40">气质　</span>{a.persona}</p>
                  <p className="mt-1"><span className="text-white/40">整面机制　</span>{a.faceMechanism}</p>
                  <p className="mt-1"><span className="text-white/40">完满态　</span>{a.peak}</p>
                </section>
              ))}
            </div>
          )}
          {tab === "54 格" && (
            <div className="space-y-5">
              <p className="text-white/45">每格只有一个“能力标签”（{TAGS.join(" / ")}），它决定了该格与邻居的组合反应。中心格是各面的“内核”，永远固定在本面。</p>
              {AIS.map((a, ai) => (
                <section key={a.key}>
                  <div className="mb-2 flex items-center gap-2 text-white/85">
                    <span className="h-2.5 w-2.5 rounded-full" style={{ background: a.accent }} />
                    {a.name}
                  </div>
                  <ol className="space-y-1.5">
                    {ABILITIES.filter((x) => x.ai === ai).map((x) => (
                      <li key={x.id} className="rounded-lg bg-white/[0.035] px-3 py-2">
                        <div className="flex items-baseline gap-2">
                          <span className="w-5 text-[11px] text-white/30">{x.idx + 1}</span>
                          <span className="text-white/85">{x.name}</span>
                          <span className="ml-auto rounded-full bg-white/[0.06] px-2 text-[11px] text-white/45">{TAGS[x.tag]}</span>
                        </div>
                        <div className="pl-7 text-white/55">{x.effect}</div>
                        <div className="pl-7 text-[12px] text-white/38">{x.visual}</div>
                      </li>
                    ))}
                  </ol>
                </section>
              ))}
            </div>
          )}
          {tab === "组合" && (
            <div className="space-y-4">
              <p className="text-white/55">同一面上上下左右相邻的两格会根据二者的来源与能力标签产生反应。反应会在两格交界处以细线形式呈现，同时改变格子自身的节奏或色调，并在对应世界的地面上点亮一条“地脉”。</p>
              {[1, 2, 3, 4, 5].map((k) => (
                <div key={k} className="rounded-lg bg-white/[0.04] px-3 py-2">
                  <div className="text-white/85">{LINK_NAMES[k]}</div>
                  <div className="text-white/55">{LINK_DESC[k]}</div>
                </div>
              ))}
              <div>
                <div className="mb-2 text-white/70">互补能力配对表</div>
                <div className="grid grid-cols-2 gap-1.5">
                  {PAIR_LIST.map((p, i) => (
                    <div key={i} className="rounded-md bg-white/[0.03] px-2 py-1.5 text-[12px]">
                      <span className="text-white/50">{p.a} × {p.b}</span>
                      <span className="float-right text-white/80">{p.name}</span>
                      <div className="text-[11px] text-white/35">{LINK_NAMES[p.type]}</div>
                    </div>
                  ))}
                </div>
                <p className="mt-2 text-[12px] text-white/40">“推理 × 声音”“声音 × 代码”刻意不产生反应——不是所有能力放在一起都会更强。“规模”类格子与任何非规模格子相邻都会形成“增益”；两个规模格相邻为“算力同频”。</p>
              </div>
              <p className="text-white/50">整面层面：外来格子的底色会略微染上宿主面的色调；在 Claude 面上外来格子节奏放慢，在 Grok 面上则加快。九格同源时进入完满态：个体符号退为底纹，整面浮现该 AI 的巨大徽记。</p>
            </div>
          )}
          {tab === "世界" && (
            <div className="space-y-4">
              <p className="text-white/55">每个面沿法线方向悬浮着一座方形浮岛，岛面是与魔方面一一对应的 3×3 地块：某一格来自哪个 AI，对应地块就长出哪个 AI 的地貌（中央地块是该世界的地标，永不改变）。天空的颜色、天气粒子的构成都按九格的来源比例混合；相邻格子发生组合反应时，两地块之间的地面上会亮起一条地脉。当你正对某一面观看时，它的世界会礼貌地变得半透明，让你看清格子。</p>
              {AIS.map((a) => (
                <div key={a.key} className="rounded-lg bg-white/[0.04] px-3 py-2">
                  <div className="text-white/85">{a.name} 世界</div>
                  <div className="text-white/55">{a.world}</div>
                  <div className="text-white/45">天气：{a.weather}</div>
                  <div className="text-white/45">居民：{a.creature}</div>
                </div>
              ))}
              <div className="rounded-lg bg-white/[0.04] px-3 py-2">
                <div className="text-white/85">{PASSAGE_NAME}</div>
                <div className="text-white/55">{PASSAGE_DESC}</div>
              </div>
              <div className="rounded-lg bg-white/[0.04] px-3 py-2">
                <div className="text-white/85">混血</div>
                <div className="text-white/55">{HYBRID_DESC}</div>
              </div>
              <p className="text-white/40">世界与居民独立于魔方存在：扭动魔方时，它们保持原位，只会因格子构成的变化而缓慢演变。</p>
            </div>
          )}
          {tab === "彩蛋" && (
            <div className="space-y-2">
              <p className="text-white/45">以下只是暗示。缩放靠近各个世界的角落、岛底和语脉，慢慢找。</p>
              {EGG_HINTS.map((e, i) => (
                <details key={i} className="group rounded-lg bg-white/[0.04] px-3 py-2">
                  <summary className="cursor-pointer list-none text-white/80 marker:hidden">
                    <span className="mr-2 text-white/30">{String(i + 1).padStart(2, "0")}</span>
                    {e.title}
                  </summary>
                  <div className="mt-1 text-white/55">{e.hint}</div>
                </details>
              ))}
            </div>
          )}
        </div>
      </aside>
    </div>
  );
}
