import { useState } from "react";
import {
  artifacts,
  characters,
  finalVerdict,
  openQuestions,
  site,
  sourceTiers,
} from "../data/content";
import { cn } from "../utils/cn";
import { Icon } from "../components/Icon";
import {
  ArrowLink,
  ConfidenceBadge,
  Divider,
  Eyebrow,
  Seal,
  SectionHeading,
  Tag,
} from "../components/ui";
import {
  InkSignature,
  OrbitSeal,
  StarField,
  VerdictStamp,
  WorldChain,
} from "../components/visuals";
import { Reveal, VisualFigure } from "../components/enhance";
import { DetailModal } from "../components/DetailModal";
import { ArtifactEmblem } from "../components/loreArt";

const readingTabs = [
  {
    id: "world",
    label: "世界观",
    kicker: "COSMOLOGY",
    headline: "从微尘到天界，先钉住尺子",
    points: [
      {
        title: "世界基础强度 = 现实 × 1.0",
        text: "“缚鸡之力”的皇子、要到三变才刀枪不入的武者，共同证明凡人层级没有被玄幻化。",
        confidence: "confirmed" as const,
      },
      {
        title: "微尘 → 中千：两级各 ×1,000",
        text: "累计 ×10⁶ 微尘。中千到大千是断层，不是再乘一千；大千只能自然产生。",
        confidence: "confirmed" as const,
      },
      {
        title: "混沌还不是完成态真无限",
        text: "它是唯一被旁白主动划为“真正无限”的对象，但所有描写都是过程性语言，只支持不可计算扩张率。",
        confidence: "disputed" as const,
      },
    ],
  },
  {
    id: "cultivation",
    label: "修行",
    kicker: "CULTIVATION",
    headline: "四九之数，九变一质变",
    points: [
      {
        title: "凡境四重只是门槛",
        text: "武夫、武士、大师、宗师都仍是凡人。第六变炼气成罡与第九变琉璃玉身，才是前段两次分水岭。",
        confidence: "confirmed" as const,
      },
      {
        title: "不朽是横向尺，不是下一层楼",
        text: "虚、微、小、中、大、常、真、永、无、非有无，横向覆盖不同修行体系。第十一层起只是序数。",
        confidence: "confirmed" as const,
      },
      {
        title: "万亿寿命是生命形态阈值",
        text: "九千亿与万亿数值只差 1.11 倍，但五人联手也杀不死一尊万亿。寿命刻度不是战力倍率。",
        confidence: "confirmed" as const,
      },
    ],
  },
  {
    id: "verdict",
    label: "终局",
    kicker: "VERDICT",
    headline: "古尘沙为什么不是真无限",
    points: [
      {
        title: "“一千零一尊主角”是具体计数",
        text: "叙事者给出的是一个可数总数，而不是无限个；把它写成指数塔，是网友表格最典型的计数误用。",
        confidence: "confirmed" as const,
      },
      {
        title: "强者仍会迎来“下一个”",
        text: "村有村的主角，星域有星域的主角。真正的完成态无限不存在“下一个”，而古尘沙的系统仍在等待能击败他的人。",
        confidence: "confirmed" as const,
      },
      {
        title: "打破规律的人尚未证明不会反噬",
        text: "他自己说“强行打破规律必定被反噬”。第1147章的万亿巨头已经完整演过一遍失控自毁，古尘沙只是预告。",
        confidence: "disputed" as const,
      },
    ],
  },
];

const closingCards = [
  {
    title: "世界不膨胀",
    value: "×1.0",
    sub: "凡人与常规兵刃遵循现实物理",
    href: "#/world",
    confidence: "confirmed" as const,
  },
  {
    title: "阶梯有断层",
    value: "10⁶",
    sub: "微尘→中千；大千不是再乘一千",
    href: "#/world",
    confidence: "confirmed" as const,
  },
  {
    title: "修行仍在上行",
    value: "36 / 10",
    sub: "三十六变与十层不朽并行",
    href: "#/cultivation",
    confidence: "confirmed" as const,
  },
];

const plates = [
  { src: "images/hero-dragon.jpg", title: "卷首 · 龙符", note: "水墨巨龙盘绕金色龙符。对应全书同名至宝，也是本站的视觉母题。", href: "#/artifacts?focus=dragon-talisman" },
  { src: "images/talisman.jpg", title: "龙符 · 无名之器", note: "存在已确认、强度不予评定的主角核心法宝。图像仅为金石质感概念图。", href: "#/artifacts?focus=dragon-talisman" },
  { src: "images/star-map.jpg", title: "世界阶梯 · 古星图", note: "嵌套世界与星辰运行的意象，不按真实体积等比绘制。", href: "#/world?section=ladder" },
  { src: "images/heavenly-court.jpg", title: "天界 · 无尽大陆", note: "全书仅此一个的天界。它是质变，不是更大的大千世界。", href: "#/world?section=base" },
  { src: "images/ascension.jpg", title: "天阶 · 修行者", note: "从凡境四重到三十六变，再到不朽十层，每一层都换掉一种限制。", href: "#/cultivation?tab=dao" },
  { src: "images/treasures.jpg", title: "无尽三十六宝", note: "唯一整组统一定级为天元级的法宝群；集齐可开启天界之门。", href: "#/artifacts?focus=endless-treasures" },
  { src: "images/sovereign.jpg", title: "古尘沙 · 终局之前", note: "画面不展示面容，避免把同人想象误当作官方形象。", href: "#/characters?focus=guchensha" },
  { src: "images/loubaiyue.jpg", title: "楼拜月 · 月下", note: "永界的执掌者。百科排序称其为第四高手，具体战力仍待核。", href: "#/characters?focus=loubaiyue" },
  { src: "images/world-ladder.jpg", title: "层叠诸界", note: "世界被画成层层叠起的板块，但真实设定并非可按面积排序。", href: "#/world?section=creation" },
  { src: "images/human-realm.jpg", title: "人间界 · 命运长河", note: "后期叙事把神界、天界、地界与永界汇入人间界，主角也转入幕后。", href: "#/chronicle?tab=timeline" },
];

export function OverviewPage() {
  const [readingTab, setReadingTab] = useState("world");
  const [plateIndex, setPlateIndex] = useState<number | null>(null);
  const activePlate = plateIndex === null ? null : plates[plateIndex];
  const tab = readingTabs.find((item) => item.id === readingTab) ?? readingTabs[0];
  const coreCharacters = characters.filter((item) => item.group === "core").slice(0, 5);
  const featuredArtifacts = artifacts.slice(0, 4);

  return (
    <div>
      {/* HERO */}
      <section className="relative overflow-hidden border-b border-line">
        <div className="absolute inset-0 grid-lines opacity-70" />
        <div className="hero-halo pointer-events-none absolute inset-0" />
        <StarField className="opacity-70" />
        <span className="pointer-events-none absolute -top-4 right-[4%] hidden select-none font-display text-[240px] leading-none tracking-[0.1em] text-gold/[0.03] xl:block">
          天憲
        </span>
        <div className="pointer-events-none absolute -right-20 top-10 h-[420px] w-[420px] rounded-full bg-jade/[0.045] blur-[100px]" />
        <div className="page-wrap relative grid gap-10 py-10 sm:py-12 lg:grid-cols-[1.08fr_0.92fr] lg:items-center lg:gap-14 lg:py-16 xl:py-20">
          <div className="relative z-10">
            <div className="mb-6 flex flex-wrap items-center gap-3">
              <Eyebrow>梦入神机《龙符》· 独立考据</Eyebrow>
              <span className="hidden h-3 w-px bg-line-strong sm:block" />
              <span className="border border-gold/20 bg-gold/[0.045] px-2 py-1 text-[8.5px] tracking-[0.16em] text-gold/85">ARCHIVE 001 · 2026</span>
              <span className="hidden text-[9.5px] tracking-[0.14em] text-faint sm:inline">A FAN RESEARCH ARCHIVE</span>
            </div>

            <h1 className="display-title max-w-[640px] text-[43px] leading-[1.16] tracking-[0.01em] text-parchment sm:text-[54px] lg:text-[58px] xl:text-[66px]">
              一符定<span className="gold-foil relative">天宪</span>
              <br />
              万界问<span className="relative text-parchment">真龙</span>
              <span className="ml-2 align-top font-display text-[24px] text-cinnabar">。</span>
            </h1>

            <div className="mt-5 flex items-start gap-3">
              <span className="mt-2 h-8 w-px shrink-0 bg-gradient-to-b from-gold/60 to-transparent" />
              <p className="max-w-[540px] text-[13.5px] leading-[2] text-parchment-3 sm:text-[14.5px]">
                {site.description}
              </p>
            </div>

            <div className="mt-5 flex flex-wrap items-center gap-2">
              {["世界结构", "修行全录", "法宝图鉴", "终局判定"].map((label, index) => (
                <span
                  key={label}
                  className={cn(
                    "inline-flex items-center gap-1.5 border px-2.5 py-1 text-[9.5px] tracking-[0.04em]",
                    index === 3 ? "border-cinnabar/25 bg-cinnabar/[0.05] text-cinnabar-2" : "border-line text-parchment-3"
                  )}
                >
                  <span className={cn("h-1 w-1 rounded-full", index === 3 ? "bg-cinnabar" : "bg-gold/65")} />
                  {label}
                </span>
              ))}
            </div>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <a href="#/world" className="btn-primary">
                进入世界阶梯 <Icon name="arrow-right" size={14} />
              </a>
              <a href="#/power" className="btn-ghost">
                直接读终局裁定 <Icon name="scale" size={14} />
              </a>
            </div>

            <div className="mt-8 grid max-w-[580px] grid-cols-2 gap-px overflow-hidden border border-line bg-line sm:grid-cols-4">
              {[
                { value: "36", label: "道境变化", sub: "四九之数" },
                { value: "10", label: "不朽层级", sub: "另有扩展" },
                { value: "7", label: "世界阶梯", sub: "三道断层" },
                { value: "8", label: "待补问题", sub: "不藏缺口" },
              ].map((stat) => (
                <div key={stat.label} className="group bg-ink-950/85 px-3 py-3 transition-colors hover:bg-ink-850">
                  <p className="numeral text-[24px] leading-none text-parchment transition-colors group-hover:text-gold-2">{stat.value}<span className="ml-0.5 text-[12px] text-gold/80">+</span></p>
                  <p className="mt-1.5 text-[9.5px] tracking-[0.06em] text-parchment-3">{stat.label}</p>
                  <p className="mt-0.5 text-[8px] text-faint">{stat.sub}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-[460px] lg:max-w-none">
            <div className="absolute -left-5 -top-5 hidden h-16 w-16 border-l border-t border-gold/35 sm:block" />
            <div className="portrait-frame hero-portrait relative overflow-hidden border border-gold/25 bg-ink-800">
              <div className="relative aspect-[4/5] sm:aspect-[5/6] lg:aspect-[4/5]">
                <img
                  src="images/hero-dragon.jpg"
                  alt="水墨巨龙盘绕金色龙符的原创概念插画"
                  className="hero-image h-full w-full object-cover"
                  fetchPriority="high"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-ink-950 via-ink-950/20 to-transparent" />
                <div className="absolute inset-x-0 top-0 flex items-start justify-between p-4">
                  <span className="border border-gold/25 bg-ink-950/55 px-2 py-1 text-[8.5px] tracking-[0.18em] text-gold-2 backdrop-blur-sm">
                    ARCHIVE · NO. 001
                  </span>
                  <Seal char="龍" size="sm" className="bg-ink-950/55 backdrop-blur-sm" />
                </div>
                <div className="absolute inset-x-0 bottom-0 p-5">
                  <div className="mb-3 flex items-center gap-2">
                    <span className="h-px w-5 bg-cinnabar" />
                    <span className="micro-label !text-gold/85">THE DRAGON TALISMAN</span>
                  </div>
                  <p className="font-display text-[30px] leading-none text-parchment">苍茫大地，龙蛇并起</p>
                  <p className="mt-3 text-[11.5px] leading-6 text-parchment-3">
                    “谁是真龙，谁又是蟒蛇？或是天地众生，皆可成龙？”
                  </p>
                  <div className="mt-4 flex items-center justify-between border-t border-parchment/10 pt-3">
                    <span className="text-[9px] tracking-[0.14em] text-faint">序章 · 龙符</span>
                    <span className="text-[9px] tracking-[0.14em] text-gold/70">梦入神机</span>
                  </div>
                </div>
              </div>
            </div>
            <div className="absolute -bottom-7 -left-6 hidden min-w-[205px] border border-gold/25 bg-ink-900/95 p-3.5 shadow-[0_24px_60px_-20px_rgba(0,0,0,0.9)] backdrop-blur sm:block xl:-left-10">
              <div className="flex items-center justify-between gap-3">
                <p className="text-[8.5px] tracking-[0.16em] text-cinnabar-2">VERDICT PREVIEW</p>
                <span className="diamond" />
              </div>
              <p className="mt-2 text-[11.5px] leading-[1.8] text-parchment-3">
                终局：<span className="text-parchment">不可计算扩张率</span>
                <br />未坐实完成态真无限
              </p>
              <p className="mt-2 border-t border-line pt-2 text-[9px] text-faint">广义无限区级 · 状态未必稳定</p>
            </div>
          </div>
        </div>

        <div className="page-wrap relative z-10 hidden pb-5 pt-4 md:block">
          <div className="flex items-center justify-between gap-4">
            <span className="micro-label">视觉卷宗 · VISUAL DOSSIER</span>
            <span className="text-[8.5px] text-faint">原创概念插画 / 非官方设定</span>
          </div>
          <div className="mt-2.5 grid grid-cols-3 gap-2">
            {[
              { src: "images/talisman.jpg", label: "龙符 · 无名之器", href: "#/artifacts?focus=dragon-talisman", note: "存在已确认 / 强度留白" },
              { src: "images/ascension.jpg", label: "天阶 · 三十六变", href: "#/cultivation?tab=dao", note: "四九之数 / 九变一质变" },
              { src: "images/heavenly-court.jpg", label: "天界 · 无尽大陆", href: "#/world", note: "全书唯一 / 质变而非数量" },
            ].map((item) => (
              <a key={item.label} href={item.href} className="group relative h-[58px] overflow-hidden border border-line">
                <img src={item.src} alt="" className="h-full w-full object-cover opacity-45 transition-all duration-500 group-hover:scale-105 group-hover:opacity-65" loading="lazy" />
                <span className="absolute inset-0 bg-gradient-to-r from-ink-950/90 via-ink-950/35 to-transparent" />
                <span className="absolute inset-y-0 left-0 flex flex-col justify-center px-3">
                  <span className="text-[10.5px] text-parchment-2 transition-colors group-hover:text-gold-2">{item.label}</span>
                  <span className="mt-0.5 text-[8px] tracking-[0.04em] text-parchment-3/70">{item.note}</span>
                </span>
                <Icon name="arrow-up-right" size={12} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gold/40 transition-colors group-hover:text-gold" />
              </a>
            ))}
          </div>
        </div>

        <div className="relative border-t border-line bg-ink-900/40 py-2.5">
          <div className="animate-marquee flex items-center gap-8 whitespace-nowrap text-[9.5px] tracking-[0.15em] text-faint hover:[animation-play-state:paused]">
            {[0, 1].map((copy) => (
              <span key={copy} className="flex items-center gap-8">
                <span>世界基础强度 ×1.0</span><span className="diamond" />
                <span>微尘 → 中千 两级各 ×1,000</span><span className="diamond" />
                <span className="text-gold/70">大千 · 断层</span><span className="diamond" />
                <span>道境三十六变全录</span><span className="diamond" />
                <span>不朽十层 + 序数扩展</span><span className="diamond" />
                <span className="text-cinnabar/80">混沌真无限 · 尚未坐实</span><span className="diamond" />
                <span>龙符 · 强度不予判定</span><span className="diamond" />
              </span>
            ))}
          </div>
        </div>
      </section>

      <div className="page-wrap">
        {/* CORE VERDICTS */}
        <section className="py-12 md:py-16">
          <SectionHeading
            index="00"
            en="THE THESIS"
            title="先读五个结论"
            description="这是一份带着证据链的设定档案，不是战力爽文。以下五张卡片，概括了《龙符》世界观最硬的结构、最容易被误读的数字，以及本站不打算让步的判定。"
            action={<span className="hidden text-[10px] tracking-[0.1em] text-faint sm:block">底本 · 2026</span>}
          />

          <div className="grid gap-4 lg:grid-cols-12">
            <article className="surface corner-frame relative overflow-hidden p-6 sm:p-7 lg:col-span-7">
              <div className="pointer-events-none absolute -right-24 -top-24 hidden w-[360px] opacity-45 sm:block">
                <OrbitSeal />
              </div>
              <div className="absolute right-5 top-5 hidden sm:block">
                <VerdictStamp className="scale-[0.72] opacity-65" />
              </div>
              <div className="relative z-10 flex h-full max-w-[430px] flex-col">
                <div className="flex items-center gap-2">
                  <span className="flex h-5 w-5 items-center justify-center border border-cinnabar/45 text-[9px] text-cinnabar-2">I</span>
                  <span className="micro-label !text-cinnabar-2/90">FINAL VERDICT · 古尘沙</span>
                </div>
                <h3 className="mt-5 display-title text-[26px] leading-[1.35] text-parchment sm:text-[31px]">
                  广义无限区级
                  <span className="block text-gold-2">不可计算扩张率</span>
                </h3>
                <p className="mt-3 text-[11px] tracking-[0.08em] text-cinnabar-2/90">{finalVerdict.subtitle}</p>
                <p className="mt-4 text-[12.5px] leading-[1.95] text-parchment-3">
                  “一千零一尊主角”是具体计数，不是无限；每过亿年仍会出现挑战者。真正的完成态无限，不存在“下一个”。
                </p>
                <div className="mt-auto flex flex-wrap items-center gap-2 pt-6">
                  <ConfidenceBadge value="disputed" />
                  <Tag>未触及论外级</Tag>
                  <Tag tone="cinnabar">状态未必稳定</Tag>
                </div>
                <ArrowLink href="#/power" className="mt-5">阅读终局五步 →</ArrowLink>
              </div>
            </article>

            <div className="grid gap-4 lg:col-span-5">
              <article className="surface corner-frame p-6">
                <div className="flex items-start justify-between">
                  <div>
                    <span className="micro-label !text-jade-2/80">BASE STRENGTH</span>
                    <h3 className="mt-2 text-[16px] text-parchment">世界基础强度</h3>
                  </div>
                  <ConfidenceBadge value="confirmed" compact />
                </div>
                <div className="mt-4 flex items-end gap-3">
                  <p className="numeral text-[54px] leading-none text-gold-2">×1.0</p>
                  <p className="pb-1 text-[10px] leading-4 text-faint">等同现实世界<br />无需换算，直接套用</p>
                </div>
                <div className="mt-4 space-y-2 border-t border-line pt-3 text-[10.5px] leading-[1.7] text-parchment-3">
                  <p className="flex gap-2"><span className="text-cinnabar">01</span> 皇子被公鸡抓伤，需匕首反杀</p>
                  <p className="flex gap-2"><span className="text-cinnabar">02</span> 刀枪不入要到第三变才获得</p>
                </div>
                <ArrowLink href="#/world?section=base" className="mt-4">看四条证据 →</ArrowLink>
              </article>

              <article className="surface corner-frame p-6">
                <div className="flex items-start justify-between">
                  <div>
                    <span className="micro-label !text-gold/80">WORLD LADDER</span>
                    <h3 className="mt-2 text-[16px] text-parchment">一条有断层的阶梯</h3>
                  </div>
                  <ConfidenceBadge value="confirmed" compact />
                </div>
                <div className="mt-5">
                  <WorldChain compact />
                </div>
                <p className="mt-2 text-[10.5px] leading-[1.8] text-faint">
                  微尘到中千是 10⁶ 的倍数累积；中千到大千不是再乘 1,000，而是不可人造的断层。
                </p>
                <ArrowLink href="#/world" className="mt-3">拆解世界结构 →</ArrowLink>
              </article>
            </div>

            {[
              {
                icon: "layers" as const,
                kicker: "CULTIVATION",
                title: "三十六变，仍不是尽头",
                value: "36",
                unit: "变",
                text: "四九之数，每九变一次质变。再往上是天尊、天寿、天元、天界、天道，以及古尘沙强行命名的十层不朽。",
                href: "#/cultivation",
                action: "展开修行全表",
                conf: "confirmed" as const,
              },
              {
                icon: "alert" as const,
                kicker: "UNRESOLVED",
                title: "混沌是唯一的真无限候选",
                value: "ℵ₀",
                unit: "未定",
                text: "旁白说它“真正无限”，但描写全是过程性的。它可能是无限，也可能只是超大有限；证据不够，暂不升级。",
                href: "#/world#infinite",
                action: "看有限/无限判定",
                conf: "disputed" as const,
              },
              {
                icon: "seal" as const,
                kicker: "ARTIFACT",
                title: "龙符：存在确认，强度留白",
                value: "？",
                unit: "未评级",
                text: "它蕴含最深层次的不朽，来源机制清楚；但“超脱万物、命运、因果”系列都是虚词，不能因为是主角的符就放宽标准。",
                href: "#/artifacts",
                action: "进入法宝图鉴",
                conf: "disputed" as const,
              },
            ].map((card) => (
              <article key={card.title} className="surface corner-frame surface-hover flex flex-col p-5 sm:p-6 lg:col-span-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Icon name={card.icon} size={13} className="text-gold/70" />
                    <span className="micro-label">{card.kicker}</span>
                  </div>
                  <ConfidenceBadge value={card.conf} compact />
                </div>
                <div className="mt-4 flex items-end gap-2">
                  <p className="numeral text-[38px] leading-none text-parchment">{card.value}</p>
                  <p className="pb-1 text-[10px] tracking-[0.08em] text-gold/70">{card.unit}</p>
                </div>
                <h3 className="mt-3 text-[14.5px] leading-6 text-parchment">{card.title}</h3>
                <p className="mt-2 flex-1 text-[11.5px] leading-[1.9] text-parchment-3">{card.text}</p>
                <ArrowLink href={card.href} className="mt-4">{card.action} →</ArrowLink>
              </article>
            ))}
          </div>
        </section>

        {/* THREE MINUTES */}
        <section className="border-t border-line py-12 md:py-16">
          <div className="grid gap-8 lg:grid-cols-[0.82fr_1.18fr] lg:gap-12">
            <div>
              <div className="mb-2 flex items-center gap-3">
                <span className="border border-gold/20 bg-gold/[0.045] px-1.5 py-0.5 font-latin text-[10px] tracking-[0.14em] text-gold/85">01</span>
                <span className="h-px w-6 bg-gradient-to-r from-gold/50 to-transparent" />
                <Eyebrow noRule>THREE MINUTES</Eyebrow>
              </div>
              <h2 className="display-title mt-3 text-[26px] leading-[1.3] text-parchment md:text-[34px]">
                三分钟，
                <br />
                读懂这套设定
              </h2>
              <p className="mt-4 max-w-sm text-[12.5px] leading-[1.95] text-parchment-3">
                从世界尺度到修行层级，再到主角终局。每一段都能追溯到原文片段、章节号与确认度。先看结论，再决定读到多深。
              </p>
              <div className="mt-6 flex flex-col gap-1">
                {readingTabs.map((item, index) => (
                  <button
                    key={item.id}
                    onClick={() => setReadingTab(item.id)}
                    className={cn(
                      "group flex items-center justify-between border-l px-4 py-3 text-left transition-all",
                      readingTab === item.id
                        ? "border-gold bg-gold/[0.055]"
                        : "border-line hover:border-gold/40 hover:bg-parchment/[0.02]"
                    )}
                  >
                    <span className="flex items-center gap-3">
                      <span className={cn("numeral text-[10px]", readingTab === item.id ? "text-gold" : "text-faint")}>0{index + 1}</span>
                      <span className={cn("text-[13px]", readingTab === item.id ? "text-parchment" : "text-parchment-3")}>{item.label}</span>
                    </span>
                    <Icon name="arrow-right" size={13} className={cn("transition-transform", readingTab === item.id ? "translate-x-0 text-gold" : "-translate-x-1 text-faint opacity-0 group-hover:translate-x-0 group-hover:opacity-100")} />
                  </button>
                ))}
              </div>
            </div>

            <div className="surface relative overflow-hidden p-6 md:p-8">
              <div className="pointer-events-none absolute -right-12 -top-10 h-44 w-44 rounded-full bg-gold/[0.04] blur-3xl" />
              <div key={tab.id} className="fade-up relative">
                <div className="flex items-center justify-between gap-3">
                  <span className="micro-label !text-gold/80">{tab.kicker} · 00{readingTabs.indexOf(tab) + 1}</span>
                  <Seal char={tab.id === "world" ? "界" : tab.id === "cultivation" ? "变" : "判"} size="sm" />
                </div>
                <h3 className="mt-4 display-title text-[22px] text-parchment md:text-[26px]">{tab.headline}</h3>
                <div className="mt-5 space-y-4">
                  {tab.points.map((point, index) => (
                    <div key={point.title} className="flex gap-3.5">
                      <span className="mt-0.5 numeral text-[10px] text-gold/60">{String(index + 1).padStart(2, "0")}</span>
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="text-[12.5px] font-medium text-parchment">{point.title}</p>
                          <ConfidenceBadge value={point.confidence} compact />
                        </div>
                        <p className="mt-1 text-[11.5px] leading-[1.85] text-parchment-3">{point.text}</p>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="mt-6 flex items-center justify-between border-t border-line pt-4">
                  <p className="text-[9px] tracking-[0.1em] text-faint">全部结论均可在对应章节找到证据</p>
                  <ArrowLink href={tab.id === "world" ? "#/world" : tab.id === "cultivation" ? "#/cultivation" : "#/power"}>
                    深入阅读
                  </ArrowLink>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* WORLD CHAIN BAND */}
        <section className="pb-12 md:pb-16">
          <div className="surface relative overflow-hidden px-5 py-7 sm:px-8 md:py-9">
            <div className="absolute inset-0 grid-lines opacity-40" />
            <div className="relative grid gap-6 lg:grid-cols-[0.62fr_1.38fr] lg:items-center">
              <div>
                <Eyebrow>THE CHAIN OF WORLDS</Eyebrow>
                <h2 className="mt-3 text-[24px] leading-[1.4] text-parchment md:text-[28px]">
                  七级世界，
                  <br />
                  三道断层。
                </h2>
                <p className="mt-3 text-[11.5px] leading-[1.9] text-parchment-3">
                  微尘、小千、中千之间可以乘；到了大千、天元、天界，必须换一把尺。把不同的尺子接成一条无限斜率，是“无限盒子表”最根本的错误。
                </p>
                <ArrowLink href="#/world" className="mt-4">查看完整世界阶梯 →</ArrowLink>
              </div>
              <div className="relative">
                <WorldChain />
                <div className="mt-4 grid grid-cols-3 gap-2 border-t border-line pt-3 text-center sm:grid-cols-6">
                  {["可造 · 倍数", "势力协作", "自然产生", "一元之力", "10⁸ 封顶", "质变"].map((label, index) => (
                    <span key={label} className={cn("text-[9px] tracking-[0.04em]", index === 2 ? "text-cinnabar/85" : "text-faint")}>
                      {label}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* VISUAL ATLAS */}
        <section className="border-t border-line py-12 md:py-16">
          <SectionHeading
            index="02"
            en="THE VISUAL ATLAS"
            title="三幅图，三种尺度"
            description="文字给出结构，图像帮助记忆。以下插画为本站原创生成的概念图，并非官方视觉设定；它们对应“天界—世界阶梯—法宝体系”三个不同的问题。"
            action={<span className="hidden text-[9px] tracking-[0.1em] text-faint sm:block">原创概念图 · 非官方设定</span>}
          />
          <div className="grid gap-3 md:grid-cols-12">
            <Reveal className="md:col-span-7">
              <a href="#/world" className="group block h-full">
                <VisualFigure
                  src="images/heavenly-court.jpg"
                  alt="天界宫廷与星河的概念插画"
                  index="PLATE 01 · 天界"
                  aspect="aspect-[16/10] md:aspect-[16/11]"
                  caption="天界（无尽大陆）：全书仅此一个。它是质变，不是更大的大千世界。"
                  className="h-full"
                >
                  <span className="absolute right-3 top-3 border border-gold/25 bg-ink-950/55 px-2 py-1 text-[8px] tracking-[0.12em] text-gold-2 backdrop-blur-sm transition-colors group-hover:border-gold/55">
                    世界结构 →
                  </span>
                </VisualFigure>
              </a>
            </Reveal>
            <div className="grid gap-3 md:col-span-5">
              <Reveal delay={80}>
                <a href="#/cultivation" className="group block">
                  <VisualFigure
                    src="images/ascension.jpg"
                    alt="修行者踏上金色天阶的概念插画"
                    index="PLATE 02 · 天阶"
                    aspect="aspect-[16/9]"
                    caption="三十六变之后，还有天境五重与十层不朽。"
                  >
                    <span className="absolute right-3 top-3 border border-gold/25 bg-ink-950/55 px-2 py-1 text-[8px] tracking-[0.12em] text-gold-2 backdrop-blur-sm">
                      修行体系 →
                    </span>
                  </VisualFigure>
                </a>
              </Reveal>
              <Reveal delay={160}>
                <a href="#/artifacts" className="group block">
                  <VisualFigure
                    src="images/treasures.jpg"
                    alt="三十六件无尽之宝悬浮的概念插画"
                    index="PLATE 03 · 法器"
                    aspect="aspect-[16/9]"
                    caption="三十六件无尽之宝，全部天元级。"
                  >
                    <span className="absolute right-3 top-3 border border-gold/25 bg-ink-950/55 px-2 py-1 text-[8px] tracking-[0.12em] text-gold-2 backdrop-blur-sm">
                      法宝图鉴 →
                    </span>
                  </VisualFigure>
                </a>
              </Reveal>
            </div>
          </div>
          <div className="mt-3 flex flex-col items-start justify-between gap-2 border border-line bg-ink-900/35 px-4 py-3 text-[9.5px] text-faint sm:flex-row sm:items-center">
            <span>图像用于氛围与记忆锚点，不参与任何事实判定。</span>
            <a href="#/sources" className="inline-flex items-center gap-1.5 text-gold/70 hover:text-gold-2">查看素材说明 <Icon name="arrow-right" size={11} /></a>
          </div>
        </section>

        {/* FIGURES + ARTIFACTS */}
        <section className="border-t border-line py-12 md:py-16">
          <SectionHeading
            index="03"
            en="PERSONAE"
            title="人物不是数字，是坐标"
            description="境界、战绩与时间点必须一起读。同一个角色在前期的标注，不能直接搬到终局；同源的两个人，也不等于同一战力。"
            action={<ArrowLink href="#/characters">全部人物档案 →</ArrowLink>}
          />
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
            {coreCharacters.map((character, index) => (
              <a
                key={character.id}
                href={`#/characters?focus=${character.id}`}
                className={cn(
                  "group relative flex min-h-[210px] flex-col overflow-hidden border border-line bg-ink-850/50 p-4 transition-all hover:-translate-y-1 hover:border-gold/35",
                  index === 0 && "sm:col-span-2 lg:col-span-1"
                )}
              >
                {character.image ? (
                  <>
                    <img src={character.image} alt="" className="absolute inset-0 h-full w-full object-cover opacity-55 transition-transform duration-700 group-hover:scale-[1.04]" />
                    <div className="absolute inset-0 bg-gradient-to-t from-ink-950 via-ink-950/55 to-ink-950/10" />
                  </>
                ) : (
                  <span className="absolute -right-3 -top-3 select-none font-display text-[86px] leading-none text-parchment/[0.035] transition-colors group-hover:text-gold/[0.06]">
                    {character.glyph}
                  </span>
                )}
                <div className="relative z-10 flex items-center justify-between">
                  <span className="numeral text-[9px] text-gold/65">0{index + 1}</span>
                  <Seal char={character.glyph} size="xs" tone={character.accent === "cinnabar" ? "cinnabar" : character.accent === "jade" ? "jade" : "gold"} />
                </div>
                <div className="relative z-10 mt-auto pt-12">
                  <p className="display-title text-[19px] text-parchment">{character.name}</p>
                  <p className="mt-1 text-[9.5px] tracking-[0.04em] text-gold/75">{character.realm}</p>
                  <p className="mt-2 text-[10.5px] leading-[1.8] text-parchment-3/90">{character.role}</p>
                </div>
              </a>
            ))}
          </div>

          <div className="mt-8 grid gap-3 md:grid-cols-4">
            {featuredArtifacts.map((artifact) => {
              const variant = artifact.id === "dragon-talisman" ? "dragon" : artifact.id === "sacrifice-edict" ? "edict" : artifact.id === "primordial-gate" ? "gate" : "tree";
              const tone = artifact.id === "dragon-talisman" ? "cinnabar" : artifact.id === "sacrifice-edict" || artifact.id === "primordial-tree" ? "jade" : "gold";
              return (
                <a
                  key={artifact.id}
                  href={`#/artifacts?focus=${artifact.id}`}
                  className="group relative flex items-start gap-3 overflow-hidden border border-line bg-ink-900/45 p-4 transition-colors hover:border-gold/35"
                >
                  <span className="pointer-events-none absolute -bottom-6 -right-6 w-[86px] opacity-60">
                    <ArtifactEmblem glyph={artifact.glyph} variant={variant} tone={tone} watermark />
                  </span>
                  <div className="relative h-11 w-11 shrink-0">
                    <ArtifactEmblem glyph={artifact.glyph} variant={variant} tone={tone} />
                  </div>
                  <div className="relative min-w-0">
                    <p className="text-[12.5px] text-parchment">{artifact.name}</p>
                    <p className="mt-1 text-[9px] tracking-[0.04em] text-faint">{artifact.rating}</p>
                    <ConfidenceBadge value={artifact.confidence} compact className="mt-2" />
                  </div>
                </a>
              );
            })}
          </div>
        </section>

        {/* METHOD STRIP */}
        <section className="border-t border-line py-12 md:py-16">
          <div className="grid gap-4 lg:grid-cols-3">
            <div className="surface p-6 lg:col-span-2">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <div className="flex items-center gap-3">
                    <span className="border border-gold/20 bg-gold/[0.045] px-1.5 py-0.5 font-latin text-[10px] tracking-[0.14em] text-gold/85">04</span>
                    <Eyebrow noRule>READING DISCIPLINE</Eyebrow>
                  </div>
                  <h2 className="mt-2 display-title text-[24px] text-parchment">分歧不是噪音，是地图。</h2>
                  <p className="mt-3 max-w-xl text-[12px] leading-[1.95] text-parchment-3">
                    本站把资料分成五级，把结论分成四种确认度。对不上的地方不抹平：天寿造中千与天地玄门唯一案例的冲突、人间界吞混沌又被比大小的结构性矛盾、非有无不朽首创归属的异文，都完整保留在本站。
                  </p>
                </div>
                <InkSignature className="hidden w-32 sm:block" />
              </div>
              <div className="mt-5 flex flex-wrap gap-2">
                {sourceTiers.map((tier) => (
                  <span key={tier.name} className="inline-flex items-center gap-1.5 border border-line px-2.5 py-1.5 text-[10px] text-parchment-3">
                    <span className={cn("h-1 w-1 rounded-full", tier.confidence === "confirmed" ? "bg-jade" : tier.confidence === "inferred" ? "bg-gold" : tier.confidence === "disputed" ? "bg-cinnabar" : "bg-[#8d99a8]")} />
                    {tier.name}
                  </span>
                ))}
              </div>
              <div className="mt-5 flex flex-wrap gap-3">
                <a href="#/sources" className="btn-ghost">
                  阅读考据说明 <Icon name="arrow-right" size={13} />
                </a>
                <a href="#/sources?tab=contradictions" className="group inline-flex items-center gap-2 px-1 text-[11.5px] text-cinnabar-2/90 hover:text-cinnabar-2">
                  查看 5 处异文与矛盾 <Icon name="arrow-up-right" size={12} />
                </a>
              </div>
            </div>

            <div className="surface flex flex-col p-6">
              <div className="flex items-center justify-between">
                <Eyebrow noRule>OPEN QUESTIONS</Eyebrow>
                <span className="numeral text-[26px] text-parchment">08</span>
              </div>
              <div className="mt-4 flex-1 space-y-2.5">
                {openQuestions.slice(0, 4).map((question) => (
                  <a key={question.index} href="#/sources?tab=questions" className="group flex items-start gap-2.5">
                    <span className="numeral pt-0.5 text-[9px] text-gold/55">{question.index}</span>
                    <span className="text-[11px] leading-[1.65] text-parchment-3 transition-colors group-hover:text-parchment">{question.title}</span>
                  </a>
                ))}
              </div>
              <ArrowLink href="#/sources?tab=questions" className="mt-5">全部待补问题 →</ArrowLink>
            </div>
          </div>

          <div className="mt-4 grid gap-3 sm:grid-cols-3">
            {closingCards.map((card) => (
              <a key={card.title} href={card.href} className="group flex items-center justify-between gap-4 border border-line bg-ink-900/40 px-4 py-4 transition-colors hover:border-gold/35">
                <div>
                  <p className="text-[10px] tracking-[0.08em] text-faint">{card.title}</p>
                  <p className="mt-1 text-[11.5px] text-parchment-3">{card.sub}</p>
                </div>
                <div className="text-right">
                  <p className="numeral text-[22px] leading-none text-gold-2">{card.value}</p>
                  <span className="mt-1 inline-block text-[8px] text-jade">{card.confidence === "confirmed" ? "已确认" : "参考"}</span>
                </div>
              </a>
            ))}
          </div>
        </section>

        <section className="border-t border-line py-12 md:py-16">
          <SectionHeading
            index="05"
            en="PORTRAIT GALLERY"
            title="馆藏人物，四幅立面"
            description="两幅原创人物概念图，两枚程序化篆纹徽记。面容保持克制或不出现，避免把同人想象误当成官方形象。"
            action={<ArrowLink href="#/characters">全部人物档案 →</ArrowLink>}
          />
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            {[
              { id: "guchensha", name: "古尘沙", sub: "终局 · 永远无敌", img: "images/sovereign.jpg", glyph: "尘", note: "从缚鸡之力到不可计算扩张率" },
              { id: "loubaiyue", name: "楼拜月", sub: "永界执掌者", img: "images/loubaiyue.jpg", glyph: "月", note: "百科排序中的第四高手候选" },
              { id: "gutaxian", name: "古踏仙", sub: "天符大帝", img: null, glyph: "仙", note: "止步永不朽 · 旧秩序" },
              { id: "tiandi", name: "天帝", sub: "天庭主宰", img: null, glyph: "帝", note: "天道的显现 / 分身" },
            ].map((figure, index) => (
              <a key={figure.id} href={`#/characters?focus=${figure.id}`} className="group relative overflow-hidden border border-line bg-ink-850 transition-all hover:-translate-y-1 hover:border-gold/40">
                <div className="relative aspect-[3/4] overflow-hidden">
                  {figure.img ? (
                    <img src={figure.img} alt={`${figure.name} 原创概念图`} loading="lazy" className="h-full w-full object-cover object-top opacity-80 transition-all duration-700 group-hover:scale-[1.04] group-hover:opacity-100" />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center bg-[radial-gradient(circle_at_50%_38%,rgba(201,169,106,0.14),rgba(8,11,9,0.98))]">
                      <ArtifactEmblem glyph={figure.glyph} variant={index === 2 ? "edict" : "throne"} tone={index === 2 ? "slate" : "gold"} className="h-[78%] w-[78%] opacity-90" />
                    </div>
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-ink-950 via-ink-950/25 to-transparent" />
                  <span className="numeral absolute left-3 top-3 border border-gold/25 bg-ink-950/55 px-1.5 py-1 text-[8px] text-gold-2 backdrop-blur-sm">0{index + 1}</span>
                  <div className="absolute inset-x-0 bottom-0 p-4">
                    <p className="display-title text-[20px] text-parchment">{figure.name}</p>
                    <p className="mt-1 text-[9px] tracking-[0.08em] text-gold/80">{figure.sub}</p>
                    <p className="mt-2 text-[9.5px] leading-[1.6] text-parchment-3/80">{figure.note}</p>
                  </div>
                </div>
              </a>
            ))}
          </div>
        </section>

        <section className="border-t border-line py-12 md:py-16">
          <SectionHeading
            index="06"
            en="ENTER THE ARCHIVE"
            title="四馆入口"
            description="如果你只有五分钟：先去世界结构钉住尺子，再去战力判定看主角终局。法宝与人物可以稍后慢慢读。"
          />
          <div className="grid gap-3 sm:grid-cols-2">
            {[
              { href: "#/world", title: "世界结构馆", en: "COSMOLOGY", img: "images/star-map.jpg", meta: "7 级阶梯 · 3 道断层", desc: "凡俗 ×1.0、微尘到中千 ×10⁶、大千断层与唯一真无限候选。" },
              { href: "#/cultivation", title: "修行陈列馆", en: "CULTIVATION", img: "images/ascension.jpg", meta: "4 重 · 36 变 · 10 层", desc: "从武夫到宗师，再到天尊、天元、天道；三十六变可逐条点开。" },
              { href: "#/artifacts", title: "法宝与灵物馆", en: "RELICS", img: "images/treasures.jpg", meta: "12 法宝 · 13 灵物", desc: "唯一整组天元级定级的无尽三十六宝，以及不给量级的龙符。" },
              { href: "#/power", title: "裁定室", en: "VERDICT", img: "images/human-realm.jpg", meta: "5 步推演 · 11 个数据点", desc: "古尘沙为何不是完成态真无限；被证伪的无限盒子表完整存档。" },
            ].map((entry) => (
              <a key={entry.href} href={entry.href} className="group relative flex min-h-[164px] overflow-hidden border border-line transition-all hover:border-gold/40">
                <img src={entry.img} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover opacity-35 transition-all duration-700 group-hover:scale-105 group-hover:opacity-50" />
                <span className="absolute inset-0 bg-gradient-to-r from-ink-950 via-ink-950/85 to-ink-950/25" />
                <div className="relative z-10 flex w-full flex-col justify-between p-5 sm:p-6">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="micro-label !text-gold/80">{entry.en}</p>
                      <p className="mt-1.5 display-title text-[20px] text-parchment">{entry.title}</p>
                    </div>
                    <span className="flex h-7 w-7 items-center justify-center border border-gold/25 text-gold-2 transition-colors group-hover:border-gold/55 group-hover:bg-gold/10">
                      <Icon name="arrow-up-right" size={12} />
                    </span>
                  </div>
                  <div className="mt-4 flex items-end justify-between gap-3">
                    <p className="max-w-[300px] text-[10px] leading-[1.75] text-parchment-3">{entry.desc}</p>
                    <span className="shrink-0 text-right text-[8.5px] tracking-[0.06em] text-gold/70">{entry.meta}</span>
                  </div>
                </div>
              </a>
            ))}
          </div>
        </section>

        <Divider label="继续向下，或按 ⌘K 搜索全站" className="pb-4" />
        <section className="border-t border-line py-12 md:py-16">
          <SectionHeading
            index="07"
            en="PLATE COLLECTION"
            title="全部插图"
            description="十张原创概念插画，全部随站点本地打包。点击任意一张查看大图与对应条目；插画只为氛围与记忆服务，不参与事实判定。"
            action={<span className="hidden text-[9px] tracking-[0.1em] text-faint sm:block">10 PLATES · 本地资源</span>}
          />
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 xl:grid-cols-4">
            {plates.map((plate, index) => (
              <button
                key={plate.src}
                type="button"
                onClick={() => setPlateIndex(index)}
                className="group relative overflow-hidden border border-line bg-ink-850 text-left transition-all hover:-translate-y-0.5 hover:border-gold/45"
              >
                <div className="relative aspect-[4/3] overflow-hidden">
                  <img
                    src={plate.src}
                    alt={plate.title}
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover opacity-75 transition-all duration-700 group-hover:scale-105 group-hover:opacity-100"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-ink-950/95 via-ink-950/20 to-transparent" />
                  <span className="numeral absolute left-2 top-2 border border-gold/25 bg-ink-950/60 px-1.5 py-0.5 text-[8px] text-gold-2 backdrop-blur-sm">
                    PL. {String(index + 1).padStart(2, "0")}
                  </span>
                  <span className="absolute bottom-2 right-2 flex h-5 w-5 items-center justify-center border border-gold/25 bg-ink-950/55 text-gold-2 opacity-0 backdrop-blur-sm transition-opacity group-hover:opacity-100">
                    <Icon name="arrow-up-right" size={10} />
                  </span>
                  <p className="absolute inset-x-2 bottom-2 pr-7 text-[10px] leading-[1.5] text-parchment">{plate.title}</p>
                </div>
              </button>
            ))}
          </div>
        </section>

        <section className="pb-14 pt-6">
          <div className="relative overflow-hidden border border-gold/20 bg-ink-900">
            <img src="images/world-ladder.jpg" alt="" className="absolute inset-0 h-full w-full object-cover opacity-35" loading="lazy" />
            <div className="absolute inset-0 bg-gradient-to-r from-ink-950 via-ink-950/85 to-ink-950/35" />
            <div className="relative z-10 max-w-[560px] px-6 py-9 sm:px-9 md:py-12">
              <div className="mb-2 flex items-center gap-3">
                <span className="border border-gold/25 bg-ink-950/50 px-1.5 py-0.5 font-latin text-[10px] tracking-[0.14em] text-gold/85">07</span>
                <Eyebrow noRule>SERIALIZED 2015 — 2018</Eyebrow>
              </div>
              <h2 className="mt-3 display-title text-[26px] leading-[1.35] text-parchment sm:text-[32px]">
                一个王朝的夺嫡故事，
                <br />
                最后写到多元宇宙。
              </h2>
              <p className="mt-4 text-[12px] leading-[1.95] text-parchment-3">
                {site.novel.words}、{site.novel.chapters}。但它真正迷人的地方不是“大”，而是始终在追问：谁有资格替众生制定规则？补天还是革天？成圣还是成龙？
              </p>
              <div className="mt-5 flex flex-wrap gap-2">
                <Tag tone="gold">{site.novel.genre}</Tag>
                <Tag>{site.novel.platform}</Tag>
                <Tag>{site.novel.serialized}</Tag>
                <Tag tone="jade">{site.novel.adaptation}</Tag>
              </div>
              <a href="#/chronicle" className="btn-primary mt-6">
                读剧情脉络 <Icon name="arrow-right" size={14} />
              </a>
            </div>
          </div>
        </section>
      </div>

      <DetailModal
        open={activePlate !== null}
        onClose={() => setPlateIndex(null)}
        eyebrow={`原创概念图 · PLATE ${String((plateIndex ?? 0) + 1).padStart(2, "0")}`}
        title={activePlate?.title ?? ""}
        subtitle={<span className="text-[10px] text-faint">图像不参与事实与战力判定</span>}
        footer={
          activePlate ? (
            <div className="flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => setPlateIndex((prev) => (prev === null ? 0 : (prev - 1 + plates.length) % plates.length))}
                className="inline-flex items-center gap-1.5 text-[10.5px] text-parchment-3 hover:text-gold-2"
              >
                <Icon name="chevron-right" size={12} className="rotate-180 text-gold/55" /> 上一张
              </button>
              <a href={activePlate.href} onClick={() => setPlateIndex(null)} className="inline-flex items-center gap-1.5 text-[10.5px] text-gold-2 hover:text-gold">
                查看对应条目 <Icon name="arrow-right" size={12} />
              </a>
              <button
                type="button"
                onClick={() => setPlateIndex((prev) => (prev === null ? 0 : (prev + 1) % plates.length))}
                className="inline-flex items-center gap-1.5 text-[10.5px] text-parchment-3 hover:text-gold-2"
              >
                下一张 <Icon name="chevron-right" size={12} className="text-gold/55" />
              </button>
            </div>
          ) : undefined
        }
      >
        {activePlate && (
          <div>
            <img src={activePlate.src} alt={activePlate.title} className="w-full border border-line object-cover" />
            <p className="mt-4 text-[12px] leading-[1.95] text-parchment-3">{activePlate.note}</p>
            <p className="mt-3 border-t border-line pt-3 text-[9.5px] leading-[1.8] text-faint">
              本站原创生成图像，非官方视觉设定。《龙符》相关名称与世界观版权归原作者及权利方所有。
            </p>
          </div>
        )}
      </DetailModal>
    </div>
  );
}
