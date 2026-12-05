import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { Appendix } from "@/components/Appendix";
import { Anomaly } from "@/components/Anomaly";
import { Containment } from "@/components/Containment";
import { Hero } from "@/components/Hero";
import { Icon } from "@/components/Icons";
import { Materials } from "@/components/Materials";
import { BloomOverlay, DocumentReader, SearchOverlay } from "@/components/Overlays";
import { Overview } from "@/components/Overview";
import { People } from "@/components/People";
import { SectionHead } from "@/components/Primitives";
import { Records } from "@/components/Records";
import { Sidebar } from "@/components/Sidebar";
import {
  documents,
  meta,
  navItems,
  type DossierDoc,
} from "@/data/dossier";
import {
  computeLux,
  formatLux,
  logTime,
  readout,
  siteDate,
  siteTime,
  type LightEvent,
  type PowerLines,
} from "@/lib/light";

const initialEvents: LightEvent[] = [
  { id: 3, time: "23:48:02", label: "系统自检完成", detail: "中心照度 84,200 lx · 无阴影事件", kind: "ok" },
  { id: 2, time: "23:47:59", label: "阴影体素重建", detail: "无影度 99.4% · 阈值 2 cm³", kind: "info" },
  { id: 1, time: "23:41:36", label: "三路电源在线", detail: "A / B / C 正常，ATS 待机", kind: "info" },
];

export default function App() {
  const [railOpen, setRailOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [docIndex, setDocIndex] = useState<number | null>(null);
  const [active, setActive] = useState("overview");
  const [progress, setProgress] = useState(0);
  const [clock, setClock] = useState(() => siteTime());
  const [date, setDate] = useState(() => siteDate());

  const [baseLux, setBaseLux] = useState(meta.nominalLux);
  const [lines, setLines] = useState<PowerLines>({ A: true, B: true, C: true });
  const [emergency, setEmergency] = useState(true);
  const [events, setEvents] = useState<LightEvent[]>(initialEvents);
  const [bloom, setBloom] = useState<{ open: boolean; source: "dark" | "shadow"; radius: number }>({
    open: false,
    source: "dark",
    radius: 0,
  });

  const eventId = useRef(4);
  const darkRef = useRef(false);

  const effectiveLux = useMemo(() => computeLux(baseLux, lines, emergency), [baseLux, lines, emergency]);
  const light = useMemo(() => readout(effectiveLux), [effectiveLux]);
  const currentNav = navItems.find((n) => n.id === active) ?? navItems[0];
  const currentDoc: DossierDoc | null = docIndex === null ? null : documents[docIndex];

  const addEvent = useCallback((label: string, detail: string, kind: LightEvent["kind"]) => {
    setEvents((prev) => [
      { id: eventId.current++, time: logTime(), label, detail, kind },
      ...prev,
    ].slice(0, 14));
  }, []);

  const navTo = useCallback((id: string) => {
    setRailOpen(false);
    window.setTimeout(() => {
      const el = document.getElementById(id);
      if (!el) return;
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      el.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
      setActive(id);
      try {
        window.history.replaceState(null, "", `#${id}`);
      } catch {
        /* file:// in some browsers refuses history writes; scrolling still works. */
      }
    }, 30);
  }, []);

  const restore = useCallback(() => {
    setBaseLux(meta.nominalLux);
    setLines({ A: true, B: true, C: true });
    setEmergency(true);
    darkRef.current = false;
    setBloom((b) => ({ ...b, open: false }));
    addEvent("照明恢复", "三路电源在线 · 中心照度恢复至 84,200 lx", "ok");
  }, [addEvent]);

  const closeBloom = useCallback(() => {
    setBloom((b) => ({ ...b, open: false }));
  }, []);

  const toggleLine = (id: keyof PowerLines) => {
    setLines((prev) => {
      const next = { ...prev, [id]: !prev[id] };
      const online = Number(next.A) + Number(next.B) + Number(next.C);
      if (online === 0) {
        addEvent("三路供电中断", "应急回路接管：4,000 lx；阴影检测继续运行", "warn");
      } else if (online === 1) {
        addEvent(`仅 ${id} 路在线`, "照明输出降至 62%；红灯预警，暂停进入作业", "warn");
      } else {
        addEvent(`${id} 路状态变更`, `${online} / 3 路在线；自动切换完成`, "info");
      }
      return next;
    });
  };

  const toggleEmergency = () => {
    setEmergency((prev) => {
      const next = !prev;
      addEvent("应急回路切换", next ? "独立电池接通 · 4,000 lx 保持" : "应急回路断开 · 进入最低照度", next ? "info" : "warn");
      return next;
    });
  };

  const triggerShadow = () => {
    addEvent("阴影积分越限", "模拟检测到 2.4 cm³ 局部暗域 · 估算白偿半径 27 m", "bad");
    setBloom({ open: true, source: "shadow", radius: 27 });
  };

  useEffect(() => {
    if (effectiveLux < 10) {
      if (!darkRef.current) {
        darkRef.current = true;
        setBloom({ open: true, source: "dark", radius: light.radius });
        addEvent(
          "照度低于阈值",
          `${formatLux(effectiveLux)} lx · 估算白化半径 ${light.radius} m · 模拟激活`,
          "bad"
        );
      }
    } else {
      darkRef.current = false;
    }
  }, [effectiveLux, light.radius, addEvent]);

  useEffect(() => {
    const t = window.setInterval(() => {
      setClock(siteTime());
      setDate(siteDate());
    }, 1000);
    return () => window.clearInterval(t);
  }, []);

  useEffect(() => {
    let ticking = false;
    const update = () => {
      ticking = false;
      const y = window.scrollY;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      setProgress(max > 0 ? Math.min(1, Math.max(0, y / max)) : 0);
      let next = navItems[0].id;
      for (const item of navItems) {
        const el = document.getElementById(item.id);
        if (!el) continue;
        if (el.getBoundingClientRect().top <= 150) next = item.id;
      }
      setActive((prev) => (prev === next ? prev : next));
    };
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  useEffect(() => {
    if (!window.location.hash) return;
    const id = window.location.hash.slice(1);
    if (!navItems.some((n) => n.id === id)) return;
    const t = window.setTimeout(() => {
      document.getElementById(id)?.scrollIntoView({ block: "start" });
    }, 300);
    return () => window.clearTimeout(t);
  }, []);

  const overlayOpen = searchOpen || docIndex !== null || bloom.open;
  useEffect(() => {
    if (!overlayOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [overlayOpen]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen(true);
        return;
      }
      if (e.key === "/" && !searchOpen && docIndex === null) {
        const t = e.target as HTMLElement | null;
        const typing = t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.isContentEditable);
        if (!typing) {
          e.preventDefault();
          setSearchOpen(true);
          return;
        }
      }
      if (e.key === "Escape") {
        if (bloom.open) closeBloom();
        else if (docIndex !== null) setDocIndex(null);
        else if (searchOpen) setSearchOpen(false);
        else if (railOpen) setRailOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [bloom.open, closeBloom, docIndex, railOpen, searchOpen]);

  const exportSummary = () => {
    const text = [
      `${meta.orgZh} ${meta.orgEn}`,
      `${meta.archiveName} · ${meta.dossier}`,
      `项目：${meta.itemZh} / ${meta.itemEn}（${meta.itemCode} · ${meta.codename}）`,
      `密级：${meta.clearance}（${meta.clearanceEn}）`,
      `归档：${meta.archived} · ${meta.revision}`,
      `现址：${meta.site}`,
      "",
      "摘要",
      "1944 年 11 月于法国阿登地区回收的单体生物样本（羽状物）。样本不属于任何已知生物纲目，在照度低于 10 lx 时将周围暗域转化为无方向、无阴影的白色介质。现行收容以 80,000 lx 以上的持续照明与三路独立供电为核心。",
      "",
      "三条红线",
      "1. 反向暗室：中心照度不得低于 80,000 lx。",
      "2. MK-IV：进入必须佩戴定制偏光护目镜，严禁裸眼直视激活态。",
      "3. 遮光即事故：严禁任何形式的物理遮盖或封闭黑暗容器。",
      "",
      `历史节点：${meta.foundDate} 阿登回收 → 1962 BEDTIME → 1974 取样禁令 → 1976 静默事件 → 1982 LLNL 分析 → 1991 现址 → 2026 第 14 版。`,
      "",
      `已数字化附件目录（${documents.length}/${meta.attachments}）`,
      ...documents.map((d) => `${d.no} ${d.date} ${d.title}（${d.kind}）`),
      "",
      "声明",
      "本摘要及整份档案为虚构创作。JCOA、SL-9、圣布朗丹修道院、全部人物、事件、测量与医学结论均不真实。部分地理与历史背景取自真实资料，仅用于叙事锚点。不可作为医学、安全或工程依据。",
      "",
      `HASH ${meta.hash}`,
    ].join("\n");
    const blob = new Blob([text], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "jcoa-044-dayfeather-summary.md";
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const printPage = async () => {
    const images = Array.from(document.images);
    images.forEach((image) => {
      image.loading = "eager";
    });
    await Promise.allSettled(
      images.map((image) => (image.complete && image.naturalWidth ? Promise.resolve() : image.decode()))
    );
    window.print();
  };

  return (
    <div className="archive">
      <a className="skip-link" href="#overview">
        跳到卷宗摘要
      </a>

      <div className="masthead" role="banner">
        <span>
          <i className="m-dot" aria-hidden="true" />
          <strong>JCOA INTERNAL ARCHIVE</strong>
        </span>
        <span className="m-warn">受限档案 · 请勿在照度低于 300 lx 的环境中阅读</span>
        <span className="m-sep" aria-hidden="true" />
        <span className="m-right">
          SL-9 · NELLIS / {date} {clock} PT
        </span>
      </div>

      <div className="shell">
        <div
          className={`rail-scrim ${railOpen ? "show" : ""}`}
          onClick={() => setRailOpen(false)}
          aria-hidden="true"
        />
        <Sidebar
          active={active}
          open={railOpen}
          onClose={() => setRailOpen(false)}
          onNav={navTo}
          light={light}
          onOpenConsole={() => navTo("containment")}
        />

        <div className="main">
          <header className="topbar">
            <button
              className="icon-btn menu-btn"
              type="button"
              onClick={() => setRailOpen(true)}
              aria-label="打开目录"
              aria-expanded={railOpen}
            >
              <Icon name="menu" size={18} />
            </button>
            <div className="crumb">
              <span>档案库</span>
              <span className="c-sep">/</span>
              <span className="c-hide">固定项目</span>
              <span className="c-sep c-hide">/</span>
              <b>{meta.itemCode}</b>
              <span className="c-sep">/</span>
              <span className="c-tag">{currentNav.num} {currentNav.label}</span>
            </div>
            <div className="top-actions">
              <span className="top-status" title="当前模拟照度">
                <i
                  className="status-dot"
                  style={{ background: light.tone === "ok" ? "var(--safe)" : "var(--signal)" }}
                />
                <span className="mono">{formatLux(light.lux)} lx</span>
              </span>
              <button
                className="top-search"
                type="button"
                onClick={() => setSearchOpen(true)}
                aria-label="搜索档案"
              >
                <Icon name="search" size={13} />
                <span>搜索档案</span>
                <kbd>⌘K</kbd>
              </button>
              <button className="icon-btn" type="button" onClick={printPage} aria-label="打印本卷宗">
                <Icon name="print" size={16} />
              </button>
              <div className="progress" style={{ "--p": progress } as CSSProperties} aria-hidden="true" />
            </div>
          </header>

          <main id="main">
            <div className="print-only print-head">
              <span className="mono">JCOA / INTERNAL ARCHIVE</span>
              <b>固定项目卷宗 JCOA-044 · 昼羽 / ALBEDO</b>
              <span className="mono">{meta.clearance} · {meta.revision} · {meta.archived}</span>
            </div>

            <Hero light={light} onNavigate={navTo} />
            <Overview onNavigate={navTo} />
            <Containment
              light={light}
              baseLux={baseLux}
              setBaseLux={setBaseLux}
              lines={lines}
              toggleLine={toggleLine}
              emergency={emergency}
              onToggleEmergency={toggleEmergency}
              events={events}
              onRestore={restore}
              onShadow={triggerShadow}
            />
            <Anomaly />
            <Materials />
            <Records onOpenDoc={(doc) => setDocIndex(documents.findIndex((d) => d.id === doc.id))} />
            <People />
            <Appendix onExport={exportSummary} onPrint={printPage} />

            <div className="section content print-only" aria-hidden="true">
              <SectionHead num="附" eyebrow="END OF PRINT COPY" title="图像与文本索引见电子副本" />
              <p className="prose">本打印副本省略全部交互控件与模拟器。完整档案请以电子副本阅读。</p>
            </div>
          </main>

          <footer className="site-foot">
            <div className="content">
              <div className="foot-top">
                <div className="foot-brand">
                  <div className="brand-mark" aria-hidden="true">
                    <span>光</span>
                  </div>
                  <div>
                    <h3>{meta.orgZh}</h3>
                    <div className="mono" style={{ fontSize: 7.5, letterSpacing: ".1em", color: "var(--subtle)", marginTop: 3 }}>
                      {meta.orgEn} · EST. 1946
                    </div>
                    <p>
                      固定项目卷宗 JCOA-044 / 昼羽。本页为电子阅读副本，不得替代现场作业令、工程图纸或医疗意见。
                    </p>
                    <div className="foot-meta" style={{ marginTop: 12 }}>
                      <span>REV. 14</span>
                      <span>·</span>
                      <span>{meta.archived}</span>
                      <span>·</span>
                      <span>{meta.clearanceEn}</span>
                    </div>
                  </div>
                </div>

                <div className="foot-col">
                  <h4>卷宗目录</h4>
                  <ul>
                    {navItems.slice(0, 4).map((n) => (
                      <li key={n.id}>
                        <button type="button" onClick={() => navTo(n.id)}>
                          {n.num} · {n.label}
                        </button>
                      </li>
                    ))}
                  </ul>
                  <h4 style={{ marginTop: 16 }}>证据与附录</h4>
                  <ul>
                    {navItems.slice(4).map((n) => (
                      <li key={n.id}>
                        <button type="button" onClick={() => navTo(n.id)}>
                          {n.num} · {n.label}
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="foot-col">
                  <h4>本页工具</h4>
                  <ul>
                    <li>
                      <button type="button" onClick={() => setSearchOpen(true)}>搜索档案 · ⌘K</button>
                    </li>
                    <li>
                      <button type="button" onClick={printPage}>打印本卷宗</button>
                    </li>
                    <li>
                      <button type="button" onClick={exportSummary}>导出摘要 · markdown</button>
                    </li>
                    <li>
                      <button type="button" onClick={() => navTo("containment")}>打开光照控制台</button>
                    </li>
                  </ul>
                  <h4 style={{ marginTop: 16 }}>档案标识</h4>
                  <div className="mono" style={{ fontSize: 7.5, lineHeight: 1.9, color: "var(--muted)", letterSpacing: ".06em" }}>
                    {meta.hash}
                    <br />
                    OFFLINE COPY · 044-14
                  </div>
                  <div className="barcode" style={{ width: 132, height: 22, marginTop: 9 }} aria-hidden="true" />
                </div>
              </div>

              <div className="foot-bottom">
                <p>
                  <b>虚构作品声明：</b>{meta.orgZh}、第 9 地下实验区、圣布朗丹修道院及全部人物、事件、测量与医学结论均为创作。
                  部分地理与历史背景取自真实资料，仅用作叙事锚点。本页不构成医学、安全或工程建议。
                </p>
                <div className="foot-actions">
                  <span className="mono" style={{ fontSize: 7, letterSpacing: ".06em", color: "var(--subtle)" }}>
                    SL-9 / 61 m BELOW
                  </span>
                  <button type="button" className="to-top" onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}>
                    <Icon name="up" size={11} /> 回到顶部
                  </button>
                </div>
              </div>
            </div>
          </footer>
        </div>
      </div>

      <SearchOverlay
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        onNavigate={navTo}
        onOpenDoc={(doc) => {
          setSearchOpen(false);
          setDocIndex(documents.findIndex((d) => d.id === doc.id));
        }}
      />
      {currentDoc ? (
        <DocumentReader
          doc={currentDoc}
          onClose={() => setDocIndex(null)}
          onPrev={() => setDocIndex((i) => (i === null ? i : (i - 1 + documents.length) % documents.length))}
          onNext={() => setDocIndex((i) => (i === null ? i : (i + 1) % documents.length))}
        />
      ) : null}
      <BloomOverlay
        open={bloom.open}
        source={bloom.source}
        radius={bloom.radius}
        light={light}
        onClose={closeBloom}
        onRestore={restore}
      />
    </div>
  );
}
