import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  CornerDownLeft,
  Menu,
  Search,
  X,
} from "lucide-react";
import {
  characters,
  concepts,
  connectionNodes,
  navSections,
  realms,
  relics,
  stages,
  systems,
  type Character,
  type NodeData,
  type Relation,
  type Relic,
} from "./data";

const sectionIds = [
  "top",
  "overview",
  "characters",
  "stages",
  "realms",
  "relics",
  "connections",
  "concepts",
  "about",
];

const kindLabels = { core: "总入口", subject: "人物节点", realm: "领域节点" };

const prefersReducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ---------- hooks ---------- */

function useReveal(dependency: string) {
  useEffect(() => {
    if (!("IntersectionObserver" in window)) {
      document.querySelectorAll(".reveal").forEach((element) => element.classList.add("is-visible"));
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.06, rootMargin: "0px 0px -30px 0px" },
    );
    document.querySelectorAll(".reveal:not(.is-visible)").forEach((element) => observer.observe(element));
    return () => observer.disconnect();
  }, [dependency]);
}

function useReadingPosition() {
  const [progress, setProgress] = useState(0);
  const [active, setActive] = useState("top");
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const y = window.scrollY;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      setProgress(max > 0 ? Math.min(100, Math.max(0, (y / max) * 100)) : 0);
      setScrolled(y > 30);
      let current = "top";
      sectionIds.forEach((id) => {
        const section = document.getElementById(id);
        if (section && section.getBoundingClientRect().top <= window.innerHeight * 0.36) current = id;
      });
      setActive(current);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      if (frame) cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  return { progress, active, scrolled };
}

function useHeroParallax(ref: React.RefObject<HTMLElement | null>) {
  useEffect(() => {
    const hero = ref.current;
    if (!hero || prefersReducedMotion() || !window.matchMedia("(pointer: fine)").matches) return;
    let frame = 0;
    let targetX = 0;
    let targetY = 0;
    let x = 0;
    let y = 0;
    const tick = () => {
      x += (targetX - x) * 0.08;
      y += (targetY - y) * 0.08;
      hero.style.setProperty("--px", x.toFixed(3));
      hero.style.setProperty("--py", y.toFixed(3));
      frame = Math.abs(targetX - x) + Math.abs(targetY - y) > 0.002 ? requestAnimationFrame(tick) : 0;
    };
    const onMove = (event: PointerEvent) => {
      const rect = hero.getBoundingClientRect();
      targetX = ((event.clientX - rect.left) / rect.width - 0.5) * 2;
      targetY = ((event.clientY - rect.top) / rect.height - 0.5) * 2;
      if (!frame) frame = requestAnimationFrame(tick);
    };
    const onLeave = () => {
      targetX = 0;
      targetY = 0;
      if (!frame) frame = requestAnimationFrame(tick);
    };
    hero.addEventListener("pointermove", onMove);
    hero.addEventListener("pointerleave", onLeave);
    return () => {
      hero.removeEventListener("pointermove", onMove);
      hero.removeEventListener("pointerleave", onLeave);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [ref]);
}

/* ---------- small components ---------- */

function CountUp({
  value,
  decimals = 0,
  pad = 0,
  prefix = "",
  suffix = "",
  duration = 1500,
}: {
  value: number;
  decimals?: number;
  pad?: number;
  prefix?: string;
  suffix?: string;
  duration?: number;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const [shown, setShown] = useState(prefersReducedMotion() ? value : 0);

  useEffect(() => {
    const node = ref.current;
    if (!node || prefersReducedMotion()) return;
    let frame = 0;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        const start = performance.now();
        const run = (now: number) => {
          const t = Math.min(1, (now - start) / duration);
          const eased = 1 - Math.pow(1 - t, 4);
          setShown(value * eased);
          if (t < 1) frame = requestAnimationFrame(run);
        };
        frame = requestAnimationFrame(run);
      },
      { threshold: 0.4 },
    );
    observer.observe(node);
    return () => {
      observer.disconnect();
      if (frame) cancelAnimationFrame(frame);
    };
  }, [value, duration]);

  const text = shown.toFixed(decimals).padStart(pad, "0");
  return (
    <span ref={ref}>
      {prefix}
      {text}
      {suffix}
    </span>
  );
}

function SectionHead({
  kicker,
  title,
  description,
  note,
}: {
  kicker: string;
  title: string;
  description: ReactNode;
  note?: string;
}) {
  return (
    <div className="section-heading reveal">
      <div>
        <span className="section-kicker">{kicker}</span>
        <h2>
          {title}
          <span className="heading-dot">.</span>
        </h2>
      </div>
      <div className="section-heading-side">
        <p>{description}</p>
        {note && <span className="media-note">{note}</span>}
      </div>
    </div>
  );
}

function RelicGlyph({ type }: { type: Relic["glyph"] }) {
  if (type === "lantern") {
    return (
      <svg viewBox="0 0 120 150" aria-hidden="true">
        <path d="M42 29h36M48 29V18c0-8 24-8 24 0v11" />
        <path d="M38 45h44v63H38zM32 108h56v13H32zM43 39h34v6H43z" />
        <path d="m60 58 11 18-11 18-11-18 11-18Z" />
        <path d="M46 121v7h28v-7M52 24h16M55 39v6M65 39v6" />
        <circle cx="60" cy="76" r="3" />
      </svg>
    );
  }
  if (type === "map") {
    return (
      <svg viewBox="0 0 120 150" aria-hidden="true">
        <path d="m24 41 28-11 25 11 20-9v82l-20 9-25-11-28 11V41Z" />
        <path d="M52 30v82M77 41v82M31 52h14M31 65h14M38 103h11M86 65h8M86 78h8" />
        <circle cx="63" cy="77" r="19" />
        <path d="m63 54 5 18 15 5-15 5-5 18-5-18-15-5 15-5 5-18Z" />
      </svg>
    );
  }
  if (type === "paper") {
    return (
      <svg viewBox="0 0 120 150" aria-hidden="true">
        <path d="M32 30h56v78H32zM32 113h56" />
        <path d="M44 47h30M44 57h22M44 76c9-14 18 13 27 0s7 6 12-2M40 121c8-4 13 4 20 0s13 4 20 0" />
        <path d="M75 28c13 2 19 10 17 21M84 39c5-2 8 1 9 5" />
        <circle cx="61" cy="90" r="2" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 120 150" aria-hidden="true">
      <path d="m43 27 27 8 11 48-9 39-34-11-7-45 12-39Z" />
      <path d="m51 42 18 4M48 58l28 6M44 78l22 5M43 96l19 4" />
      <path d="m65 112 10 7M36 42l-8-8M83 81l13-5" />
      <circle cx="60" cy="71" r="2" />
    </svg>
  );
}

function CharacterCard({ person, open }: { person: Character; open: () => void }) {
  return (
    <button
      className={`character-item character-${person.theme} reveal`}
      type="button"
      onClick={open}
      aria-label={`打开${person.name}档案`}
    >
      <div className="character-image-wrap">
        <img src={person.image} alt={`${person.name}的概念形象`} loading="lazy" />
        <span className="character-image-number">SUBJECT / {person.number}</span>
        <span className="character-image-mark">{person.sigil}</span>
        <span className="character-open">
          <ArrowUpRight size={22} strokeWidth={1.3} />
        </span>
      </div>
      <div className="character-copy">
        <div>
          <span className="character-role">{person.role}</span>
          <h3>{person.name}</h3>
          <span className="character-en">{person.en}</span>
        </div>
        <ArrowRight className="character-arrow" size={21} strokeWidth={1.2} />
      </div>
      <p>{person.short}</p>
      <span className="character-file">
        <span>档案 {person.number}</span>
        <span>{person.status}</span>
      </span>
    </button>
  );
}

function SignalPlate() {
  return (
    <div className="signal-plate" aria-hidden="true">
      <div className="signal-grid" />
      <div className="signal-wave">
        {Array.from({ length: 28 }, (_, index) => (
          <i key={index} style={{ animationDelay: `${(index % 7) * -0.35}s`, height: `${18 + ((index * 37) % 52)}%` }} />
        ))}
      </div>
      <div className="signal-readout">
        <span>NO IMAGE</span>
        <span>SIGNAL ONLY</span>
        <span className="signal-caret" />
      </div>
      <div className="signal-scan" />
    </div>
  );
}

type SearchItem = {
  id: string;
  group: string;
  title: string;
  en: string;
  meta: string;
  action: () => void;
};

/* ---------- app ---------- */

export default function App() {
  const [selected, setSelected] = useState<number | null>(null);
  const [query, setQuery] = useState("");
  const [selectedStage, setSelectedStage] = useState(0);
  const [openConcept, setOpenConcept] = useState<number | null>(0);
  const [openRealm, setOpenRealm] = useState<number | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedNode, setSelectedNode] = useState("core");
  const closeRef = useRef<HTMLButtonElement>(null);
  const heroRef = useRef<HTMLElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const searchButtonRef = useRef<HTMLButtonElement>(null);
  const searchDialogRef = useRef<HTMLDivElement>(null);
  const { progress, active, scrolled } = useReadingPosition();
  useReveal(query);
  useHeroParallax(heroRef);

  const filtered = useMemo(
    () =>
      characters.filter((item) =>
        `${item.name} ${item.en} ${item.role} ${item.short} ${item.territory}`
          .toLowerCase()
          .includes(query.trim().toLowerCase()),
      ),
    [query],
  );

  const activeCharacter = selected === null ? null : characters[selected];
  const activeStage = stages[selectedStage];
  const activeNode = connectionNodes.find((node) => node.id === selectedNode) ?? connectionNodes[0];

  const goTo = (id: string, before?: () => void) => {
    setSearchOpen(false);
    setMenuOpen(false);
    before?.();
    window.setTimeout(() => {
      document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 50);
  };

  const openSearch = () => {
    setMenuOpen(false);
    setSelected(null);
    setSearchQuery("");
    setSearchOpen(true);
  };

  const closeSearch = () => {
    setSearchOpen(false);
    window.setTimeout(() => searchButtonRef.current?.focus(), 20);
  };

  const openRelation = (relation: Relation) => {
    setSelected(null);
    if (relation.section === "realms") setOpenRealm(relation.index);
    if (relation.section === "concepts") setOpenConcept(relation.index);
    if (relation.section === "stages") setSelectedStage(relation.index);
    window.setTimeout(() => {
      document.getElementById(relation.section)?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 90);
  };

  const openNodeTarget = (node: NodeData) => {
    if (!node.target || node.index === undefined) {
      goTo("top");
      return;
    }
    if (node.target === "characters") setSelected(node.index);
    if (node.target === "realms") goTo("realms", () => setOpenRealm(node.index ?? null));
  };

  const searchIndex: SearchItem[] = [
    ...characters.map((person, index) => ({
      id: `subject-${person.id}`,
      group: "人物",
      title: person.name,
      en: person.en,
      meta: `${person.role} · ${person.origin}`,
      action: () => {
        setSearchOpen(false);
        setSelected(index);
      },
    })),
    ...stages.map((stage, index) => ({
      id: `stage-${stage.number}`,
      group: "阶段",
      title: `${stage.number} / ${stage.name}`,
      en: stage.en,
      meta: `${stage.tag} · ${stage.source}`,
      action: () => goTo("stages", () => setSelectedStage(index)),
    })),
    ...realms.map((realm, index) => ({
      id: `realm-${realm.number}`,
      group: "领域",
      title: realm.name,
      en: realm.en,
      meta: `${realm.tag} · ${realm.source}`,
      action: () => goTo("realms", () => setOpenRealm(index)),
    })),
    ...concepts.map((concept, index) => ({
      id: `concept-${concept.number}`,
      group: "概念",
      title: concept.name,
      en: concept.en,
      meta: `${concept.tag} · ${concept.source}`,
      action: () => goTo("concepts", () => setOpenConcept(index)),
    })),
    ...relics.map((relic) => ({
      id: `relic-${relic.number}`,
      group: "留存物",
      title: relic.name,
      en: relic.en,
      meta: `${relic.owner} · ${relic.medium}`,
      action: () => goTo("relics"),
    })),
  ];

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const searchHits = normalizedQuery
    ? searchIndex
        .filter((item) =>
          `${item.title} ${item.en} ${item.meta} ${item.group}`.toLowerCase().includes(normalizedQuery),
        )
        .slice(0, 10)
    : [];

  useEffect(() => {
    document.body.style.overflow = selected !== null || searchOpen || menuOpen ? "hidden" : "";
    if (selected !== null) closeRef.current?.focus();
    return () => {
      document.body.style.overflow = "";
    };
  }, [selected, searchOpen, menuOpen]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (selected === null) return;
      if (event.key === "Escape") setSelected(null);
      if (event.key === "ArrowRight") {
        setSelected((current) => (current === null ? null : (current + 1) % characters.length));
      }
      if (event.key === "ArrowLeft") {
        setSelected((current) =>
          current === null ? null : (current - 1 + characters.length) % characters.length,
        );
      }
      if (event.key === "Tab") {
        const buttons = Array.from(document.querySelectorAll<HTMLButtonElement>(".dossier button"));
        if (event.shiftKey && document.activeElement === buttons[0]) {
          event.preventDefault();
          buttons.at(-1)?.focus();
        } else if (!event.shiftKey && document.activeElement === buttons.at(-1)) {
          event.preventDefault();
          buttons[0]?.focus();
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [selected]);

  useEffect(() => {
    const onShortcut = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        openSearch();
        return;
      }
      const tag = (document.activeElement as HTMLElement | null)?.tagName;
      if (event.key === "/" && tag !== "INPUT" && tag !== "TEXTAREA") {
        event.preventDefault();
        openSearch();
      }
    };
    window.addEventListener("keydown", onShortcut);
    return () => window.removeEventListener("keydown", onShortcut);
  }, []);

  useEffect(() => {
    if (!searchOpen) return;
    const focusTimer = window.setTimeout(() => searchInputRef.current?.focus(), 60);
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") closeSearch();
      if (event.key === "Tab" && searchDialogRef.current) {
        const focusable = Array.from(
          searchDialogRef.current.querySelectorAll<HTMLElement>("input, button"),
        ).filter((node) => !node.hasAttribute("disabled"));
        const first = focusable[0];
        const last = focusable.at(-1);
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last?.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first?.focus();
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.clearTimeout(focusTimer);
      window.removeEventListener("keydown", onKey);
    };
  }, [searchOpen]);

  useEffect(() => {
    const onResize = () => {
      if (window.innerWidth > 880) setMenuOpen(false);
    };
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  const metrics = [
    { node: <CountUp value={12} pad={2} />, label: "原文阶段", note: "从星海到无限结合点，每段都有出处。" },
    { node: <CountUp value={4} pad={2} />, label: "视觉人物", note: "仅“引路人”之名直接取自原文署名。" },
    { node: <CountUp value={3} pad={2} />, label: "领域切片", note: "盒层、梦层与汇合点的图像化观察。" },
    {
      node: <CountUp value={5.6} decimals={1} prefix="≈" suffix="万" />,
      label: "原文总字符",
      note: "按随档保存的本地副本统计。",
    },
  ];

  const stageIndex = selectedStage;

  return (
    <div className="site-shell">
      <header className={`site-header ${scrolled ? "is-scrolled" : ""}`}>
        <a className="brand" href="#top" aria-label="神盒世界，返回顶部">
          <span className="brand-mark"><span /></span>
          <span className="brand-copy">
            <strong>神盒世界</strong>
            <small>The Box World Archive</small>
          </span>
        </a>
        <nav className={`site-nav ${menuOpen ? "nav-open" : ""}`} aria-label="主导航">
          {navSections.map((section, index) => (
            <a
              key={section.id}
              href={`#${section.id}`}
              className={active === section.id ? "active" : ""}
              onClick={() => setMenuOpen(false)}
            >
              <span>{section.label}</span>
              <small>{String(index + 1).padStart(2, "0")}</small>
            </a>
          ))}
          <div className="mobile-nav-foot">
            <button type="button" onClick={openSearch}><Search size={17} />检索全部档案</button>
            <a href="./source-world.txt" target="_blank" rel="noreferrer">原始文本 <ArrowUpRight size={14} /></a>
          </div>
        </nav>
        <div className="header-tools">
          <button
            className="search-trigger"
            type="button"
            ref={searchButtonRef}
            onClick={openSearch}
            aria-label="检索全部档案，快捷键 /"
          >
            <Search size={15} strokeWidth={1.5} />
            <span>检索</span>
            <kbd>/</kbd>
          </button>
          <span className="header-rule" />
          <span className="header-code">ARCHIVE / 001</span>
        </div>
        <button
          className="mobile-menu"
          type="button"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label={menuOpen ? "关闭菜单" : "打开菜单"}
          aria-expanded={menuOpen}
        >
          {menuOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
        <div className="reading-progress" aria-hidden="true"><span style={{ width: `${progress}%` }} /></div>
      </header>

      <nav className="side-rail" aria-label="章节索引">
        <a href="#top" className={active === "top" || active === "overview" ? "active" : ""}>
          <span>首页</span><i />
        </a>
        {navSections.map((section, index) => (
          <a key={section.id} href={`#${section.id}`} className={active === section.id || (section.id === "concepts" && active === "about") ? "active" : ""}>
            <span>{String(index + 1).padStart(2, "0")} {section.label}</span><i />
          </a>
        ))}
      </nav>

      <main>
        <section className="hero" id="top" aria-labelledby="hero-title" ref={heroRef}>
          <div className="hero-image" style={{ backgroundImage: "url('./images/hero.jpg')" }} />
          <div className="hero-shade" />
          <div className="hero-dust" aria-hidden="true">
            {Array.from({ length: 9 }, (_, index) => <i key={index} />)}
          </div>
          <span className="hero-rail" aria-hidden="true"><span>ARCHIVE 001</span><i /><span>NO FINAL PAGE</span></span>
          <div className="hero-content">
            <p className="overline hero-overline"><span className="gold-line" />一份关于无尽的观察档案</p>
            <h1 id="hero-title"><span>神盒</span><span>世界<span className="title-stop">.</span></span></h1>
            <p className="hero-en">The Box World <span>/</span> Archive of the Endless</p>
            <p className="hero-description">没有终点的世界，只有不断失效的边界。<br />翻开档案，从一扇门开始。</p>
            <a className="primary-link" href="#characters">
              <span>开启档案</span>
              <ArrowUpRight size={18} strokeWidth={1.5} />
            </a>
            <div className="hero-small-print">
              <span>非官方视觉档案</span><i /> <span>文本 / 本地副本</span><i /> <span>人物 / 二次演绎</span>
            </div>
          </div>
          <div className="hero-meta" aria-label="档案概览">
            <div><b>12</b><span>阶段</span></div><i />
            <div><b>04</b><span>档案</span></div><i />
            <div><b>03</b><span>领域</span></div><i />
            <div><b>∞</b><span>终点</span></div>
          </div>
          <a className="scroll-cue" href="#prologue"><span>向下探索</span><ArrowDown size={15} strokeWidth={1.4} /></a>
          <span className="hero-edge-text">The journey has no final page</span>
        </section>

        <section className="prologue" id="prologue">
          <span className="prologue-ornament" aria-hidden="true">∞</span>
          <div className="prologue-inner reveal">
            <span className="section-kicker">序章 / PROLOGUE</span>
            <p>“如果这个世界存在唯一的主题，<br />那就必然是<span>永无止境</span>。”</p>
            <div className="prologue-bottom">
              <span>引路人 · 致全体读者</span><span className="prologue-rule" /><span>原文摘录</span>
            </div>
          </div>
        </section>

        <section className="overview" id="overview">
          <div className="overview-inner reveal">
            <div className="overview-intro">
              <span className="section-kicker">总览 / AT A GLANCE</span>
              <h2>一份被反复打开的<br /><i>目录。</i></h2>
              <p>《旧神盒世界》不是一部角色小说，而是一份以“永无止境”为核心的抽象世界观目录。本站从原文中抽出十二个显性阶段、三个可被观看的领域，以及四个走在不同方向上的档案人物。</p>
              <p className="overview-boundary">所有原文摘句与阶段概括均标明出处；人物姓名、经历和留存物属于本站二次创作。不要把这里的编号当作原文的力量排名。</p>
              <a href="./source-world.txt" target="_blank" rel="noreferrer" className="text-link">打开随档保存的原始文本 <ArrowUpRight size={16} /></a>
            </div>
            <div className="overview-metrics">
              {metrics.map((metric, index) => (
                <article className="metric-card" key={metric.label}>
                  <span className="metric-index">0{index + 1}</span>
                  <strong>{metric.node}</strong>
                  <h3>{metric.label}</h3>
                  <p>{metric.note}</p>
                </article>
              ))}
            </div>
          </div>
          <div className="overview-foot reveal">
            <span>来源 / GitHub · zhishixuebao2026/testonly</span>
            <span>本地副本 / source-world.txt</span>
            <span>观看方式 / 人物 · 阶段 · 领域 · 概念</span>
          </div>
        </section>

        <section className="archive-section characters-section" id="characters">
          <SectionHead
            kicker="01 / THE SUBJECTS"
            title="人物档案"
            description={<>四个沿着不同方向行走的观察者。<br />他们是对原作世界观的视觉化演绎，并非原文既定角色。</>}
          />
          <div className="index-toolbar reveal">
            <span className="index-count">已收录 <b>{String(filtered.length).padStart(2, "0")}</b> 份档案</span>
            <label className="search-field">
              <Search size={16} strokeWidth={1.5} />
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="检索人物 / 领域"
                aria-label="检索人物或领域"
              />
              {query && <button type="button" onClick={() => setQuery("")} aria-label="清除搜索"><X size={15} /></button>}
            </label>
          </div>
          {filtered.length ? (
            <div className="character-grid">
              {filtered.map((person) => (
                <CharacterCard
                  key={person.id}
                  person={person}
                  open={() => setSelected(characters.indexOf(person))}
                />
              ))}
            </div>
          ) : (
            <div className="empty-state">
              <span>未检索到对应档案。</span>
              <button type="button" onClick={() => setQuery("")}>清除检索</button>
            </div>
          )}
        </section>

        <section className="strata-section" id="stages">
          <SectionHead
            kicker="02 / THE STRATA"
            title="阶段刻度"
            description={<>十二个被原文点名的阶段，不是十二级战力排行榜。<br />每一级都试图把上一级变成自己的底部。</>}
            note="阶段名与提要为本站概括，引文保留原文原句。"
          />
          <div className="strata-layout reveal">
            <div className="strata-view">
              <div className="strata-top">
                <span>STAGE RECORD / {activeStage.number}</span>
                <div className="strata-controls">
                  <button
                    type="button"
                    onClick={() => setSelectedStage((stageIndex - 1 + stages.length) % stages.length)}
                    aria-label="上一阶段"
                  ><ArrowLeft size={16} /></button>
                  <button
                    type="button"
                    onClick={() => setSelectedStage((stageIndex + 1) % stages.length)}
                    aria-label="下一阶段"
                  ><ArrowRight size={16} /></button>
                </div>
              </div>
              <div className="strata-body">
                <div className="strata-readout" key={activeStage.number} aria-live="polite">
                  <span className="strata-number">{activeStage.number}</span>
                  <span className="strata-en">{activeStage.en}</span>
                  <h3>{activeStage.name}</h3>
                  <span className="strata-tag">{activeStage.tag}</span>
                  <blockquote>“{activeStage.quote}”</blockquote>
                  <p>{activeStage.text}</p>
                </div>
                <div className="strata-column" role="group" aria-label="地层柱：十二阶段">
                  <span className="strata-column-cap">XII</span>
                  <div className="strata-bands">
                    {[...stages].reverse().map((stage, reverseIndex) => {
                      const index = stages.length - 1 - reverseIndex;
                      return (
                        <button
                          type="button"
                          key={stage.number}
                          className={`strata-band ${index === stageIndex ? "is-current" : ""} ${index < stageIndex ? "is-below" : ""}`}
                          style={{ flexGrow: 1 + index * 0.12 }}
                          onClick={() => setSelectedStage(index)}
                          aria-label={`第${stage.number}阶段 ${stage.name}`}
                          aria-pressed={index === stageIndex}
                        >
                          <span>{stage.number}</span>
                        </button>
                      );
                    })}
                  </div>
                  <span className="strata-column-cap">I</span>
                </div>
              </div>
              <div className="strata-foot"><span>出处 / {activeStage.source}</span><span>12 段中的第 {activeStage.number} 段</span></div>
            </div>
            <div className="strata-list" aria-label="阶段列表">
              {stages.map((stage, index) => (
                <button
                  className={`strata-item ${stageIndex === index ? "is-current" : ""}`}
                  type="button"
                  key={stage.number}
                  onClick={() => setSelectedStage(index)}
                  aria-pressed={stageIndex === index}
                >
                  <span className="strata-item-number">{stage.number}</span>
                  <span className="strata-item-name">{stage.name}</span>
                  <span className="strata-item-tag">{stage.tag}</span>
                  <ArrowUpRight className="strata-item-arrow" size={17} strokeWidth={1.3} />
                </button>
              ))}
            </div>
          </div>
          <p className="strata-note reveal"><span>注</span> 原文在十二阶段之后仍继续展开“阶段→世界群→神明→……”等更高结构；此处的停止只是阅读的停止，不是世界的停止。</p>
        </section>

        <section className="interlude" aria-label="原文摘录">
          <img src="./images/archive-room.jpg" alt="无尽档案阅览室的暖色长桌与向阴影深处延伸的目录抽屉" loading="lazy" />
          <div className="interlude-shade" />
          <span className="interlude-rail" aria-hidden="true">INTERLUDE / THE READING ROOM</span>
          <div className="interlude-content reveal">
            <span className="section-kicker">阅览室 / READER'S NOTE</span>
            <blockquote>“永远不要认为自己已经走到了‘终点’；永远都不要妄图站在真正的‘最顶端’。”</blockquote>
            <p>每一份档案都只是阅读者停留的一瞬。页面可以翻到底，目录没有。</p>
            <div className="interlude-source"><span>原文 · 后段</span><i /><span>此处为摘录</span></div>
          </div>
          <div className="interlude-caption"><span>PLATE / ARCHIVE ROOM</span><span>影像为本站创作的概念场景</span></div>
        </section>

        <section className="realms-section" id="realms">
          <SectionHead
            kicker="03 / THE REALMS"
            title="领域图鉴"
            description={<>所见之地并非地图的全部。<br />每一次抵达，只是另一种结构的入口。</>}
            note="场景影像为概念演绎，并非原文附图。"
          />
          <div className="realm-list">
            {realms.map((realm, index) => (
              <article className={`realm-entry reveal ${openRealm === index ? "realm-active" : ""}`} key={realm.name}>
                <button
                  className="realm-trigger"
                  type="button"
                  onClick={() => setOpenRealm(openRealm === index ? null : index)}
                  aria-expanded={openRealm === index}
                >
                  <img className="wipe" src={realm.image} alt={`${realm.name}的概念场景`} loading="lazy" style={{ objectPosition: realm.imagePosition }} />
                  <span className="realm-overlay" />
                  <span className="realm-number">FIELD / {realm.number}</span>
                  <span className="realm-tag">{realm.tag}</span>
                  <span className="realm-title">
                    <small>{realm.en}</small>
                    <strong>{realm.name}</strong>
                    <em>{realm.lead}</em>
                  </span>
                  <span className="realm-plus">{openRealm === index ? "−" : "+"}</span>
                </button>
                <div className="realm-detail" aria-hidden={openRealm !== index}>
                  <p>{realm.text}</p>
                  <span>取材 / {realm.source}</span>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="relics-section" id="relics">
          <SectionHead
            kicker="04 / THE RELICS"
            title="留存物档案"
            description={<>四件从人物档案中延伸出的叙事道具。<br />它们不是原文文物，而是观看这座档案的触媒。</>}
          />
          <figure className="relic-feature reveal">
            <img className="wipe" src="./images/relics.jpg" alt="深色石桌上并排陈列的灯、地图、纸页与黑玻璃碎片" loading="lazy" />
            <div className="relic-feature-overlay" />
            <figcaption>
              <span>PLATE / 01 · TABLE OF REMAINS</span>
              <span>四件留存物 · 影像为本站概念生成</span>
            </figcaption>
          </figure>
          <div className="relic-grid">
            {relics.map((relic, index) => (
              <article
                className={`relic-card relic-${relic.theme} reveal`}
                key={relic.number}
                style={{ transitionDelay: `${index * 80}ms` }}
              >
                <div className="relic-top"><span>{relic.number}</span><span>ARCHIVE PROP</span></div>
                <div className="relic-art">
                  <RelicGlyph type={relic.glyph} />
                  <span className="relic-scale" aria-hidden="true"><i /><i /><i /><i /><i /><i /><i /></span>
                </div>
                <h3>{relic.name}</h3>
                <span className="relic-en">{relic.en}</span>
                <p>{relic.note}</p>
                <div className="relic-foot">
                  <span className="relic-owner"><img src={relic.image} alt="" loading="lazy" />{relic.owner}<i>档案 {relic.ownerNumber}</i></span>
                  <span className="relic-medium">{relic.medium}</span>
                </div>
              </article>
            ))}
          </div>
          <p className="relic-disclaimer reveal">留存物、材质与观测记录均为本站叙事创作，不代表原文设定。影像是并存物体的概念示意，不按实物比例陈列。</p>
        </section>

        <section className="connections-section" id="connections">
          <SectionHead
            kicker="05 / THE CONNECTIONS"
            title="关系谱"
            description={<>人物、领域与入口不是一张等级表。<br />选中节点，读取它与档案的关联。</>}
            note="关联为本站编辑，用来帮助阅读，不代表原文唯一解释。"
          />
          <div className="constellation-shell reveal">
            <div className="constellation-board">
              <div className="constellation-canvas">
                <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
                  {connectionNodes.filter((node) => node.kind !== "core").map((node) => (
                    <line key={node.id} className={`link-primary ${selectedNode === node.id || selectedNode === "core" ? "is-lit" : ""}`} x1="50" y1="50" x2={node.x} y2={node.y} />
                  ))}
                  <line className="link-secondary" x1="86" y1="25" x2="50" y2="14" />
                  <line className="link-secondary" x1="84" y1="77" x2="27" y2="51" />
                  <line className="link-secondary" x1="14" y1="75" x2="27" y2="51" />
                  <line className="link-secondary" x1="12" y1="27" x2="73" y2="51" />
                  <circle className="orbit-ring" cx="50" cy="50" r="26" />
                  <circle className="orbit-ring orbit-outer" cx="50" cy="50" r="39" />
                </svg>
                <svg className="chart-ornament" viewBox="0 0 400 400" aria-hidden="true">
                  <g>
                    {Array.from({ length: 24 }, (_, index) => (
                      <line key={index} x1="200" y1="200" x2={200 + Math.cos((index * Math.PI) / 12) * 260} y2={200 + Math.sin((index * Math.PI) / 12) * 260} />
                    ))}
                    <circle cx="200" cy="200" r="118" />
                    <circle cx="200" cy="200" r="172" />
                    <circle cx="200" cy="200" r="236" />
                  </g>
                </svg>
                {connectionNodes.map((node) => (
                  <button
                    type="button"
                    key={node.id}
                    className={`c-node c-node-${node.kind} ${selectedNode === node.id ? "is-selected" : ""}`}
                    style={{ left: `${node.x}%`, top: `${node.y}%` }}
                    onClick={() => setSelectedNode(node.id)}
                    aria-pressed={selectedNode === node.id}
                    aria-label={`${kindLabels[node.kind]}：${node.label}`}
                  >
                    {node.image ? (
                      <span className="c-portrait" style={{ backgroundImage: `url('${node.image}')` }} />
                    ) : (
                      <span className="c-core"><span /></span>
                    )}
                    <span className="c-label">{node.label}</span>
                    <span className="c-en">{node.en}</span>
                  </button>
                ))}
              </div>
              <div className="node-mobile-list" aria-label="关系节点列表">
                {connectionNodes.map((node) => (
                  <button
                    type="button"
                    key={node.id}
                    className={`node-mobile ${selectedNode === node.id ? "is-selected" : ""}`}
                    onClick={() => setSelectedNode(node.id)}
                    aria-pressed={selectedNode === node.id}
                  >
                    {node.image ? <img src={node.image} alt="" loading="lazy" /> : <span className="node-core-dot" />}
                    <span><strong>{node.label}</strong><small>{node.en}</small></span>
                    <i>{kindLabels[node.kind]}</i>
                  </button>
                ))}
              </div>
            </div>
            <aside className="node-readout" aria-live="polite">
              <div className="readout-top">
                <span>NODE / {String(connectionNodes.findIndex((node) => node.id === activeNode.id) + 1).padStart(2, "0")}</span>
                <span>{kindLabels[activeNode.kind]}</span>
              </div>
              <div className="readout-main" key={activeNode.id}>
                <span className="readout-en">{activeNode.en}</span>
                <h3>{activeNode.label}</h3>
                <p>{activeNode.description}</p>
              </div>
              {activeNode.target && activeNode.index !== undefined ? (
                <button type="button" className="readout-action" onClick={() => openNodeTarget(activeNode)}>
                  <span>前往{activeNode.target === "characters" ? "人物档案" : "领域切片"}</span>
                  <ArrowUpRight size={18} strokeWidth={1.5} />
                </button>
              ) : (
                <button type="button" className="readout-action" onClick={() => goTo("prologue")}>
                  <span>回到序章</span><BookOpen size={17} strokeWidth={1.5} />
                </button>
              )}
            </aside>
          </div>
        </section>

        <section className="concepts-section" id="concepts">
          <SectionHead
            kicker="06 / THE IDEAS"
            title="概念索引"
            description={<>为不可穷尽之物留下几条注解。<br />这些定义也只是一时的坐标。</>}
          />
          <div className="concepts-layout">
            <aside className="concepts-aside reveal">
              <span className="aside-mark">Entries<br />I — VI</span>
              <p>六个反复出现的关键词。展开一条，读取它的原文语境与本站注解。</p>
              <span className="aside-note">顺序为本站编排，非力量排序。</span>
              <a href="./source-world.txt" target="_blank" rel="noreferrer">原文对照 <ArrowUpRight size={15} /></a>
            </aside>
            <div className="concept-list reveal">
              {concepts.map((concept, index) => (
                <div className={`concept-row ${openConcept === index ? "concept-active" : ""}`} key={concept.number}>
                  <button
                    type="button"
                    onClick={() => setOpenConcept(openConcept === index ? null : index)}
                    aria-expanded={openConcept === index}
                  >
                    <span className="concept-number">{concept.number}</span>
                    <span className="concept-name">{concept.name}</span>
                    <span className="concept-en">{concept.en}</span>
                    <span className="concept-symbol">{openConcept === index ? "−" : "+"}</span>
                  </button>
                  <div className="concept-detail" aria-hidden={openConcept !== index}>
                    <div className="concept-detail-inner">
                      <p>{concept.text}</p>
                      <span className="concept-tag">{concept.tag}</span>
                      <span className="concept-source">原文定位 / {concept.source}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div className="system-tail reveal">
            <div className="system-tail-head">
              <div><span className="section-kicker">索引残页 / SYSTEM TAIL</span><h3>原文在最后留下的六格编号</h3></div>
              <p>“0-0”至“0-4”分别指向五套体系；第六格“0-5”在原文中仍是设问。</p>
            </div>
            <div className="system-grid">
              {systems.map((system) => (
                <div className={`system-cell ${system.code === "0-5" ? "system-open" : ""}`} key={system.code}>
                  <span className="system-code">{system.code}</span>
                  <strong>{system.name}</strong>
                  <small>{system.en}</small>
                </div>
              ))}
            </div>
            <p className="system-foot">据原文末端整理 · “0-……”之后仍可继续命名，名称本身不构成终点。</p>
          </div>
        </section>

        <section className="closing" id="about">
          <img className="closing-bg" src="./images/archive-room.jpg" alt="" loading="lazy" />
          <div className="closing-overlay" />
          <div className="closing-inner reveal">
            <span className="section-kicker">档案附注 / ARCHIVIST&apos;S NOTE</span>
            <h2>这仅仅是个开始。<br /><i>也许连开始都算不上。</i></h2>
            <p>本档案以《旧神盒世界》原文中的结构与概念为依据，人物姓名、经历及影像为本站的二次创作。原作是一份抽象世界观目录，而非既定的角色故事；这里的每一页，也只是一种暂时的观看方式。</p>
            <div className="closing-actions">
              <a className="closing-primary" href="./source-world.txt" target="_blank" rel="noreferrer">
                打开完整原始文本 <ArrowUpRight size={17} />
              </a>
              <a className="closing-ghost" href="#top">从头翻阅 <ArrowLeft size={16} /></a>
            </div>
            <div className="closing-meta">
              <span>原始文本 / 本地副本</span><span>人物 / 非官方演绎</span><span>影像 / AI 概念生成</span>
            </div>
          </div>
          <div className="closing-seal" aria-hidden="true"><span>档案</span><small>NO END</small></div>
        </section>
      </main>

      <footer className="site-footer">
        <div className="footer-grid">
          <div className="footer-brand-block">
            <span className="footer-brand">神盒世界 <small>The Box World Archive</small></span>
            <p>一份关于无尽的非官方视觉化档案。原作文本版权归原作者所有，本站为非商业同人创作。</p>
          </div>
          <div className="footer-col">
            <span className="footer-label">目录 / INDEX</span>
            {navSections.map((section) => <a key={section.id} href={`#${section.id}`}>{section.label}</a>)}
          </div>
          <div className="footer-col">
            <span className="footer-label">原始 / SOURCE</span>
            <a href="./source-world.txt" target="_blank" rel="noreferrer">完整原文本地副本 ↗</a>
            <a href="https://github.com/zhishixuebao2026/testonly" target="_blank" rel="noreferrer">来源仓库 · GitHub ↗</a>
            <p>字体 / Noto Serif SC · Noto Sans SC · Cormorant Garamond · IBM Plex Mono<br />均为 OFL 许可，许可文本见 public/fonts。</p>
          </div>
          <div className="footer-col footer-colophon">
            <span className="footer-label">制作注记 / COLOPHON</span>
            <p>人物档案、留存物、阶段提要及影像概念均为本站整理与创作；原文摘句保留原句。所有影像、字体与文本随档保存，不依赖外链。</p>
          </div>
        </div>
        <div className="footer-base">
          <span>Non-commercial fan archive / 2026</span>
          <span>相对路径 · 离线可读</span>
          <a href="#top">返回顶部 ↑</a>
        </div>
      </footer>

      {activeCharacter && (
        <div
          className={`dossier dossier-${activeCharacter.theme}`}
          role="dialog"
          aria-modal="true"
          aria-label={`${activeCharacter.name}人物档案`}
          key={activeCharacter.id}
        >
          <div className="dossier-media">
            <img src={activeCharacter.image} alt={`${activeCharacter.name}的概念形象`} />
            <div className="dossier-media-shade" />
            <span className="dossier-ribbon">Non-canon · Visual interpretation · 神盒世界</span>
            <div className="dossier-seal" aria-hidden="true"><span>{activeCharacter.sigil}</span><small>视觉演绎</small></div>
            <div className="dossier-image-caption">
              <span>SUBJECT / {activeCharacter.number}</span>
              <span>VISUAL INTERPRETATION</span>
            </div>
          </div>
          <div className="dossier-body">
            <div className="dossier-top">
              <span className="dossier-file">神盒世界 / 人物档案 {activeCharacter.number}</span>
              <div className="dossier-pips" aria-label="切换人物档案">
                {characters.map((person, index) => (
                  <button
                    type="button"
                    key={person.id}
                    className={selected === index ? "active" : ""}
                    onClick={() => setSelected(index)}
                    aria-label={`切换至${person.name}档案`}
                    aria-pressed={selected === index}
                  />
                ))}
              </div>
              <button
                ref={closeRef}
                type="button"
                className="dossier-close"
                onClick={() => setSelected(null)}
                aria-label="关闭档案"
              >
                <X size={21} strokeWidth={1.4} /><span>关闭</span>
              </button>
            </div>
            <div className="dossier-content">
              <span className="dossier-eyebrow"><em>{activeCharacter.en}</em><span>/</span>{activeCharacter.role}</span>
              <h2>{activeCharacter.name}</h2>
              <p className="dossier-designation">{activeCharacter.designation}</p>
              <span className="dossier-motif">视觉母题 / {activeCharacter.motif}</span>
              <blockquote>“{activeCharacter.quote}”<cite>{activeCharacter.quoteSource}</cite></blockquote>
              <div className="dossier-divider" />
              <div className="dossier-meta">
                <div><span>活动领域</span><strong>{activeCharacter.territory}</strong></div>
                <div><span>档案状态</span><strong>{activeCharacter.status}</strong></div>
                <div><span>原文取材</span><strong>{activeCharacter.origin}</strong></div>
              </div>
              <div className="dossier-section"><span className="dossier-section-label">01 / 记录摘要</span><p>{activeCharacter.biography}</p></div>
              <figure className="dossier-plate">
                {activeCharacter.plate.image ? (
                  <img src={activeCharacter.plate.image} alt={activeCharacter.plate.caption} loading="lazy" style={{ objectPosition: activeCharacter.plate.position }} />
                ) : (
                  <SignalPlate />
                )}
                <figcaption>
                  <span>{activeCharacter.plate.caption}</span>
                  <p>{activeCharacter.plate.note}</p>
                </figcaption>
              </figure>
              <div className="dossier-section"><span className="dossier-section-label">02 / 可观测特征</span><p>{activeCharacter.ability}</p></div>
              <div className="dossier-section"><span className="dossier-section-label">03 / 边界与限制</span><p>{activeCharacter.limitation}</p></div>
              <div className="dossier-trace"><span>留存物</span><p>{activeCharacter.trace}</p></div>
              <div className="dossier-relations">
                <span className="dossier-section-label">04 / 关联坐标</span>
                <div>
                  {activeCharacter.relations.map((relation) => (
                    <button type="button" key={relation.label} onClick={() => openRelation(relation)}>
                      <span>{relation.label}</span><ArrowUpRight size={16} strokeWidth={1.4} />
                    </button>
                  ))}
                </div>
              </div>
              <p className="dossier-disclaimer">人物经历、视觉形象与留存物为依据原文概念创作的非官方演绎；原文摘句见引文出处。</p>
            </div>
            <div className="dossier-footer">
              <button type="button" onClick={() => setSelected((selected! - 1 + characters.length) % characters.length)}><ArrowLeft size={18} />上一档案</button>
              <div><span>{activeCharacter.number} / 04</span><small>← → 切换 · ESC 关闭</small></div>
              <button type="button" onClick={() => setSelected((selected! + 1) % characters.length)}>下一档案<ArrowRight size={18} /></button>
            </div>
          </div>
        </div>
      )}

      {searchOpen && (
        <div
          className="search-overlay"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) closeSearch();
          }}
        >
          <div className="search-dialog" role="dialog" aria-modal="true" aria-label="检索全部档案" ref={searchDialogRef}>
            <div className="search-head">
              <Search size={20} strokeWidth={1.4} />
              <input
                ref={searchInputRef}
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "Enter" && searchHits[0]) searchHits[0].action();
                }}
                placeholder="输入人物、阶段、领域、概念或留存物…"
                aria-label="检索全部档案"
              />
              <button type="button" className="search-close" onClick={closeSearch} aria-label="关闭检索"><X size={19} /></button>
            </div>
            <div className="search-body">
              {!normalizedQuery && (
                <div className="search-suggest">
                  <span>快速进入 / TRY</span>
                  <div>
                    {["引路人", "无限盒子", "叙事因子", "无量梦境", "「？」"].map((suggestion) => (
                      <button type="button" key={suggestion} onClick={() => setSearchQuery(suggestion)}>{suggestion}</button>
                    ))}
                  </div>
                  <p>也可以按 / 或 Ctrl / ⌘ + K 随时打开检索台。</p>
                </div>
              )}
              {normalizedQuery && !searchHits.length && (
                <div className="search-empty">
                  <span>NO RECORD / 未找到对应条目</span>
                  <p>试试“永恒之核”“梦”“结合点”或阶段编号“07”。</p>
                </div>
              )}
              {searchHits.length > 0 && (
                <div className="search-results">
                  <div className="search-results-head"><span>搜得 {searchHits.length} 条记录</span><span>Enter 打开首条</span></div>
                  {searchHits.map((item, index) => (
                    <button type="button" key={item.id} className="search-result" onClick={item.action}>
                      <span className="result-index">{String(index + 1).padStart(2, "0")}</span>
                      <span className="result-main"><strong>{item.title}</strong><small>{item.en}</small></span>
                      <span className="result-meta">{item.meta}</span>
                      <span className="result-kind">{item.group}</span>
                      <ArrowUpRight size={17} strokeWidth={1.4} />
                    </button>
                  ))}
                </div>
              )}
            </div>
            <div className="search-foot">
              <span><CornerDownLeft size={14} />ENTER 打开首条</span>
              <span>ESC 关闭</span>
              <span>人物 / 阶段 / 领域 / 概念 / 留存物</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
