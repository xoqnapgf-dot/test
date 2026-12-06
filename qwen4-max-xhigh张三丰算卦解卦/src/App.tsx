import { useEffect, useMemo, useState } from "react";
import { flushSync } from "react-dom";
import {
  BEN_GUA,
  ZHI_GUA,
  LINES,
  METHOD,
  READING_STEPS,
  MAPPING,
  EVIDENCE,
  EVIDENCE_FILTERS,
  SOURCES,
  VERDICT,
  NAV_SECTIONS,
  type EvidenceCategory,
} from "./data";
import { HexagramFigure, HexagramPair } from "./components/Hexagram";
import { Icon, LogoMark } from "./components/Icons";

const MOVING = LINES.filter((l) => l.moving).map((l) => l.pos);
const TABLE_LINES = [...LINES].reverse();

type HexMode = "original" | "changed" | "pair";
type Toast = { msg: string; kind: "ok" | "err" } | null;

function buildMarkdown(): string {
  const rows = TABLE_LINES.map(
    (l) => `| ${l.name} | ${l.symbol} | ${l.attr}（${l.attrEn}） | ${l.state}（${l.stateEn}） | ${l.result} |`,
  ).join("\n");
  const steps = READING_STEPS.map(
    (s) =>
      `### ${s.no}、${s.title}\n\n${s.paragraphs.join("\n\n")}${s.quote ? `\n\n> ${s.quote}\n> ——${s.quoteSource}` : ""}`,
  ).join("\n\n");
  const mapping = MAPPING.map((m) => `- **${m.image}**：${m.tradition} → ${m.question}；不能推出${m.notEntailed}。`).join("\n");
  const evidence = EVIDENCE.map(
    (e) => `### ${e.title}\n\n出处：${e.source}\n\n> ${e.quote}\n\n${e.can}\n\n${e.cannot}\n\n按：${e.note}`,
  ).join("\n\n");
  const sources = SOURCES.map((s) => `- **${s.title}**（${s.meta}）。用途：${s.use}。${s.url}\n  按：${s.note}`).join("\n");
  return `# 爻问 · 张三丰真的成仙了吗？

> 所问：张三丰真的成仙了吗？
> 本卦：天风姤（44），二、四、上三爻动；之卦：水山蹇（39）。

## 一、卦象校验（爻序自下而上）

| 爻位 | 视觉符号 | 属性判定 | 动静状态 | 变爻结果 |
| --- | --- | --- | --- | --- |
${rows}

本卦二进制（初→上）：${BEN_GUA.bits.join(" ")}，巽下乾上，天风姤。
之卦二进制（初→上）：${ZHI_GUA.bits.join(" ")}，艮下坎上，水山蹇。

## 二、占法

${METHOD.quote}
——${METHOD.quoteSource}

${METHOD.quoteNote}

${METHOD.zhenHui}
——${METHOD.zhenHuiSource}

${METHOD.detail}

## 三、解卦

${steps}

### 卦意映射

${mapping}

## 四、史料对读

${evidence}

## 五、结论

**${VERDICT.headline}**

${VERDICT.lead}

可以说：
${VERDICT.canSay.map((x) => `- ${x}`).join("\n")}

不宜说：
${VERDICT.avoidSay.map((x) => `- ${x}`).join("\n")}

卦的提醒：
${VERDICT.reminder.map((x) => `- ${x}`).join("\n")}

${VERDICT.closing}

## 六、原文与出处

${sources}

---

本页为传统卦象解读与史料辨析，不构成历史定论；占筮不替代可核验证据。字体：Noto Serif SC／Noto Sans SC（OFL 1.1，中文子集内联）。
`;
}

function verdictText(): string {
  return [
    `所问：张三丰真的成仙了吗？（天风姤 44 之 水山蹇 39，二、四、上三爻动）`,
    `结论：${VERDICT.headline}`,
    VERDICT.lead,
    `可以说：\n${VERDICT.canSay.map((x) => `· ${x}`).join("\n")}`,
    `不宜说：\n${VERDICT.avoidSay.map((x) => `· ${x}`).join("\n")}`,
    `卦的提醒：\n${VERDICT.reminder.map((x) => `· ${x}`).join("\n")}`,
    VERDICT.closing,
  ].join("\n\n");
}

async function copyText(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    /* fall through */
  }
  try {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(ta);
    return ok;
  } catch {
    return false;
  }
}

function downloadText(filename: string, text: string) {
  const blob = new Blob([text], { type: "text/markdown;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  window.setTimeout(() => URL.revokeObjectURL(url), 1500);
}

function buildHexText(mode: HexMode): string {
  const head = `所问：张三丰真的成仙了吗？　本卦天风姤（44）二、四、上动，之水山蹇（39）。`;
  if (mode === "pair") {
    const rows = TABLE_LINES.map((l) => {
      const chg = l.changed === 1 ? "▇▇▇▇▇" : "▇▇ ▇▇";
      return `${l.name}　${l.symbol}　　${l.name}　${chg}`;
    }).join("\n");
    return `${head}\n\n本卦　天风姤 44　　　之卦　水山蹇 39\n${rows}\n\n（爻序自上而下书写，O 为老阳动爻。）`;
  }
  const rows = TABLE_LINES.map((l) => {
    const sym = mode === "original" ? l.symbol : l.changed === 1 ? "▇▇▇▇▇" : "▇▇ ▇▇";
    return `${l.name}　${sym}　${l.attr}　${l.state}　${mode === "original" ? l.result : l.changed === 1 ? "阳" : "阴"}`;
  }).join("\n");
  const title = mode === "original" ? "本卦　天风姤 44" : "之卦　水山蹇 39";
  return `${head}\n\n${title}\n${rows}`;
}

function SectionHead({ no, title, sub }: { no: string; title: string; sub: string }) {
  return (
    <div className="section-head" data-reveal>
      <span className="section-no" aria-hidden="true">
        {no}
      </span>
      <div>
        <h2>{title}</h2>
        <p>{sub}</p>
      </div>
    </div>
  );
}

function MiniLine({ yang, moving }: { yang: boolean; moving: boolean }) {
  return (
    <span className={`mini-line${moving ? " is-moving" : ""}`} aria-hidden="true">
      {yang ? <span className="mini-bar" /> : <><span className="mini-bar half" /><span className="mini-bar half" /></>}
      {moving && <span className="mini-o">O</span>}
    </span>
  );
}

function HeroBackdrop() {
  return (
    <div className="hero-backdrop" aria-hidden="true">
      <div className="hero-glow" />
      <svg className="hero-wind" viewBox="0 0 1200 520" preserveAspectRatio="none">
        <g className="wind-group">
          <path d="M-100 120 C 150 90, 300 150, 520 120 S 900 80, 1300 130" />
          <path d="M-100 190 C 200 160, 360 220, 600 185 S 950 150, 1300 200" />
          <path d="M-100 270 C 180 240, 340 300, 560 265 S 920 230, 1300 280" />
        </g>
        <g className="mountain-group">
          <path d="M0 470 L120 400 L210 440 L330 350 L450 430 L560 380 L700 460 L820 390 L940 450 L1060 400 L1200 470 L1200 520 L0 520 Z" />
          <path d="M0 500 L160 450 L300 490 L430 430 L600 500 L760 450 L900 495 L1050 455 L1200 500 L1200 520 L0 520 Z" />
        </g>
      </svg>
      <div className="hero-grain" />
      <span className="hero-watermark">姤</span>
    </div>
  );
}

function GuaCard({ gua, tone }: { gua: typeof BEN_GUA; tone: "cinnabar" | "jade" }) {
  return (
    <article className={`gua-card tone-${tone}`} data-reveal>
      <span className="gua-keyword" aria-hidden="true">
        {gua.keyword}
      </span>
      <div className="gua-card-top">
        <span className="gua-role">{gua.role}</span>
        <span className="gua-no">{gua.number}</span>
      </div>
      <h3>
        {gua.full}
        <small>
          {gua.lower}下{gua.upper}上 · {gua.lowerNature}与{gua.upperNature}
        </small>
      </h3>
      <blockquote className="gua-ci">{gua.guaCi}</blockquote>
      <p className="gua-xiang">象曰：{gua.xiang}</p>
    </article>
  );
}

export default function App() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [active, setActive] = useState("");
  const [scrolled, setScrolled] = useState(false);
  const [showTop, setShowTop] = useState(false);

  const [hexMode, setHexMode] = useState<HexMode>("pair");
  const [highlight, setHighlight] = useState(true);
  const [showLabels, setShowLabels] = useState(true);
  const [selectedPos, setSelectedPos] = useState<number | null>(2);
  const [methodOpen, setMethodOpen] = useState(false);

  const [filter, setFilter] = useState<EvidenceCategory | "all">("all");
  const [evidenceOpen, setEvidenceOpen] = useState<Set<string>>(() => new Set(["e1"]));
  const [sourcesOpen, setSourcesOpen] = useState<Set<string>>(() => new Set(["s4"]));
  const [toast, setToast] = useState<Toast>(null);

  const selected = LINES.find((l) => l.pos === selectedPos) ?? null;
  const filteredEvidence = useMemo(
    () => (filter === "all" ? EVIDENCE : EVIDENCE.filter((e) => e.category === filter)),
    [filter],
  );
  const counts = useMemo(() => {
    const c: Record<string, number> = { all: EVIDENCE.length };
    for (const e of EVIDENCE) c[e.category] = (c[e.category] ?? 0) + 1;
    return c;
  }, []);

  useEffect(() => {
    let raf = 0;
    const onScroll = () => {
      setScrolled(window.scrollY > 20);
      setShowTop(window.scrollY > 640);
      if (!raf) {
        raf = window.requestAnimationFrame(() => {
          raf = 0;
          const sy = Math.min(window.scrollY, 1000);
          document.documentElement.style.setProperty("--sy", String(sy));
        });
      }
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (raf) window.cancelAnimationFrame(raf);
    };
  }, []);

  useEffect(() => {
    const sections = ["top", ...NAV_SECTIONS.map((s) => s.id)]
      .map((id) => document.getElementById(id))
      .filter(Boolean) as HTMLElement[];
    const obs = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) setActive(e.target.id === "top" ? "" : e.target.id);
        }
      },
      { rootMargin: "-35% 0px -55% 0px", threshold: 0 },
    );
    sections.forEach((s) => obs.observe(s));
    return () => obs.disconnect();
  }, []);

  useEffect(() => {
    const els = Array.from(document.querySelectorAll<HTMLElement>("[data-reveal]"));
    if (
      window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
      !("IntersectionObserver" in window)
    ) {
      els.forEach((el) => el.classList.add("is-visible"));
      return;
    }
    const obs = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            e.target.classList.add("is-visible");
            obs.unobserve(e.target);
          }
        }
      },
      { threshold: 0.05, rootMargin: "0px 0px -6% 0px" },
    );
    els.forEach((el) => obs.observe(el));
    return () => obs.disconnect();
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 2600);
    return () => window.clearTimeout(t);
  }, [toast]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    const onResize = () => {
      if (window.innerWidth >= 900) setMenuOpen(false);
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("resize", onResize);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("resize", onResize);
    };
  }, []);

  const stepLine = (delta: number) => {
    const cur = selectedPos ?? 1;
    setSelectedPos(((cur - 1 + delta + 6) % 6) + 1);
  };
  const resetHex = () => {
    setHexMode("pair");
    setHighlight(true);
    setShowLabels(true);
    setSelectedPos(2);
  };
  const toggleSet = (set: Set<string>, id: string) => {
    const next = new Set(set);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    return next;
  };
  const handleCopy = async () => {
    const ok = await copyText(verdictText());
    setToast(ok ? { msg: "结论已复制到剪贴板", kind: "ok" } : { msg: "复制失败，请手动选择文字", kind: "err" });
  };
  const handleDownload = () => {
    downloadText("爻问-张三丰成仙了吗-姤之蹇.md", buildMarkdown());
    setToast({ msg: "卦读档案已开始下载（Markdown）", kind: "ok" });
  };
  const handleCopyHex = async () => {
    const ok = await copyText(buildHexText(hexMode));
    setToast(ok ? { msg: "卦象文本已复制", kind: "ok" } : { msg: "复制失败，请手动选择文字", kind: "err" });
  };
  const handleExportSvg = () => {
    const stage = document.querySelector(".hex-stage");
    if (!stage) return;
    const originals = Array.from(stage.querySelectorAll<SVGSVGElement>("svg.hex-figure"));
    if (!originals.length) return;
    const NS = "http://www.w3.org/2000/svg";
    const props = ["fill", "stroke", "stroke-width", "stroke-dasharray", "opacity", "fill-opacity", "stroke-opacity", "font-family", "font-size", "font-weight", "text-anchor", "dominant-baseline"];
    const pad = 28;
    const titleH = 46;
    const gap = 56;
    const clones = originals.map((orig) => {
      const clone = orig.cloneNode(true) as SVGSVGElement;
      const os = orig.querySelectorAll("*");
      const cs = clone.querySelectorAll("*");
      os.forEach((o, i) => {
        const st = getComputedStyle(o);
        const c = cs[i] as SVGElement;
        for (const p of props) c.setAttribute(p, st.getPropertyValue(p));
        c.removeAttribute("class");
        c.removeAttribute("tabindex");
      });
      clone.removeAttribute("class");
      clone.removeAttribute("style");
      clone.removeAttribute("tabindex");
      const vb = orig.viewBox.baseVal;
      return { clone, w: vb.width, h: vb.height };
    });
    const maxH = Math.max(...clones.map((c) => c.h));
    const totalW = pad * 2 + clones.reduce((s, c) => s + c.w, 0) + gap * (clones.length - 1);
    const totalH = pad * 2 + titleH + maxH;
    const outer = document.createElementNS(NS, "svg");
    outer.setAttribute("xmlns", NS);
    outer.setAttribute("width", String(totalW));
    outer.setAttribute("height", String(totalH));
    outer.setAttribute("viewBox", `0 0 ${totalW} ${totalH}`);
    const bg = document.createElementNS(NS, "rect");
    bg.setAttribute("width", String(totalW));
    bg.setAttribute("height", String(totalH));
    bg.setAttribute("fill", "#faf7ef");
    outer.appendChild(bg);
    const titles =
      hexMode === "pair"
        ? ["本卦　天风姤　44", "之卦　水山蹇　39"]
        : [hexMode === "original" ? "本卦　天风姤　44" : "之卦　水山蹇　39"];
    let x = pad;
    clones.forEach((c, i) => {
      const t = document.createElementNS(NS, "text");
      t.setAttribute("x", String(x + c.w / 2));
      t.setAttribute("y", String(pad + 22));
      t.setAttribute("text-anchor", "middle");
      t.setAttribute("font-family", "Noto Serif SC, Songti SC, serif");
      t.setAttribute("font-size", "17");
      t.setAttribute("fill", i === 0 && hexMode !== "changed" ? "#b5382d" : "#3f7a5e");
      t.textContent = titles[i] ?? "";
      outer.appendChild(t);
      c.clone.setAttribute("x", String(x));
      c.clone.setAttribute("y", String(pad + titleH));
      c.clone.setAttribute("width", String(c.w));
      c.clone.setAttribute("height", String(c.h));
      outer.appendChild(c.clone);
      if (i === 0 && clones.length > 1) {
        const arrow = document.createElementNS(NS, "text");
        arrow.setAttribute("x", String(x + c.w + gap / 2));
        arrow.setAttribute("y", String(pad + titleH + maxH / 2));
        arrow.setAttribute("text-anchor", "middle");
        arrow.setAttribute("font-size", "22");
        arrow.setAttribute("fill", "#a9823f");
        arrow.textContent = "→";
        outer.appendChild(arrow);
      }
      x += c.w + gap;
    });
    const xml = new XMLSerializer().serializeToString(outer);
    const blob = new Blob([xml], { type: "image/svg+xml;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `卦象-${hexMode === "pair" ? "姤之蹇" : hexMode === "original" ? "天风姤" : "水山蹇"}.svg`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.setTimeout(() => URL.revokeObjectURL(url), 1500);
    setToast({ msg: "当前卦象 SVG 已导出", kind: "ok" });
  };
  const expandForPrint = () => {
    flushSync(() => {
      setEvidenceOpen(new Set(EVIDENCE.map((e) => e.id)));
      setSourcesOpen(new Set(SOURCES.map((s) => s.id)));
      setMethodOpen(true);
      setHexMode("pair");
    });
    document.querySelectorAll("details").forEach((d) => {
      (d as HTMLDetailsElement).open = true;
    });
  };
  const handlePrint = () => {
    expandForPrint();
    window.setTimeout(() => window.print(), 120);
  };

  useEffect(() => {
    window.addEventListener("beforeprint", expandForPrint);
    return () => window.removeEventListener("beforeprint", expandForPrint);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="page">
      <a className="skip-link" href="#hexagram">
        跳到正文
      </a>

      <header className={`site-header no-print${scrolled ? " is-scrolled" : ""}`}>
        <div className="container header-inner">
          <a href="#top" className="brand" onClick={() => setMenuOpen(false)}>
            <LogoMark className="brand-mark" />
            <span className="brand-text">
              <strong>爻问</strong>
              <small>卦象 · 史料 · 边界</small>
            </span>
          </a>
          <nav className="nav-desktop" aria-label="页面目录">
            {NAV_SECTIONS.map((s) => (
              <a key={s.id} href={`#${s.id}`} className={active === s.id ? "is-active" : ""}>
                {s.label}
              </a>
            ))}
          </nav>
          <div className="header-actions">
            <button type="button" className="btn btn-ghost btn-sm" onClick={handleDownload}>
              <Icon name="download" />
              <span>下载卦读</span>
            </button>
            <button
              type="button"
              className="menu-btn"
              aria-expanded={menuOpen}
              aria-controls="mobile-menu"
              aria-label={menuOpen ? "关闭目录" : "打开目录"}
              onClick={() => setMenuOpen((v) => !v)}
            >
              <Icon name={menuOpen ? "close" : "menu"} />
            </button>
          </div>
        </div>
        <div id="mobile-menu" className={`mobile-menu${menuOpen ? " is-open" : ""}`} hidden={!menuOpen}>
          <nav aria-label="移动端目录">
            {NAV_SECTIONS.map((s) => (
              <a
                key={s.id}
                href={`#${s.id}`}
                className={active === s.id ? "is-active" : ""}
                onClick={() => setMenuOpen(false)}
              >
                {s.label}
              </a>
            ))}
          </nav>
          <div className="mobile-menu-actions">
            <button type="button" className="btn btn-paper btn-sm" onClick={handleDownload}>
              <Icon name="download" /> 下载卦读
            </button>
            <button type="button" className="btn btn-paper btn-sm" onClick={handlePrint}>
              <Icon name="print" /> 打印
            </button>
          </div>
        </div>
      </header>

      <main>
        {/* ─────────────  Hero  ───────────── */}
        <section id="top" className="hero">
          <HeroBackdrop />
          <div className="container hero-grid">
            <div className="hero-copy">
              <p className="eyebrow rise d1">
                <span className="seal-dot" aria-hidden="true" />
                卦读档案 · 第肆拾肆卦 · 姤之蹇
              </p>
              <h1 className="rise d2">
                仙事无凭，
                <br />
                <em>卦意有止。</em>
              </h1>
              <div className="question rise d3">
                <span className="question-label">所问</span>
                <p>张三丰真的成仙了吗？</p>
              </div>
              <p className="hero-lead rise d4">
                不能据此断言成仙。姤是“遇”，蹇是“止”；这一卦更像在提醒：遇见强说，先别急着奉为实。
                下面先校卦，再依三爻变占法解卦，最后用《明史》等史料把“信仰尊奉”与“可核史实”分开。
              </p>
              <div className="hero-meta rise d5">
                <span>
                  本卦 <b>天风姤 44</b>
                </span>
                <span>
                  动爻 <b>二 · 四 · 上</b>
                </span>
                <span>
                  之卦 <b>水山蹇 39</b>
                </span>
              </div>
              <div className="hero-cta rise d6 no-print">
                <a className="btn btn-cinnabar" href="#reading">
                  看解卦 <Icon name="arrow-right" />
                </a>
                <a className="btn btn-outline-paper" href="#sources">
                  核对原文
                </a>
              </div>
            </div>
            <div className="hero-card rise d4">
              <div className="hero-card-head">
                <span>卦象对照</span>
                <span className="hero-card-sub">爻序自下而上</span>
              </div>
              <HexagramPair
                originalBits={BEN_GUA.bits}
                changedBits={ZHI_GUA.bits}
                moving={MOVING}
                size="sm"
                tone="ink"
                pulse
              />
              <p className="hero-card-note">一阴初生，三阳动而变阴；由姤之蹇，遇而知止。</p>
              <div className="hero-legend">
                <span>
                  <i className="dot dot-moving" /> 朱砂 · 动爻
                </span>
                <span>
                  <i className="dot dot-changed" /> 青 · 变后之阴
                </span>
              </div>
            </div>
          </div>
        </section>

        <div className="stat-strip">
          <div className="container stat-grid">
            <div className="stat" data-reveal>
              <span className="stat-label">本卦</span>
              <span className="stat-value">44</span>
              <span className="stat-name">天风姤 · 巽下乾上</span>
            </div>
            <div className="stat" data-reveal>
              <span className="stat-label">动爻</span>
              <span className="stat-value">二·四·上</span>
              <span className="stat-name">老阳 O · 动而变阴</span>
            </div>
            <div className="stat" data-reveal>
              <span className="stat-label">之卦</span>
              <span className="stat-value">39</span>
              <span className="stat-name">水山蹇 · 艮下坎上</span>
            </div>
            <div className="stat" data-reveal>
              <span className="stat-label">占法</span>
              <span className="stat-value">三爻变</span>
              <span className="stat-name">本卦之卦卦辞合看</span>
            </div>
          </div>
        </div>

        {/* ─────────────  01 卦象校验  ───────────── */}
        <section id="hexagram" className="section">
          <div className="container">
            <SectionHead no="01" title="先校卦：自下而上，六画无误" sub="老阳 O 为动，阳变阴；少阳、少阴为静。点选任一爻，可查看爻辞与今释。" />
            <div className="hex-layout">
              <div className="hex-panel" data-reveal>
                <div className="hex-controls no-print">
                  <div className="segmented" role="group" aria-label="卦象视图">
                    {(
                      [
                        ["original", "本卦"],
                        ["changed", "之卦"],
                        ["pair", "对照"],
                      ] as [HexMode, string][]
                    ).map(([m, label]) => (
                      <button
                        key={m}
                        type="button"
                        className={hexMode === m ? "is-active" : ""}
                        aria-pressed={hexMode === m}
                        onClick={() => setHexMode(m)}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                  <button type="button" className="icon-btn" onClick={resetHex} title="重置视图" aria-label="重置视图">
                    <Icon name="reset" />
                  </button>
                </div>
                <div className="hex-controls hex-toggles no-print">
                  <label className="toggle">
                    <input type="checkbox" checked={highlight} onChange={(e) => setHighlight(e.target.checked)} />
                    <span className="toggle-track" aria-hidden="true" />
                    <span>动爻高亮</span>
                  </label>
                  <label className="toggle">
                    <input type="checkbox" checked={showLabels} onChange={(e) => setShowLabels(e.target.checked)} />
                    <span className="toggle-track" aria-hidden="true" />
                    <span>爻位标签</span>
                  </label>
                </div>
                <div className="hex-stage">
                  {hexMode === "pair" ? (
                    <HexagramPair
                      originalBits={BEN_GUA.bits}
                      changedBits={ZHI_GUA.bits}
                      moving={MOVING}
                      size="md"
                      tone="paper"
                      highlightMoving={highlight}
                      onSelect={setSelectedPos}
                      selectedPos={selectedPos}
                    />
                  ) : (
                    <div className="hex-single">
                      <p className="hex-single-title">
                        {hexMode === "original" ? "本卦 · 天风姤 44" : "之卦 · 水山蹇 39"}
                      </p>
                      <HexagramFigure
                        bits={hexMode === "original" ? BEN_GUA.bits : ZHI_GUA.bits}
                        variant={hexMode === "original" ? "original" : "changed"}
                        moving={MOVING}
                        size="lg"
                        showLabels={showLabels}
                        highlightMoving={highlight}
                        tone="paper"
                        label={hexMode === "original" ? "本卦天风姤六爻" : "之卦水山蹇六爻"}
                        onSelect={setSelectedPos}
                        selectedPos={selectedPos}
                      />
                    </div>
                  )}
                </div>
                <div className="binary-check">
                  <p className="binary-title">二进制校验（初 → 上，1 阳 0 阴）</p>
                  <div className="binary-row">
                    <span className="binary-label">本卦</span>
                    <span className="bits">
                      {BEN_GUA.bits.map((b, i) => (
                        <i key={i} className={b ? "bit yang" : "bit yin"}>
                          {b}
                        </i>
                      ))}
                    </span>
                    <span className="binary-result">巽下乾上 → 44 姤</span>
                  </div>
                  <div className="binary-row">
                    <span className="binary-label">之卦</span>
                    <span className="bits">
                      {ZHI_GUA.bits.map((b, i) => (
                        <i key={i} className={`${b ? "bit yang" : "bit yin"}${MOVING.includes(i + 1) ? " is-changed" : ""}`}>
                          {b}
                        </i>
                      ))}
                    </span>
                    <span className="binary-result">艮下坎上 → 39 蹇</span>
                  </div>
                </div>
                <div className="hex-export no-print">
                  <button type="button" className="btn btn-ghost btn-sm" onClick={handleCopyHex}>
                    <Icon name="copy" /> 复制卦象
                  </button>
                  <button type="button" className="btn btn-ghost btn-sm" onClick={handleExportSvg}>
                    <Icon name="download" /> 导出 SVG
                  </button>
                </div>
              </div>

              <div className="yao-table" data-reveal role="table" aria-label="六爻属性与变爻结果">
                <div className="yao-row yao-head" role="row">
                  <span role="columnheader">爻位</span>
                  <span role="columnheader">爻象</span>
                  <span role="columnheader">属性判定</span>
                  <span role="columnheader">动静状态</span>
                  <span role="columnheader">变爻结果</span>
                </div>
                {TABLE_LINES.map((l) => (
                  <button
                    key={l.pos}
                    type="button"
                    role="row"
                    className={`yao-row yao-body${selectedPos === l.pos ? " is-selected" : ""}${l.moving ? " is-moving" : ""}`}
                    onClick={() => setSelectedPos(l.pos)}
                    aria-pressed={selectedPos === l.pos}
                  >
                    <span className="yao-pos" role="cell">
                      <b>{l.name}</b>
                      <small>{l.yaoTitle}</small>
                    </span>
                    <span className="yao-symbol" role="cell">
                      <MiniLine yang={l.original === 1} moving={l.moving} />
                      <span className="sr-only">{l.symbol}</span>
                    </span>
                    <span className="yao-attr" role="cell">
                      {l.attr}
                      <small>{l.attrEn}</small>
                    </span>
                    <span className={`yao-state${l.moving ? " hot" : ""}`} role="cell">
                      {l.state}
                      <small>{l.stateEn}</small>
                    </span>
                    <span className="yao-result" role="cell">
                      {l.result}
                    </span>
                  </button>
                ))}
                <p className="yao-table-note">表中爻象按本卦绘制；“O”为老阳动爻标记。爻辞仅作旁参，不作主断。</p>
              </div>
            </div>

            <div className="yao-detail" data-reveal aria-live="polite">
              {selected ? (
                <>
                  <div className="yao-detail-head">
                    <div>
                      <span className={`pill${selected.moving ? " pill-moving" : ""}`}>
                        {selected.name} · {selected.yaoTitle}
                      </span>
                      <span className="yao-detail-attr">
                        {selected.attr}（{selected.attrEn}） · {selected.state}（{selected.stateEn}） · {selected.result}
                      </span>
                    </div>
                    <div className="yao-detail-nav no-print">
                      <button type="button" className="icon-btn" onClick={() => stepLine(-1)} aria-label="上一爻（向下）">
                        <Icon name="chevron-left" />
                      </button>
                      <button type="button" className="icon-btn" onClick={() => stepLine(1)} aria-label="下一爻（向上）">
                        <Icon name="chevron-right" />
                      </button>
                    </div>
                  </div>
                  <blockquote className="yao-quote">{selected.yaoText}</blockquote>
                  <p className="yao-gloss">{selected.gloss}</p>
                  <p className="yao-caveat">
                    本例三爻变，依朱熹法以两卦卦辞为主断；此爻辞只作旁参，帮助理解卦体，不单独据此断吉凶。
                  </p>
                </>
              ) : (
                <p className="yao-empty">点选左侧卦象或上表任一爻，查看爻辞与今释。</p>
              )}
            </div>
          </div>
        </section>

        {/* ─────────────  02 解卦  ───────────── */}
        <section id="reading" className="section section-tint">
          <div className="container">
            <SectionHead no="02" title="姤之蹇：从“遇”到“止”" sub="三爻动，取本卦、之卦卦辞合看；本卦为贞，之卦为悔。" />
            <div className="reading-layout">
              <aside className="reading-side">
                <GuaCard gua={BEN_GUA} tone="cinnabar" />
                <GuaCard gua={ZHI_GUA} tone="jade" />
                <div className="method-note" data-reveal>
                  <button
                    type="button"
                    className="method-toggle"
                    aria-expanded={methodOpen}
                    onClick={() => setMethodOpen((v) => !v)}
                  >
                    <span>占法细则与“前十／后十”争议</span>
                    <Icon name="chevron-down" className={methodOpen ? "rot" : ""} />
                  </button>
                  <div className="method-body" hidden={!methodOpen}>
                    <p>{METHOD.detail}</p>
                    <p className="method-small">{METHOD.quoteNote}</p>
                  </div>
                </div>
              </aside>
              <div className="reading-steps">
                {READING_STEPS.map((s) => (
                  <article key={s.no} className="step" data-reveal>
                    <div className="step-no" aria-hidden="true">
                      {s.no}
                    </div>
                    <div className="step-body">
                      <p className="step-kicker">{s.kicker}</p>
                      <h3>{s.title}</h3>
                      {s.paragraphs.map((p, i) => (
                        <p key={i}>{p}</p>
                      ))}
                      {s.quote && (
                        <blockquote className="step-quote">
                          <Icon name="quote" className="quote-icon" />
                          <p>{s.quote}</p>
                          <cite>——{s.quoteSource}</cite>
                        </blockquote>
                      )}
                    </div>
                  </article>
                ))}
              </div>
            </div>

            <div className="mapping" data-reveal>
              <div className="mapping-head">
                <h3>卦意映射：能说什么，不能推出什么</h3>
                <p>卦象是类比与提醒，不是对经验命题的证明。</p>
              </div>
              <div className="mapping-grid mapping-labels" aria-hidden="true">
                <span>卦象</span>
                <span>传统义</span>
                <span>对应本问</span>
                <span>不能推出</span>
              </div>
              {MAPPING.map((m) => (
                <div key={m.image} className="mapping-grid mapping-row">
                  <span className="m-image">{m.image}</span>
                  <span className="m-tradition">{m.tradition}</span>
                  <span className="m-question">{m.question}</span>
                  <span className="m-not">{m.notEntailed}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ─────────────  03 史料对读  ───────────── */}
        <section id="evidence" className="section">
          <div className="container">
            <SectionHead no="03" title="把“有传”与“成仙”分开" sub="文本存在、传说流传、制度尊奉，各自能证明什么，又不能证明什么。" />
            <div className="evidence-toolbar no-print" data-reveal>
              <div className="chips" role="group" aria-label="史料筛选">
                <Icon name="filter" className="chips-icon" />
                {EVIDENCE_FILTERS.map((f) => (
                  <button
                    key={f.key}
                    type="button"
                    className={`chip${filter === f.key ? " is-active" : ""}`}
                    aria-pressed={filter === f.key}
                    onClick={() => setFilter(f.key)}
                  >
                    {f.label}
                    <small>{counts[f.key] ?? 0}</small>
                  </button>
                ))}
              </div>
              <div className="evidence-tools">
                <span className="evidence-count">
                  共 {EVIDENCE.length} 条 · 当前 {filteredEvidence.length} 条
                </span>
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  onClick={() =>
                    setEvidenceOpen(
                      evidenceOpen.size === EVIDENCE.length ? new Set() : new Set(EVIDENCE.map((e) => e.id)),
                    )
                  }
                >
                  {evidenceOpen.size === EVIDENCE.length ? "全部收起" : "全部展开"}
                </button>
              </div>
            </div>
            <div className="evidence-grid" data-reveal>
              {filteredEvidence.map((e) => {
                const open = evidenceOpen.has(e.id);
                return (
                  <article key={e.id} className={`evidence-card cat-${e.category}${open ? " is-open" : ""}`}>
                    <button
                      type="button"
                      className="evidence-head"
                      aria-expanded={open}
                      onClick={() => setEvidenceOpen((s) => toggleSet(s, e.id))}
                    >
                      <span className="evidence-tag">{e.tag}</span>
                      <h3>{e.title}</h3>
                      <span className="evidence-source">{e.source}</span>
                      <Icon name="chevron-down" className={`evidence-chevron${open ? " rot" : ""}`} />
                    </button>
                    <div className="evidence-body" hidden={!open}>
                      <blockquote>{e.quote}</blockquote>
                      <p className="can">
                        <Icon name="check" /> {e.can}
                      </p>
                      <p className="cannot">
                        <Icon name="close" /> {e.cannot}
                      </p>
                      <p className="note">按：{e.note}</p>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        {/* ─────────────  04 结论  ───────────── */}
        <section id="verdict" className="section verdict-section">
          <div className="container">
            <div className="verdict-card" data-reveal>
              <span className="verdict-seal" aria-hidden="true">
                知止
              </span>
              <p className="eyebrow light">结论 · 姤之蹇</p>
              <h2>{VERDICT.headline}</h2>
              <p className="verdict-lead">{VERDICT.lead}</p>
              <div className="verdict-cols">
                <div className="verdict-col can-col">
                  <h3>
                    <Icon name="check" /> 可以说
                  </h3>
                  <ul>
                    {VERDICT.canSay.map((x) => (
                      <li key={x}>{x}</li>
                    ))}
                  </ul>
                </div>
                <div className="verdict-col avoid-col">
                  <h3>
                    <Icon name="close" /> 不宜说
                  </h3>
                  <ul>
                    {VERDICT.avoidSay.map((x) => (
                      <li key={x}>{x}</li>
                    ))}
                  </ul>
                </div>
                <div className="verdict-col remind-col">
                  <h3>
                    <Icon name="quote" /> 卦的提醒
                  </h3>
                  <ul>
                    {VERDICT.reminder.map((x) => (
                      <li key={x}>{x}</li>
                    ))}
                  </ul>
                </div>
              </div>
              <p className="verdict-closing">{VERDICT.closing}</p>
              <div className="verdict-actions no-print">
                <button type="button" className="btn btn-paper" onClick={handleCopy}>
                  <Icon name="copy" /> 复制结论
                </button>
                <button type="button" className="btn btn-paper" onClick={handleDownload}>
                  <Icon name="download" /> 下载卦读
                </button>
                <button type="button" className="btn btn-outline-paper" onClick={handlePrint}>
                  <Icon name="print" /> 打印存档
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* ─────────────  05 原文与出处  ───────────── */}
        <section id="sources" className="section section-tint">
          <div className="container">
            <SectionHead no="05" title="原文与出处" sub="引文均可展开核对；转引与异文处已标明，未核定者不作定论。" />
            <div className="sources-toolbar no-print" data-reveal>
              <span className="evidence-count">共 {SOURCES.length} 种文献</span>
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() =>
                  setSourcesOpen(sourcesOpen.size === SOURCES.length ? new Set() : new Set(SOURCES.map((s) => s.id)))
                }
              >
                {sourcesOpen.size === SOURCES.length ? "全部收起" : "全部展开"}
              </button>
            </div>
            <div className="sources-list" data-reveal>
              {SOURCES.map((s) => {
                const open = sourcesOpen.has(s.id);
                return (
                  <article key={s.id} className={`source-item${open ? " is-open" : ""}`}>
                    <button
                      type="button"
                      className="source-head"
                      aria-expanded={open}
                      onClick={() => setSourcesOpen((set) => toggleSet(set, s.id))}
                    >
                      <span className="source-id">{s.id.toUpperCase()}</span>
                      <span className="source-title">
                        <strong>{s.title}</strong>
                        <small>{s.meta}</small>
                      </span>
                      <Icon name="chevron-down" className={`source-chevron${open ? " rot" : ""}`} />
                    </button>
                    <div className="source-body" hidden={!open}>
                      <p className="source-use">用途：{s.use}</p>
                      <blockquote>{s.excerpt}</blockquote>
                      <p className="source-note">按：{s.note}</p>
                      <a className="source-link" href={s.url} target="_blank" rel="noreferrer noopener">
                        查看原文 <Icon name="external" />
                      </a>
                    </div>
                  </article>
                );
              })}
            </div>
            <p className="colophon" data-reveal>
              本页为传统卦象解读与史料辨析，不构成历史定论；占筮不替代可核验证据。古籍原文属公有领域，简体转写与标点为今人所加。
              页面字体为 Noto Serif SC／Noto Sans SC（OFL 1.1），按页面用字做中文子集并以 base64 内联；全部资源离线可用，无外链脚本、字体或图片。
            </p>
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <div className="container footer-inner">
          <div className="footer-brand">
            <LogoMark className="brand-mark" />
            <div>
              <strong>爻问</strong>
              <p>一次有边界的占问 · 姤之蹇</p>
            </div>
          </div>
          <div className="footer-links">
            <a href="./licenses/OFL-NotoSerifSC.txt">字体许可 · Noto Serif SC</a>
            <a href="./licenses/OFL-NotoSansSC.txt">字体许可 · Noto Sans SC</a>
            <a href="#top">回到顶部</a>
          </div>
        </div>
      </footer>

      <button
        type="button"
        className={`back-top no-print${showTop ? " is-visible" : ""}`}
        onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
        aria-label="回到顶部"
        tabIndex={showTop ? 0 : -1}
      >
        <Icon name="arrow-up" />
      </button>

      <div className={`toast${toast ? " is-visible" : ""}${toast?.kind === "err" ? " is-err" : ""}`} role="status" aria-live="polite">
        {toast && (
          <>
            <Icon name={toast.kind === "ok" ? "check" : "close"} />
            <span>{toast.msg}</span>
          </>
        )}
      </div>
    </div>
  );
}
