import { useEffect, useState } from "react";
import {
  LITERARY_SCORES,
  NAV_SECTIONS,
  QINGWEI_MAPPINGS,
  REFERENCES,
  YUYU_MAPPINGS,
  ZIZAI_MAPPINGS,
  type ReadingMode,
} from "./data/cosmologyData";
import { Formula, PartitionRel, PiClass } from "./components/MathExpr";
import {
  CinnabarSeal,
  CloudDivider,
  ExpandIcon,
  PearlIcon,
  SteleNotchGlyph,
  SwordIcon,
} from "./components/Icons";
import { ImageLightbox, NavigationChrome } from "./components/NavigationChrome";
import { CantorLadderSection } from "./components/CantorLadderSection";
import { SteleReflectionLab } from "./components/labs/SteleReflectionLab";
import { YuyutianLab } from "./components/labs/YuyutianLab";
import { KalpaScrollLab } from "./components/labs/KalpaScrollLab";
import { StelePoemBand } from "./components/StelePoemBand";
import { RealmMappingList } from "./components/RealmMappingList";
import { CritiqueSection } from "./components/CritiqueSection";
import { TierComparisonSection } from "./components/TierComparisonSection";
import { SourceReaderSection } from "./components/SourceReaderSection";

export function App() {
  const [activeId, setActiveId] = useState<string>("sec-hero");
  const [progress, setProgress] = useState<number>(0);
  const [drawerOpen, setDrawerOpen] = useState<boolean>(false);
  const [mode, setMode] = useState<ReadingMode>("balanced");
  const [calmMode, setCalmMode] = useState<boolean>(false);
  const [lightbox, setLightbox] = useState<{
    src: string;
    title: string;
    caption: string;
  } | null>(null);

  // 若通过带锚点 URL（含 iframe 嵌入）直接打开，确保准确滚动到目标章节
  useEffect(() => {
    const hash = window.location.hash.replace(/^#/, "");
    if (!hash) return;
    const align = () => {
      const target = document.getElementById(hash);
      if (target) {
        window.scrollTo({ top: target.offsetTop - 52, behavior: "instant" as ScrollBehavior });
      }
    };
    requestAnimationFrame(align);
    window.addEventListener("load", align, { once: true });
    return () => window.removeEventListener("load", align);
  }, []);

  // 实时追踪滚动进度与当前所在卷节（仅驱动导航高亮，绝不隐藏任何正文！）
  useEffect(() => {
    const updateScroll = () => {
      const scrollTop = window.scrollY || document.documentElement.scrollTop || 0;
      const docHeight =
        document.documentElement.scrollHeight - window.innerHeight;
      const pct = docHeight > 0 ? Math.max(0, Math.min(1, scrollTop / docHeight)) : 0;
      setProgress(pct);

      const offset = 130;
      let current = NAV_SECTIONS[0].id;
      for (const sec of NAV_SECTIONS) {
        const el = document.getElementById(sec.id);
        if (!el) continue;
        const top = el.getBoundingClientRect().top;
        if (top <= offset) {
          current = sec.id;
        }
      }
      // 滚到最底时高亮末节
      if (docHeight > 0 && scrollTop >= docHeight - 24) {
        current = NAV_SECTIONS[NAV_SECTIONS.length - 1].id;
      }
      setActiveId(current);
    };

    updateScroll();
    window.addEventListener("scroll", updateScroll, { passive: true });
    window.addEventListener("resize", updateScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", updateScroll);
      window.removeEventListener("resize", updateScroll);
    };
  }, []);

  const jumpTo = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: calmMode ? "auto" : "smooth", block: "start" });
      window.history.replaceState(null, "", `#${id}`);
    }
  };

  return (
    <div className={calmMode ? "calm-mode" : ""}>
      <NavigationChrome
        activeId={activeId}
        progress={progress}
        drawerOpen={drawerOpen}
        setDrawerOpen={setDrawerOpen}
        mode={mode}
        setMode={setMode}
        calmMode={calmMode}
        setCalmMode={setCalmMode}
      />

      <main className="pt-[52px]">
        {/* ============================================================
            卷首 · 题签主视觉（全幅宋画长卷，绝不藏字）
           ============================================================ */}
        <section
          id="sec-hero"
          className="relative min-h-[600px] lg:min-h-[680px] flex flex-col justify-between overflow-hidden border-b border-[var(--rule-strong)]"
        >
          {/* 主视觉背景宋画（相对路径 ./images/） */}
          <img
            src="./images/hero-sanqing.jpg"
            alt="三重浮空仙境云海与悬空金珠宋画山水"
            className="absolute inset-0 w-full h-full object-cover object-center lg:object-right select-none"
          />
          {/* 温润宣纸淡渐层：保证左侧标题极高对比度，同时完整露出右侧三层浮岛与悬空黍米珠 */}
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              background:
                "linear-gradient(96deg, rgba(243,239,228,0.96) 0%, rgba(243,239,228,0.88) 42%, rgba(243,239,228,0.34) 74%, rgba(243,239,228,0.16) 100%)",
            }}
          />
          <div
            className="absolute inset-x-0 bottom-0 h-44 pointer-events-none"
            style={{
              background:
                "linear-gradient(180deg, rgba(243,239,228,0) 0%, rgba(243,239,228,0.96) 92%)",
            }}
          />

          <div className="relative z-10 max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-10 pt-10 sm:pt-16 pb-8">
            <div className="flex items-start gap-4 max-w-2xl">
              {/* 竖排卷首题签印 */}
              <div className="hidden sm:flex flex-col items-center gap-2 pt-2 shrink-0">
                <CinnabarSeal chars="鉴评" />
                <span className="w-px h-14 bg-[var(--rule-strong)]" aria-hidden="true" />
                <span className="writing-vertical font-ui text-xs text-[var(--ink-muted)] tracking-[0.28em]">
                  道藏数理考
                </span>
              </div>

              <div>
                <div className="flex flex-wrap items-center gap-2 mb-3">
                  <CinnabarSeal chars="三清考" className="sm:hidden" />
                  <span className="font-ui text-xs tracking-[0.2em] font-semibold text-[var(--zizai)] bg-[#faf7f0]/85 border border-[var(--zizai-border)] px-2.5 py-0.5">
                    大基数设定考据 · 量级标定 · 全文朱批
                  </span>
                </div>

                <h1 className="text-3xl sm:text-5xl lg:text-[54px] font-bold leading-[1.18] tracking-tight text-[var(--ink)]">
                  三清境
                  <span className="text-[var(--cinnabar)] mx-1.5">·</span>
                  大基数鉴评录
                </h1>

                <p className="mt-4 text-base sm:text-lg text-[var(--ink-secondary)] leading-relaxed max-w-xl">
                  一纸不着术语的道藏白话，三座严丝合缝的集合论高碑。逐句还原本卷
                  <strong className="text-[var(--ink)]">「自在天 · 禹余天 · 清微天」</strong>
                  的精确大基数原型、定理等价关系、六处可挑之刺与跨体系级别。
                </p>

                <div className="mt-6 flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => jumpTo("sec-verdict")}
                    className="px-5 py-2.5 bg-[var(--ink)] text-[#faf7f0] font-ui text-sm font-semibold border border-[var(--ink)] hover:bg-[#2f2c27] transition-colors cursor-pointer"
                  >
                    先看总判与定级 ↓
                  </button>
                  <button
                    type="button"
                    onClick={() => jumpTo("sec-ladder")}
                    className="px-4 py-2.5 bg-[#faf7f0]/92 text-[var(--ink)] font-ui text-sm font-semibold border border-[var(--rule-strong)] hover:border-[var(--ink)] transition-colors cursor-pointer"
                  >
                    全景大基数天阶
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setLightbox({
                        src: "./images/hero-sanqing.jpg",
                        title: "卷首主图 · 三清云崖浮境",
                        caption: "自下而上：太清天青洞天、上清碧游朱丝、玉清缃金黍米珠。",
                      })
                    }
                    className="inline-flex items-center gap-1.5 px-3 py-2.5 bg-[#faf7f0]/82 text-[var(--ink-secondary)] font-ui text-xs border border-[var(--rule)] hover:border-[var(--ink)] transition-colors cursor-pointer"
                  >
                    <ExpandIcon size={14} /> 赏全画
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* 卷首底栏：三清核心锚点直给卡（碑角记号母题！） */}
          <div className="relative z-10 max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-10 pb-8 sm:pb-10">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
              {/* 太清 · 自在天 */}
              <button
                type="button"
                onClick={() => jumpTo("sec-zizaitian")}
                className="stele-notch-card p-4 text-left hover:border-[var(--zizai)] transition-all cursor-pointer group"
                style={{ ["--notch-color" as string]: "#27586c" }}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-ui text-xs font-semibold text-[var(--zizai)]">
                    太清道德天尊 · 自在天
                  </span>
                  <SteleNotchGlyph ratio={0.62} color="#27586c" className="w-6 h-6 shrink-0" />
                </div>
                <div className="font-editorial text-lg font-bold mt-1.5 group-hover:text-[var(--zizai)] transition-colors">
                  弱紧致基数
                </div>
                <div className="font-math text-xs text-[var(--ink-secondary)] mt-0.5">
                  <PiClass sup="1" sub="1" />-不可描述（书生刻碑反射）
                </div>
                <div className="font-ui text-xs text-[var(--ink-muted)] mt-2 pt-2 border-t border-[var(--rule)]">
                  洞天 = 强不可达 · 群洞天 = 马洛驻集
                </div>
              </button>

              {/* 上清 · 禹余天 */}
              <button
                type="button"
                onClick={() => jumpTo("sec-yuyutian")}
                className="stele-notch-card p-4 text-left hover:border-[var(--yuyu)] transition-all cursor-pointer group"
                style={{ ["--notch-color" as string]: "#1b6052" }}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-ui text-xs font-semibold text-[var(--yuyu)]">
                    上清灵宝天尊 · 禹余天
                  </span>
                  <SwordIcon size={20} className="text-[var(--yuyu)] shrink-0" />
                </div>
                <div className="font-editorial text-lg font-bold mt-1.5 group-hover:text-[var(--yuyu)] transition-colors">
                  弱紧致基数（等高 · 非微妙）
                </div>
                <div className="font-math text-xs text-[var(--ink-secondary)] mt-0.5">
                  <PartitionRel />（万仙阵二染色）
                </div>
                <div className="font-ui text-xs text-[var(--ink-muted)] mt-2 pt-2 border-t border-[var(--rule)]">
                  截 = 康托尔对角线 · 诛仙阵 = 反相干序列
                </div>
              </button>

              {/* 玉清 · 清微天 */}
              <button
                type="button"
                onClick={() => jumpTo("sec-qingweitian")}
                className="stele-notch-card p-4 text-left hover:border-[var(--qingwei)] transition-all cursor-pointer group"
                style={{ ["--notch-color" as string]: "#7f5714" }}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-ui text-xs font-semibold text-[var(--qingwei)]">
                    玉清元始天尊 · 清微天 ★ 最高
                  </span>
                  <PearlIcon size={20} className="text-[var(--qingwei)] shrink-0" />
                </div>
                <div className="font-editorial text-lg font-bold mt-1.5 group-hover:text-[var(--qingwei)] transition-colors">
                  不可言说基数
                </div>
                <div className="font-ui text-xs text-[var(--ink-secondary)] mt-0.5">
                  Ineffable · <PiClass sup="1" sub="2" />-不可描述
                </div>
                <div className="font-ui text-xs text-[var(--ink-muted)] mt-2 pt-2 border-t border-[var(--rule)]">
                  应劫驻集 · 破诛仙阵 · 仍兼容{" "}
                  <Formula code="V = L" className="whitespace-nowrap" />
                </div>
              </button>
            </div>
          </div>
        </section>

        {/* ============================================================
            卷一 · 一句话总判与核心结论（宋刻乌丝栏双栏社论版式）
           ============================================================ */}
        <section id="sec-verdict" className="py-16 sm:py-24 px-4 sm:px-6 lg:px-10">
          <div className="max-w-6xl mx-auto">
            <div className="chapter-rule mb-3">
              <span className="font-ui text-xs tracking-[0.22em] font-semibold text-[var(--cinnabar)]">
                卷一 · 总判与定性
              </span>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
              {/* 左 7 栏：社论式核心回答 */}
              <div className="lg:col-span-7 space-y-6">
                <h2 className="text-2xl sm:text-[34px] font-bold leading-snug">
                  一句话评价：中文「数学玄幻 / 大基数」设定里
                  <span className="text-[var(--cinnabar)]">
                    极为罕见的上乘
                    <span className="inline-block">「实心盒」。</span>
                  </span>
                </h2>

                <p className="text-[15px] sm:text-base text-[var(--ink-secondary)] leading-[1.88]">
                  绝大多数标榜高量级的设定喜欢堆砌「超越一切数学」「伯克利基数」「终极复宇宙」等空壳名词；而这份三清设定恰恰相反——
                  <strong className="text-[var(--ink)]">全文没有出现一个集合论术语</strong>，却把{" "}
                  <strong className="text-[var(--ink)]">
                    康托尔对角线法、强不可达基数、马洛驻集、弱紧致基数的双等价刻画（Hanf–Scott 与 Erdős–Tarski）、微妙基数、不可言说基数（Jensen–Kunen）
                  </strong>{" "}
                  逐句织进了石碑、剑阵、点名龟与云篆劫书之中。
                </p>

                {/* 四个硬结论 */}
                <div className="space-y-3 pt-2">
                  {[
                    {
                      n: "01",
                      title: "精确量级：两座「弱紧致」，一座「不可言说」",
                      body: "自在天与禹余天是同一等级（非微妙的弱紧致基数，最典型即最小弱紧致基数）的两种等价刻画；清微天严格高出一大截，精准锚定不可言说基数（中间横跨完全不可描述、可展开、微妙、殆不可言说四重天梯）。",
                    },
                    {
                      n: "02",
                      title: "绝对高度：中小大基数中上段（全部兼容 V = L）",
                      body: "",
                    },
                    {
                      n: "03",
                      title: "战力换算必须拆开「道场」与「人物」",
                      body: "按 ZFC 直标最清晰；若换算 VSBW，2024 前旧规属深入 Tier 0，但 2024 新规因废除纯基数直推质性超越，道场落于 High 1-B+。同时三位天尊几乎无破坏力表现（Feats），不可把道场高度直接等同于一拳打爆。",
                    },
                    {
                      n: "04",
                      title: "极少数可挑之刺（瑕不掩瑜）",
                      body: "",
                    },
                  ].map((pt) => (
                    <div
                      key={pt.n}
                      className="flex gap-3.5 p-4 bg-[var(--paper-soft)] border border-[var(--rule)]"
                    >
                      <span className="font-math text-sm font-bold text-[var(--cinnabar)] pt-0.5 shrink-0">
                        {pt.n}
                      </span>
                      <div>
                        <h3 className="text-[15px] font-bold text-[var(--ink)]">{pt.title}</h3>
                        <p className="font-ui text-xs sm:text-[13px] text-[var(--ink-secondary)] mt-1 leading-relaxed">
                          {pt.n === "02" ? (
                            <>
                              它已彻底甩开有限维、阿列夫数、贝斯数、强不可达与马洛基数；但在完整 Cantor&apos;s Attic 谱系里仍属克制——三座道场全部向下绝对到哥德尔可构造宇宙{" "}
                              <Formula code="L" />，尚在零井号 <Formula code="0^{♯}" />、拉姆齐、可测、伍丁、超紧致与秩入秩{" "}
                              <Formula code="I_{0}" /> 之下。
                            </>
                          ) : pt.n === "04" ? (
                            <>
                              自在天「最小洞天先立着同一块碑」「越小字越清楚」「刻什么都一样」属于为文学张力做的简化（严格反射仅对{" "}
                              <Formula code="Π^{1}_{1}" /> 句在驻多个洞天成立，不保证落在最小洞天{" "}
                              <Formula code="θ_{0}" />）；文风上自在天偏科幻轻喜剧，与后两篇古雅道藏笔法略有落差。
                            </>
                          ) : (
                            pt.body
                          )}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* 右 5 栏：主观四维评分尺 + 一眼看懂的关系链 */}
              <div className="lg:col-span-5 space-y-5">
                <div className="song-frame p-5 sm:p-6">
                  <div className="flex items-center justify-between gap-2 pb-3 border-b border-[var(--rule)]">
                    <span className="font-ui text-xs tracking-[0.18em] font-semibold text-[var(--ink-secondary)]">
                      综合鉴评维度（主观参考）
                    </span>
                    <span className="font-math text-sm font-bold text-[var(--cinnabar)]">
                      9.0 / 10
                    </span>
                  </div>

                  <div className="mt-4 space-y-4">
                    {LITERARY_SCORES.map((sc) => (
                      <div key={sc.label}>
                        <div className="flex items-baseline justify-between gap-2 font-ui text-xs sm:text-[13px]">
                          <span className="font-semibold text-[var(--ink)]">{sc.label}</span>
                          <span className="font-math font-bold" style={{ color: sc.color }}>
                            {sc.score.toFixed(1)}
                          </span>
                        </div>
                        <div className="mt-1.5 h-2 bg-[var(--paper-warm)] border border-[var(--rule)] overflow-hidden">
                          <div
                            className="h-full"
                            style={{
                              width: `${(sc.score / 10) * 100}%`,
                              backgroundColor: sc.color,
                            }}
                          />
                        </div>
                        <p className="font-ui text-xs text-[var(--ink-muted)] mt-1 leading-snug">
                          {sc.note}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* 一眼看懂的三清数学不等式链 */}
                <div className="song-frame-warm p-5">
                  <div className="font-ui text-xs tracking-[0.16em] font-semibold text-[var(--ink-secondary)] mb-3">
                    三清量级核心关系链
                  </div>
                  <div className="space-y-2 font-ui text-xs">
                    <div className="flex items-center justify-between p-2.5 bg-[var(--paper-soft)] border border-[var(--rule)]">
                      <span className="text-[var(--ink-muted)]">洞天（岛）</span>
                      <span className="font-math font-bold text-[var(--zizai)]">
                        强不可达 <Formula code="θ_{0}" />
                      </span>
                    </div>
                    <div className="text-center font-math text-xs text-[var(--ink-muted)]">
                      ≪ 驻集马洛（群洞天）≪
                    </div>
                    <div className="p-2.5 bg-[#e5efed] border border-[var(--yuyu-border)]">
                      <div className="flex items-center justify-between font-bold">
                        <span className="text-[var(--zizai)]">自在天</span>
                        <span className="font-math text-[var(--ink)]">≡（同阶）</span>
                        <span className="text-[var(--yuyu)]">禹余天</span>
                      </div>
                      <div className="flex items-center justify-between font-math text-xs text-[var(--ink-secondary)] mt-1">
                        <span>
                          <PiClass sup="1" sub="1" />-不可描述
                        </span>
                        <span>⇔</span>
                        <span>
                          <PartitionRel />
                        </span>
                      </div>
                    </div>
                    <div className="text-center font-math text-xs text-[var(--ink-muted)]">
                      ≪ 完全不可描述 ≪ 微妙（破诛仙）≪ 殆不可言说 ≪
                    </div>
                    <div className="flex items-center justify-between p-2.5 bg-[var(--qingwei-soft)] border border-[var(--qingwei-border)]">
                      <span className="font-bold text-[var(--qingwei)]">清微天 ★</span>
                      <span className="font-math font-bold text-[var(--qingwei)]">
                        不可言说（<PiClass sup="1" sub="2" />-不可描述）
                      </span>
                    </div>
                    <div className="text-center font-math text-xs text-[var(--cinnabar)] font-semibold">
                      ≪ 零井号 <Formula code="0^{♯}" />（<Formula code="V = L" /> 断崖）≪ 拉姆齐 ≪ 可测 ≪ <Formula code="I_{0}" />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ============================================================
            卷二 · 康托尔天阶（全景大基数交互图谱）
           ============================================================ */}
        <CantorLadderSection mode={mode} />

        {/* ============================================================
            卷三·上 · 太清 · 自在天（左画右考 + 刻碑反射实验）
           ============================================================ */}
        <section id="sec-zizaitian" className="py-16 sm:py-24 px-4 sm:px-6 lg:px-10">
          <div className="max-w-6xl mx-auto">
            <div className="chapter-rule mb-3">
              <span className="font-ui text-xs tracking-[0.22em] font-semibold text-[var(--zizai)]">
                卷三 · 上篇 · 太清道德天尊
              </span>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
              {/* 左：宋画立轴装裱 */}
              <figure className="lg:col-span-5">
                <div className="scroll-mount">
                  <button
                    type="button"
                    onClick={() =>
                      setLightbox({
                        src: "./images/realm-zizaitian.jpg",
                        title: "太清 · 自在天",
                        caption: "无字石碑（碑角带缺痕）、层叠洞天与骑青牛踏岛而上的白发老人。",
                      })
                    }
                    className="block w-full relative group cursor-pointer overflow-hidden"
                    aria-label="放大查看自在天立轴画作"
                  >
                    <img
                      src="./images/realm-zizaitian.jpg"
                      width={832}
                      height={1248}
                      alt="自在天立轴画作：无字古石碑碑角带缺痕，远处浮空云岛层叠，老者骑青牛踏岛而上"
                      className="w-full h-auto block object-cover transition-transform duration-500 group-hover:scale-[1.02]"
                    />
                    <span className="absolute bottom-2.5 right-2.5 inline-flex items-center gap-1 px-2.5 py-1 bg-[#1a1917]/80 text-[#faf7f0] font-ui text-xs">
                      <ExpandIcon size={13} /> 放大
                    </span>
                  </button>
                </div>
                <figcaption className="mt-2.5 font-ui text-xs text-[var(--ink-muted)] flex justify-between gap-2">
                  <span>立轴 · 碑角记号与青牛台阶</span>
                  <span className="font-math text-[var(--zizai)]">
                    <PiClass sup="1" sub="1" />-Indescribable
                  </span>
                </figcaption>
              </figure>

              {/* 右：深度考据正文 */}
              <div className="lg:col-span-7 space-y-5">
                <div className="flex flex-wrap items-center gap-2.5">
                  <h2 className="text-3xl sm:text-4xl font-bold text-[var(--ink)]">自在天</h2>
                  <span className="font-ui text-xs px-2.5 py-1 bg-[var(--zizai)] text-[#faf7f0] font-semibold">
                    弱紧致基数（<PiClass sup="1" sub="1" />-不可描述）
                  </span>
                </div>

                <p className="text-[15px] sm:text-base text-[var(--ink-secondary)] leading-[1.88]">
                  自在天是一篇教科书级别的<strong>「四步攀登」</strong>叙事：作者先用外来者把 ZFC 内部从底到顶走了一遍——
                  <strong>考察队</strong>（<Formula code="ℵ_{0}" /> 可数枚举与稠密坐标）→{" "}
                  <strong>金身罗汉</strong>（幂集「灯火明灭一切组合」<Formula code="2^{λ}" />）→{" "}
                  <strong>学生排队</strong>（取上确界极限）→{" "}
                  <strong>大胖球老师</strong>（交替叠并 + 迭代幂集长外壳{" "}
                  <Formula code="ℶ_{α}" />）——等读者意识到靠这些手段永远摸不到第一座岛时，再亮出三重大基数跃迁：
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="p-3.5 bg-[var(--zizai-soft)] border border-[var(--zizai-border)]">
                    <div className="font-ui text-xs text-[var(--zizai)] font-semibold">第一跃 · 洞天</div>
                    <div className="font-editorial font-bold text-base mt-1">强不可达基数</div>
                    <p className="font-ui text-xs text-[var(--ink-secondary)] mt-1 leading-relaxed">
                      大胖球「叠」和「长外壳」都够不到边，每座洞天自成天地（<Formula code="V_{θ} ⊨ ZFC" />）。
                    </p>
                  </div>
                  <div className="p-3.5 bg-[var(--zizai-soft)] border border-[var(--zizai-border)]">
                    <div className="font-ui text-xs text-[var(--zizai)] font-semibold">第二跃 · 群洞天</div>
                    <div className="font-editorial font-bold text-base mt-1">马洛驻集</div>
                    <p className="font-ui text-xs text-[var(--ink-secondary)] mt-1 leading-relaxed">
                      「一路不跳步（club），早晚踏上一座」——强不可达洞天在 <Formula code="κ" /> 中构成驻集。
                    </p>
                  </div>
                  <div className="p-3.5 bg-[var(--zizai)] text-[#faf7f0] border border-[var(--zizai)]">
                    <div className="font-ui text-xs text-[#cde2ea] font-semibold">第三跃 · 书生刻碑</div>
                    <div className="font-editorial font-bold text-base mt-1 text-[#faf7f0]">
                      <PiClass sup="1" sub="1" />-不可描述
                    </div>
                    <p className="font-ui text-xs text-[#e3eff4] mt-1 leading-relaxed">
                      碑角记号「短了一截」即参数截断 <Formula code="A ∩ V_{α}" />，直指 Hanf–Scott 弱紧致刻画！
                    </p>
                  </div>
                </div>

                {mode !== "plain" && (
                  <div className="p-4 bg-[var(--paper-soft)] border-l-[3px] border-[var(--zizai)] border-y border-r border-[var(--rule)]">
                    <div className="font-ui text-xs font-semibold text-[var(--zizai)] mb-1">
                      核心定理（Hanf &amp; Scott, 1961）
                    </div>
                    <Formula
                      block
                      code="∀φ ∈ Π^{1}_{1}, ∀A ⊆ V_{κ} :  ⟨V_{κ}, ∈, A⟩ ⊨ φ  ⇒  ∃α < κ (⟨V_{α}, ∈, A ∩ V_{α}⟩ ⊨ φ)"
                      className="bg-[var(--paper)] border border-[var(--rule)] text-[var(--ink)]"
                    />
                    {mode === "formal" && (
                      <p className="font-ui text-xs text-[var(--ink-secondary)] mt-2 leading-relaxed">
                        <strong>硬核补充：</strong>对不可数基数 <Formula code="κ" />，<Formula code="Π^{1}_{1}" />-不可描述自动蕴含强不可达与马洛性，且满足反射的 <Formula code="α < κ" /> 自身在 <Formula code="κ" /> 中构成驻集（甚至属于弱紧致滤子的正集）。此外，<Formula code="Σ^{1}_{2}" />-不可描述等价于 <Formula code="Π^{1}_{1}" />-不可描述。
                      </p>
                    )}
                  </div>
                )}

                <p className="text-sm text-[var(--ink-secondary)] leading-relaxed">
                  最令人拍案的细节，是书生立碑时顺手<strong>「在碑角划了一道记号」</strong>，到了洞天里看见<strong>「碑角也有那道记号，只是短了一截」</strong>。普通科普文讲反射原理往往漏掉二阶参数谓词{" "}
                  <Formula code="A ⊆ V_{κ}" />，而作者用半句白话把它完整保留了下来！
                </p>
              </div>
            </div>

            {/* 意象-定理对照清单 */}
            <div className="mt-10">
              <h3 className="font-ui text-xs tracking-[0.18em] font-semibold text-[var(--zizai)] mb-3">
                自在天 · 意象与集合论逐项对照
              </h3>
              <RealmMappingList
                rows={ZIZAI_MAPPINGS}
                accent="#27586c"
                softBg="#e6eff2"
                borderColor="#9cb9c5"
                mode={mode}
              />
            </div>

            {/* 交互实验 1 */}
            <SteleReflectionLab />
          </div>
        </section>

        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-10">
          <CloudDivider label="Hanf–Scott 等价之桥：同一种高，两面观之" accent="#789b94" />
        </div>

        {/* ============================================================
            卷三·中 · 上清 · 禹余天（右画左考 + 双模式组合实验）
           ============================================================ */}
        <section
          id="sec-yuyutian"
          className="py-16 sm:py-24 px-4 sm:px-6 lg:px-10 bg-[#eef1ec]/65 border-y border-[var(--rule)]"
        >
          <div className="max-w-6xl mx-auto">
            <div className="chapter-rule mb-3">
              <span className="font-ui text-xs tracking-[0.22em] font-semibold text-[var(--yuyu)]">
                卷三 · 中篇 · 上清灵宝天尊（通天）
              </span>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
              {/* 左：深度考据（与自在天左右反转，打破重复感） */}
              <div className="lg:col-span-7 space-y-5 order-2 lg:order-1">
                <div className="flex flex-wrap items-center gap-2.5">
                  <h2 className="text-3xl sm:text-4xl font-bold text-[var(--ink)]">禹余天</h2>
                  <span className="font-ui text-xs px-2.5 py-1 bg-[var(--yuyu)] text-[#faf7f0] font-semibold">
                    弱紧致基数（<PartitionRel /> · 非微妙）
                  </span>
                </div>

                <blockquote className="pl-4 border-l-2 border-[var(--yuyu)] font-editorial text-base text-[var(--ink)]">
                  「大衍之数五十，其用四十有九。」
                  <footer className="font-ui text-xs text-[var(--ink-muted)] mt-0.5">
                    ——《周易·系辞上》 · 原文题记
                  </footer>
                </blockquote>

                <p className="text-[15px] sm:text-base text-[var(--ink-secondary)] leading-[1.88]">
                  如果说自在天讲的是<strong>逻辑与语言（刻碑反射）</strong>，那么禹余天就把整套舞台切换到了<strong>组合与杀伐（染色、对角化、反相干阵法）</strong>。最惊艳的设计在于：作者把<strong>《封神》通天教主的三大招牌</strong>，一网打尽地对应成了三条独立且严谨的集合论命题：
                </p>

                <div className="space-y-3">
                  <div className="p-4 bg-[var(--paper-soft)] border border-[var(--yuyu-border)]">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-editorial font-bold text-base text-[var(--yuyu)]">
                        一、截教之「截」= 康托尔对角线法（1891）
                      </span>
                      <span className="font-math text-xs text-[var(--ink-muted)]">
                        <Formula code="|X| < 2^{|X|}" />
                      </span>
                    </div>
                    <p className="font-ui text-xs sm:text-[13px] text-[var(--ink-secondary)] mt-1.5 leading-relaxed">
                      漏道人的无漏甲是一张满射列表 <Formula code="f : X → P(X)" />。通天与第 1 片差在第 1 处、与第 2 片差在第 2 处，直接截出列表之外的「遁去的一」{" "}
                      <Formula code="D = {x ∈ X : x ∉ f(x)}" />。并且作者严谨补上一句<strong>「够不着的，截不了」</strong>，杜绝无脑秒杀的逻辑漏洞。
                    </p>
                  </div>

                  <div className="p-4 bg-[var(--paper-soft)] border border-[var(--yuyu-border)]">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-editorial font-bold text-base text-[var(--yuyu)]">
                        二、万仙阵 = 弱紧致划分性质（Erdős–Tarski 1961）
                      </span>
                      <span className="font-math text-xs text-[var(--ink-muted)]">
                        <PartitionRel />
                      </span>
                    </div>
                    <p className="font-ui text-xs sm:text-[13px] text-[var(--ink-secondary)] mt-1.5 leading-relaxed">
                      <Formula code="κ" /> 位弟子两两非亲即忌，必有一支大小仍为 <Formula code="κ" /> 的全亲或全忌阵。神来之笔是后半句：
                      <strong>「只是凑齐了也未必堵得住路：有时候从下往上走一趟，一个人也碰不上」</strong>——因为齐次集 <Formula code="H" /> 只是<strong>无界</strong>，未必是<strong>驻集</strong>！
                    </p>
                  </div>

                  <div className="p-4 bg-[var(--paper-soft)] border border-[var(--cinnabar-border)]">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-editorial font-bold text-base text-[var(--cinnabar)]">
                        三、诛仙阵 = 反相干序列（非微妙基数见证）
                      </span>
                      <span className="font-math text-xs text-[var(--ink-muted)]">
                        <Formula code="A_{β} ∩ α ≠ A_{α}" />
                      </span>
                    </div>
                    <p className="font-ui text-xs sm:text-[13px] text-[var(--ink-secondary)] mt-1.5 leading-relaxed">
                      在闭无界路径 <Formula code="C" /> 上每处刻一段往事 <Formula code="A_{α} ⊆ α" />，令任意前后两处都对不上。不死之物因此「接不回前一处的自己」而殒落。它能布满禹余天，恰好把禹余天锁死在<strong>非微妙的弱紧致基数</strong>（如最小弱紧致基数）上！
                    </p>
                  </div>
                </div>

                {/* 等价桥卡 */}
                <div className="p-4 bg-[var(--paper)] border border-[var(--rule-strong)]">
                  <div className="font-ui text-xs font-semibold text-[var(--ink)] mb-2">
                    为何「两处的高本是同一种高」？
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 items-center text-center font-ui text-xs">
                    <div className="p-2.5 bg-[var(--zizai-soft)] border border-[var(--zizai-border)] text-[var(--zizai)] font-semibold">
                      自在天 · 书生刻碑
                      <div className="font-math mt-0.5">
                        <PiClass sup="1" sub="1" />-不可描述
                      </div>
                    </div>
                    <div className="py-1 font-math font-bold text-sm text-[var(--ink)]">
                      ⇔ ZFC 严格等价 ⇔
                      <div className="font-ui text-xs font-normal text-[var(--ink-muted)]">
                        （对不可数基数 <Formula code="κ" />）
                      </div>
                    </div>
                    <div className="p-2.5 bg-[var(--yuyu-soft)] border border-[var(--yuyu-border)] text-[var(--yuyu)] font-semibold">
                      禹余天 · 万仙阵
                      <div className="font-math mt-0.5">
                        <PartitionRel />
                      </div>
                    </div>
                  </div>
                  {mode === "formal" && (
                    <p className="font-ui text-xs text-[var(--ink-secondary)] mt-2.5 pt-2 border-t border-[var(--rule)] leading-relaxed">
                      <strong>硬核补充：</strong>两者同时还等价于：① 强不可达 + 树性质（无 <Formula code="κ" />-Aronszajn 树）；② 无穷逻辑 <Formula code="L_{κ,κ}" /> 满足弱紧致性定理；③ 对任意 <Formula code="λ < κ" /> 及有限 <Formula code="n ≥ 2" /> 均有 <Formula code="κ → (κ)^{n}_{λ}" />；④ 每个大小为 <Formula code="κ" /> 的 <Formula code="P(κ)" /> 子族可被某个非平凡 <Formula code="κ" />-完备滤子判定。
                    </p>
                  )}
                </div>
              </div>

              {/* 右：宋画立轴（正好四座中式石牌坊悬四剑 + 碧游宫！） */}
              <figure className="lg:col-span-5 order-1 lg:order-2">
                <div className="scroll-mount">
                  <button
                    type="button"
                    onClick={() =>
                      setLightbox({
                        src: "./images/realm-yuyutian.jpg",
                        title: "上清 · 禹余天（四门悬剑与碧游宫）",
                        caption: "诛仙、戮仙、陷仙、绝仙四座石门沿云径排开，门下各悬古剑；右侧碧游宫门扉敞开；天际朱青二色丝网交织。",
                      })
                    }
                    className="block w-full relative group cursor-pointer overflow-hidden"
                    aria-label="放大查看禹余天立轴画作"
                  >
                    <img
                      src="./images/realm-yuyutian.jpg"
                      width={720}
                      height={1280}
                      alt="禹余天立轴画作：四座中式石牌坊各悬一剑沿山径向上，右侧无门碧游宫，天际朱砂与石青丝网交织"
                      className="w-full h-auto block object-cover transition-transform duration-500 group-hover:scale-[1.02]"
                    />
                    <span className="absolute bottom-2.5 right-2.5 inline-flex items-center gap-1 px-2.5 py-1 bg-[#1a1917]/80 text-[#faf7f0] font-ui text-xs">
                      <ExpandIcon size={13} /> 放大
                    </span>
                  </button>
                </div>
                <figcaption className="mt-2.5 font-ui text-xs text-[var(--ink-muted)] flex justify-between gap-2">
                  <span>立轴 · 四座诛仙阵门、碧游宫与星网</span>
                  <span className="font-math text-[var(--yuyu)]">
                    <PartitionRel />
                  </span>
                </figcaption>
              </figure>
            </div>

            {/* 意象-定理对照清单 */}
            <div className="mt-10">
              <h3 className="font-ui text-xs tracking-[0.18em] font-semibold text-[var(--yuyu)] mb-3">
                禹余天 · 意象与集合论逐项对照
              </h3>
              <RealmMappingList
                rows={YUYU_MAPPINGS}
                accent="#1b6052"
                softBg="#e4f0ed"
                borderColor="#8eb7ad"
                mode={mode}
              />
            </div>

            {/* 交互实验 2 */}
            <YuyutianLab />
          </div>
        </section>

        {/* ============================================================
            卷三·下 · 玉清 · 清微天（居中卷首导读 + 三阶反射梯 + 劫书实验）
           ============================================================ */}
        <section id="sec-qingweitian" className="py-16 sm:py-24 px-4 sm:px-6 lg:px-10">
          <div className="max-w-6xl mx-auto">
            <div className="chapter-rule mb-3">
              <span className="font-ui text-xs tracking-[0.22em] font-semibold text-[var(--qingwei)]">
                卷三 · 下篇 · 玉清元始天尊 ★ 本卷最高锚点
              </span>
            </div>

            {/* 与前两篇截然不同的「题记冠顶」居中版头 */}
            <div className="max-w-3xl mx-auto text-center mb-10">
              <div className="inline-flex items-center gap-2 px-3 py-1 bg-[var(--qingwei-soft)] border border-[var(--qingwei-border)] font-ui text-xs font-semibold text-[var(--qingwei)] mb-3">
                <PearlIcon size={14} /> 方位：高处，比自在天、禹余天还高，仍在崖上
              </div>
              <h2 className="text-3xl sm:text-5xl font-bold text-[var(--ink)]">清微天</h2>
              <p className="font-math text-sm sm:text-base text-[var(--qingwei)] font-semibold mt-2">
                不可言说基数（Ineffable Cardinal · Jensen &amp; Kunen, 1969）
              </p>
              <blockquote className="mt-4 px-5 py-3 bg-[var(--paper-soft)] border-y border-[var(--qingwei-border)] font-editorial text-sm sm:text-[15px] text-[var(--ink-secondary)] leading-relaxed">
                「元始天尊初降清微，示现珠瑞，纳无鞅众，天真大神，上圣高尊，妙行真人，俱入珠中。」
                <span className="block font-ui text-xs text-[var(--ink-muted)] mt-1">
                  ——《灵宝无量度人上品妙经》卷二 · 经核与《正统道藏》原文逐字一致
                </span>
              </blockquote>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              {/* 左 5 栏：宋画立轴 */}
              <figure className="lg:col-span-5">
                <div className="scroll-mount">
                  <button
                    type="button"
                    onClick={() =>
                      setLightbox({
                        src: "./images/realm-qingweitian.jpg",
                        title: "玉清 · 清微天（悬珠纳众与明晦云篆）",
                        caption: "高崖之上五色神狮踏云，黍米宝珠内藏苍穹，天际浮现无声明晦光纹。",
                      })
                    }
                    className="block w-full relative group cursor-pointer overflow-hidden"
                    aria-label="放大查看清微天立轴画作"
                  >
                    <img
                      src="./images/realm-qingweitian.jpg"
                      width={832}
                      height={1248}
                      alt="清微天立轴画作：半空悬着内藏苍穹的金色黍米珠，云中五色狮隐现，上方垂落金墨交替的抽象明晦条纹"
                      className="w-full h-auto block object-cover transition-transform duration-500 group-hover:scale-[1.02]"
                    />
                    <span className="absolute bottom-2.5 right-2.5 inline-flex items-center gap-1 px-2.5 py-1 bg-[#1a1917]/80 text-[#faf7f0] font-ui text-xs">
                      <ExpandIcon size={13} /> 放大
                    </span>
                  </button>
                </div>
                <figcaption className="mt-2.5 font-ui text-xs text-[var(--ink-muted)] flex justify-between gap-2">
                  <span>立轴 · 黍米宝珠、五色狮与明晦云篆</span>
                  <span className="font-math text-[var(--qingwei)]">Ineffable</span>
                </figcaption>
              </figure>

              {/* 右 7 栏：清微天深度拆解 + 为什么「珠子里有没有全书答不上」 */}
              <div className="lg:col-span-7 space-y-5">
                <p className="text-[15px] sm:text-base text-[var(--ink-secondary)] leading-[1.88]">
                  清微天是全篇<strong>数理与文学融合的最高峰</strong>。每一劫开头浮出的「劫书」是一个二值序列{" "}
                  <Formula code="⟨A_{α} ⊆ α : α < κ⟩" />（前 <Formula code="α" /> 劫每劫记「明」或「晦」）；各劫之间可以吵翻天、互相矛盾，但老话断言总有一部<strong>「全书」</strong>{" "}
                  <Formula code="A ⊆ κ" />，使得与之吻合的<strong>「应劫」</strong>{" "}
                  <Formula code="{α < κ : A ∩ α = A_{α}}" /> 构成 <Formula code="κ" /> 的<strong>驻集</strong>——从哪一劫起一路不漏不停地往上过，<strong>在劫难逃</strong>！
                </p>

                {mode !== "plain" && (
                  <div className="p-4 bg-[var(--qingwei-soft)] border border-[var(--qingwei-border)]">
                    <div className="font-ui text-xs font-semibold text-[var(--qingwei)] mb-1.5">
                      Jensen–Kunen（1969）不可言说基数等价刻画
                    </div>
                    <Formula
                      block
                      code="① ∀⟨A_{α} ⊆ α⟩ ∃A ⊆ κ : {α < κ : A ∩ α = A_{α}} 驻于 κ"
                      className="bg-[var(--paper-soft)] border border-[var(--qingwei-border)] text-[var(--ink)] mb-2"
                    />
                    <Formula
                      block
                      code="② ⇔ ∀f : [κ]^{2} → {0, 1} ∃驻齐次集 H ⊆ κ（直接堵住万仙阵的漏洞！）"
                      className="bg-[var(--paper-soft)] border border-[var(--qingwei-border)] text-[var(--ink)]"
                    />
                    {mode === "formal" && (
                      <p className="font-ui text-xs text-[var(--ink-secondary)] mt-2 leading-relaxed">
                        <strong>硬核补充：</strong>等价地 ③ 对每个大小为 <Formula code="κ" /> 的 <Formula code="P(κ)" /> 子族，存在<strong>正规（对角交封闭）</strong>非平凡 <Formula code="κ" />-完备滤子判定之。且在 <Formula code="V = L" /> 中，不可达基数 <Formula code="κ" /> 不可言说当且仅当不存在 slim <Formula code="κ" />-Kurepa 树。
                      </p>
                    )}
                  </div>
                )}

                {/* 神级细节：三阶量词复杂度解释「黍米珠」 */}
                <div className="song-frame p-4 sm:p-5">
                  <div className="font-ui text-xs font-bold text-[var(--qingwei)] tracking-wider mb-3">
                    神级细节拆解：为什么黍米珠里有「自在天的碑」，却答不上「有没有全书」？
                  </div>
                  <div className="space-y-2.5 font-ui text-xs sm:text-[13px]">
                    <div className="grid grid-cols-1 sm:grid-cols-12 gap-2 p-2.5 bg-[var(--paper)] border border-[var(--rule)] items-center">
                      <span className="sm:col-span-3 font-math font-bold text-[var(--zizai)]">
                        <PiClass sup="1" sub="1" />（∀）
                      </span>
                      <span className="sm:col-span-5 text-[var(--ink)]">
                        不可达、马洛、<strong>微妙性</strong>
                      </span>
                      <span className="sm:col-span-4 text-[var(--ink-muted)]">
                        最小微妙基数可被刻碑描述 → 故非弱紧致
                      </span>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-12 gap-2 p-2.5 bg-[var(--yuyu-soft)] border border-[var(--yuyu-border)] items-center">
                      <span className="sm:col-span-3 font-math font-bold text-[var(--yuyu)]">
                        <PiClass sup="1" sub="2" />（∀∃）
                      </span>
                      <span className="sm:col-span-5 text-[var(--ink)]">
                        <strong>弱紧致（自在天 / 禹余天）</strong>
                      </span>
                      <span className="sm:col-span-4 text-[var(--yuyu)] font-semibold">
                        清微天 <PiClass sup="1" sub="2" />-不可描述 → 反射出驻多个黍米珠！
                      </span>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-12 gap-2 p-2.5 bg-[var(--qingwei-soft)] border border-[var(--qingwei-border)] items-center">
                      <span className="sm:col-span-3 font-math font-bold text-[var(--qingwei)]">
                        <PiClass sup="1" sub="3" />（∀∃∀）
                      </span>
                      <span className="sm:col-span-5 text-[var(--ink)]">
                        <strong>不可言说（全书 + 应劫驻集）</strong>
                      </span>
                      <span className="sm:col-span-4 text-[var(--qingwei)] font-semibold">
                        最小者不再反射 → 珠内无全书，答不上！
                      </span>
                    </div>
                  </div>
                </div>

                {/* 抄书人与通天之争 */}
                <p className="text-sm text-[var(--ink-secondary)] leading-relaxed">
                  而禹余天与清微天的<strong>跨篇联动</strong>更是神来之笔：通天说「凡事都截得开」，背着四口剑跑来清微天布诛仙阵，换路换刻法试了无数回，<strong>每一回都漏</strong>；最后默默坐在玉京最后一排听了一遍经，收剑回去，教弟子摆阵第一句先问——<strong>「这片天布得严吗？」</strong> 举重若轻，把从 <Formula code="κ → (κ)^{2}_{2}" /> 到 Subtle / Ineffable 的相容性鸿沟写成了一场极具人情味的圣人论道。
                </p>
              </div>
            </div>

            {/* 意象-定理对照清单 */}
            <div className="mt-10">
              <h3 className="font-ui text-xs tracking-[0.18em] font-semibold text-[var(--qingwei)] mb-3">
                清微天 · 意象与集合论逐项对照
              </h3>
              <RealmMappingList
                rows={QINGWEI_MAPPINGS}
                accent="#7f5714"
                softBg="#f6efe0"
                borderColor="#d3bd8c"
                mode={mode}
              />
            </div>

            {/* 交互实验 3 */}
            <KalpaScrollLab />
          </div>
        </section>

        {/* ============================================================
            间章 · 墨拓碑亭与 V=L 悬崖（深色呼吸带）
           ============================================================ */}
        <StelePoemBand />

        {/* ============================================================
            卷四 · 朱批勘误与挑刺（6 条硬核发现）
           ============================================================ */}
        <CritiqueSection />

        {/* ============================================================
            卷五 · 跨体系尺衡对照 & 人物战力清单
           ============================================================ */}
        <TierComparisonSection />

        {/* ============================================================
            卷六 · 文学与设定美学鉴评（三栏非对称书评风）
           ============================================================ */}
        <section id="sec-literary" className="py-16 sm:py-24 px-4 sm:px-6 lg:px-10">
          <div className="max-w-6xl mx-auto">
            <div className="chapter-rule mb-3">
              <span className="font-ui text-xs tracking-[0.22em] font-semibold text-[var(--yuyu)]">
                卷六 · 文学与设定美学鉴评
              </span>
            </div>

            <div className="max-w-3xl mb-10">
              <h2 className="text-2xl sm:text-4xl font-bold tracking-tight">
                为什么它比 99% 的「叠盒子」好看得多？
              </h2>
              <p className="mt-2.5 text-[15px] sm:text-base text-[var(--ink-secondary)] leading-relaxed">
                在量级设定圈里，<strong>「写得高」毫无难度</strong>（键盘敲一行「超越所有基数」只需两秒），真正难的是<strong>「让外行读出诗意，让内行读出定理」</strong>。
              </p>
            </div>

            {/* 三清教义 × 集合论哲学同构三联画 */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-10">
              <div className="song-frame p-5 border-t-[3px]" style={{ borderTopColor: "#27586c" }}>
                <div className="font-ui text-xs font-semibold text-[var(--zizai)]">
                  太清 · 哲学同构
                </div>
                <h3 className="text-xl font-bold mt-1.5">「道可道，非常道」</h3>
                <div className="font-math text-xs text-[var(--zizai)] mt-1">
                  ↔ <PiClass sup="1" sub="1" />-不可描述性（反射原理）
                </div>
                <p className="mt-3 text-sm text-[var(--ink-secondary)] leading-relaxed">
                  只要你用碑文「道」出来，那句话就立刻在更小的洞天里同样成立——不再是独属于道的「常道」。书生搁笔答「有分别，只是凭他刻得出的话，说不出来」，正是《道德经》开篇最精准的数理注脚。
                </p>
              </div>

              <div className="song-frame p-5 border-t-[3px]" style={{ borderTopColor: "#1b6052" }}>
                <div className="font-ui text-xs font-semibold text-[var(--yuyu)]">
                  上清 · 哲学同构
                </div>
                <h3 className="text-xl font-bold mt-1.5">「有教无类 · 遁去的一」</h3>
                <div className="font-math text-xs text-[var(--yuyu)] mt-1">
                  ↔ 康托尔对角线 &amp; 拉姆齐齐次阵
                </div>
                <p className="mt-3 text-sm text-[var(--ink-secondary)] leading-relaxed">
                  门从来不关，长毛长鳞卵生湿化尽收门下，才撑起与道场等势的顶点集 <Formula code="κ" />；哪怕亲疏乱成一锅粥，喊一声仍齐整成阵。而「截」把洪荒网文老梗「遁去的一」直接升级为 1891 年康托尔对角化，妙不可言。
                </p>
              </div>

              <div className="song-frame p-5 border-t-[3px]" style={{ borderTopColor: "#7f5714" }}>
                <div className="font-ui text-xs font-semibold text-[var(--qingwei)]">
                  玉清 · 哲学同构
                </div>
                <h3 className="text-xl font-bold mt-1.5">「开劫度人 · 悬珠纳众」</h3>
                <div className="font-math text-xs text-[var(--qingwei)] mt-1">
                  ↔ 不可言说全书 &amp; <PiClass sup="1" sub="2" /> 反射
                </div>
                <p className="mt-3 text-sm text-[var(--ink-secondary)] leading-relaxed">
                  众生只见自家头上那一篇互相打架的劫书，唯有「在劫难逃」的应劫暗合天外全书；《度人经》里大如黍米的宝珠，摇身一变成为驻集般散落在劫路上的弱紧致小天境，古典宗教意象与现代数理逻辑浑然一体。
                </p>
              </div>
            </div>

            {/* 优点 vs 短板与续写建议 */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-7 bg-[var(--paper-soft)] border border-[var(--rule)] p-6 space-y-4">
                <h3 className="text-lg font-bold flex items-center gap-2">
                  <span className="w-2 h-5 bg-[var(--yuyu)] inline-block" />
                  最打动人的三个叙事笔法
                </h3>
                <ul className="space-y-3 text-sm text-[var(--ink-secondary)] leading-relaxed">
                  <li>
                    <strong className="text-[var(--ink)]">1. 克制的留白与烟火气：</strong>
                    通天走远路拿一口诛仙剑挑行李；金身罗汉留了头发却一直没换破黄布；大胖球嘴上吐槽校长「真这么厉害早就忍不住昭告天下」；抄书人收起纸笔不再往上抄，也没扔掉。高阶神明因此有了「人味」，而非冰冷的数学符号。
                  </li>
                  <li>
                    <strong className="text-[var(--ink)]">2. 绝佳的配角功能设计：</strong>
                    点名龟反衬拉姆齐定理的「非构造存在性」；漏道人揣着破甲片拜师具象化康托尔定理；最小洞灵谦逊自称「只是一节台阶」把视角瞬间抬升到青牛老人身上。几乎没有一个废笔角色。
                  </li>
                  <li>
                    <strong className="text-[var(--ink)]">3. 篇与篇之间的暗线咬合：</strong>
                    禹余天故事四「通天去清微天布阵」与清微天传闻「玉京最后一排坐过一个背着四口剑的人」互为草蛇灰线；清微天黍米珠里「也有人刻碑，和自在天一个样」则把三篇收束成一张闭环宇宙网。
                  </li>
                </ul>
              </div>

              <div className="lg:col-span-5 bg-[var(--paper-warm)] border border-[var(--rule-strong)] p-6 space-y-4">
                <h3 className="text-lg font-bold flex items-center gap-2">
                  <span className="w-2 h-5 bg-[var(--cinnabar)] inline-block" />
                  两点客观短板与续写展望
                </h3>
                <div className="space-y-3 text-sm text-[var(--ink-secondary)] leading-relaxed">
                  <div>
                    <strong className="text-[var(--ink)]">· 语调轻微割裂：</strong>
                    自在天中段出现的「硅基考察队」「无限长校车」「大胖球」「明王不动」明显带轻喜剧/科幻贴吧科普味，而禹余天与清微天则通篇冷峻古雅、宛如宋明笔记。若未来成书，建议微调自在天外客的命名与口吻，或明确将其作为「下界杂客闯入古道场」的刻意反差。
                  </div>
                  <div>
                    <strong className="text-[var(--ink)]">· 「崖外」扩展空间巨大：</strong>
                    既然清微天还标着「仍在崖上」，后续若越过 <Formula code="0^{♯}" /> 断崖，完全可以用<strong>「天尊照镜（初等嵌入 <Formula code="j : V → M" />）」</strong>写可测基数、用<strong>「不可辨之影（Silver indiscernibles）」</strong>写 <Formula code="0^{♯}" />、用<strong>「一切劫中皆同色」</strong>写拉姆齐基数，延续这份克制典雅的转译水准。
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ============================================================
            卷七 · 原典全文对读批注（逐字零删改存录）
           ============================================================ */}
        <SourceReaderSection />
      </main>

      {/* ============================================================
          卷尾 · 跋文与考据书目
         ============================================================ */}
      <footer className="bg-[var(--stele-bg)] text-[var(--stele-ink)] border-t border-[#323d46] py-12 px-4 sm:px-6 lg:px-10">
        <div className="max-w-6xl mx-auto">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-[#2e3840]">
            <div>
              <span className="font-ui text-xs tracking-[0.22em] text-[#d6b269] font-semibold">
                卷尾 · 参考文献与道藏出处
              </span>
              <h2 className="text-xl font-bold text-[#f4efe4] mt-1">
                三清境 · 大基数鉴评录
              </h2>
            </div>
            <button
              type="button"
              onClick={() => jumpTo("sec-hero")}
              className="self-start sm:self-auto px-3.5 py-1.5 border border-[#566470] text-[#e5dfd3] hover:border-[#d6b269] font-ui text-xs cursor-pointer transition-colors"
            >
              ↑ 返归卷首
            </button>
          </div>

          <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-2.5 font-ui text-xs text-[#c2bbb0] leading-relaxed">
            {REFERENCES.map((ref, idx) => (
              <div key={idx} className="flex gap-2">
                <span className="text-[#d6b269] shrink-0 font-semibold">[{ref.group}]</span>
                <span>{ref.text}</span>
              </div>
            ))}
          </div>

          <div className="mt-8 pt-5 border-t border-[#2a333a] flex flex-wrap items-center justify-between gap-3 font-ui text-xs text-[#9c968b]">
            <span>
              本卷所涉定理、年份、典籍引文与评级标准均经多源核验；推论与主观评分已明确标注。
            </span>
            <span>全资源离线打包 · 支持 file:// 直接开启 · 零外链</span>
          </div>
        </div>
      </footer>

      <ImageLightbox image={lightbox} onClose={() => setLightbox(null)} />
    </div>
  );
}

export default App;
