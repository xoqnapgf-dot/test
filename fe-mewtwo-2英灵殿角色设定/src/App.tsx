import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { forms, navItems, principles, relics, skills } from "./data/character";
import { useStoredState } from "./hooks/useStoredState";
import { exportArchive } from "./utils/export";
import { Icon, Sigil } from "./components/Icon";
import { Sidebar } from "./components/Sidebar";
import { Hero } from "./components/Hero";
import { Overview } from "./components/Overview";
import { Philosophy } from "./components/Philosophy";
import { Forms } from "./components/Forms";
import { Abilities } from "./components/Abilities";
import { Relics } from "./components/Relics";
import { World } from "./components/World";
import { Simulation } from "./components/Simulation";
import { Modal } from "./components/Modal";

type SearchItem = {
  id: string;
  title: string;
  subtitle: string;
  section: string;
  icon: string;
  index?: number;
};
const searchItems: SearchItem[] = [
  ...forms.map((f, index) => ({
    id: f.id,
    title: `${f.name} · ${f.title}`,
    subtitle: `形态 ${f.roman} / ${f.essence}`,
    section: "forms",
    icon: "layers",
    index,
  })),
  ...skills.map((s) => ({
    id: s.id,
    title: s.name,
    subtitle: `${s.type} / ${s.description}`,
    section: "abilities",
    icon: s.icon,
  })),
  ...relics.map((r, index) => ({
    id: r.id,
    title: r.name,
    subtitle: `${r.type} / ${r.description}`,
    section: "relics",
    icon: r.icon,
    index,
  })),
  ...principles.map((p) => ({
    id: p.id,
    title: p.title,
    subtitle: `命格与哲学 / ${p.keyword}`,
    section: "philosophy",
    icon: "compass",
  })),
  {
    id: "world",
    title: "万象界",
    subtitle: "世界与敌我 / 未完成的规则之地",
    section: "world",
    icon: "globe",
  },
  {
    id: "simulation",
    title: "命途演算",
    subtitle: "三次选择，四种结局",
    section: "simulation",
    icon: "gitbranch",
  },
];

export default function App() {
  const [active, setActive] = useState("overview");
  const [visited, setVisited] = useStoredState<string[]>("guixu-visited", [
    "overview",
  ]);
  const [favorite, setFavorite] = useStoredState("guixu-favorite", false);
  const [selectedForm, setSelectedForm] = useState(4);
  const [currentForm, setCurrentForm] = useStoredState("guixu-current-form", 4);
  const [selectedRelic, setSelectedRelic] = useState(0);
  const [equipped, setEquipped] = useStoredState<string[]>("guixu-equipped", [
    "endless",
    "book",
  ]);
  const [selectedSkill, setSelectedSkill] = useState<string | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [reduceMotion, setReduceMotion] = useStoredState(
    "guixu-reduce-motion",
    false,
  );
  const [largeType, setLargeType] = useStoredState("guixu-large-type", false);
  const [toast, setToast] = useState("");
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [resetConfirm, setResetConfirm] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);

  const notify = useCallback((message: string) => {
    setToast(message);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(""), 3200);
  }, []);
  const closeSearch = useCallback(() => setSearchOpen(false), []);
  const closeSettings = useCallback(() => {
    setSettingsOpen(false);
    setResetConfirm(false);
  }, []);
  const navigate = useCallback(
    (id: string) => {
      setMobileOpen(false);
      if (id !== "top") {
        setActive(id);
        setVisited((v) => (v.includes(id) ? v : [...v, id]));
      }
      const el = document.getElementById(id);
      if (el)
        el.scrollIntoView({
          behavior: reduceMotion ? "instant" : "smooth",
          block: "start",
        });
      history.replaceState(null, "", `#${id}`);
    },
    [reduceMotion, setVisited],
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen((v) => !v);
      }
      if (e.key === "Escape") setMobileOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);
  useEffect(() => {
    document.documentElement.classList.toggle("reduce-motion", reduceMotion);
    document.documentElement.classList.toggle("large-type", largeType);
  }, [reduceMotion, largeType]);
  useEffect(() => {
    const hash = decodeURIComponent(location.hash.slice(1));
    if (hash)
      setTimeout(() => {
        document.getElementById(hash)?.scrollIntoView({ behavior: "instant" });
        if (navItems.some((n) => n.id === hash)) setActive(hash);
      }, 150);
    const onScroll = () => {
      const total = document.documentElement.scrollHeight - innerHeight;
      setScrollProgress(total > 0 ? (scrollY / total) * 100 : 0);
      let current = "overview";
      for (const n of navItems) {
        const el = document.getElementById(n.id);
        if (el && el.getBoundingClientRect().top <= 180) current = n.id;
      }
      setActive(current);
    };
    const onHash = () => {
      const id = decodeURIComponent(location.hash.slice(1));
      const el = document.getElementById(id);
      if (el) setTimeout(() => el.scrollIntoView({ behavior: "instant" }), 50);
    };
    window.addEventListener("hashchange", onHash);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("hashchange", onHash);
    };
  }, []);
  useEffect(() => {
    if (active !== "overview")
      setVisited((v) => (v.includes(active) ? v : [...v, active]));
  }, [active, setVisited]);
  useEffect(
    () => () => {
      if (toastTimer.current) clearTimeout(toastTimer.current);
    },
    [],
  );

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    return q
      ? searchItems
          .filter((i) => `${i.title} ${i.subtitle}`.toLowerCase().includes(q))
          .sort(
            (a, b) =>
              Number(b.title.toLowerCase() === q) -
              Number(a.title.toLowerCase() === q),
          )
          .slice(0, 12)
      : searchItems.filter((i) =>
          [
            "sovereign",
            "rift",
            "endless",
            "gift",
            "world",
            "simulation",
          ].includes(i.id),
        );
  }, [query]);
  const chooseResult = (item: SearchItem) => {
    if (item.section === "forms" && item.index !== undefined)
      setSelectedForm(item.index);
    if (item.section === "relics" && item.index !== undefined)
      setSelectedRelic(item.index);
    if (item.section === "abilities") setSelectedSkill(item.id);
    setSearchOpen(false);
    setQuery("");
    navigate(item.section);
  };
  const equip = (id: string) => {
    if (equipped.includes(id)) {
      setEquipped(equipped.filter((e) => e !== id));
      notify(`已卸下「${relics.find((r) => r.id === id)?.name}」`);
    } else if (equipped.length < 3) {
      setEquipped([...equipped, id]);
      notify(`已装备「${relics.find((r) => r.id === id)?.name}」`);
    } else notify("携带栏已满。请先卸下一件道具，再装备新道具。");
  };
  const reset = () => {
    setFavorite(false);
    setCurrentForm(4);
    setEquipped(["endless", "book"]);
    setVisited(["overview"]);
    setReduceMotion(false);
    setLargeType(false);
    try {
      localStorage.removeItem("guixu-fate-choices");
    } catch {}
    setResetConfirm(false);
    setSettingsOpen(false);
    notify("本地档案已重置。");
    window.location.reload();
  };

  return (
    <div className="app-shell">
      <Sidebar
        active={active}
        visited={visited}
        mobileOpen={mobileOpen}
        onClose={() => setMobileOpen(false)}
        onNavigate={navigate}
        onSettings={() => setSettingsOpen(true)}
        onExport={() => {
          exportArchive();
          notify("完整角色设定已导出为 Markdown。");
        }}
      />
      <div className="main-shell">
        <header className="topbar">
          <div className="breadcrumbs">
            <button
              className="mobile-menu icon-button"
              onClick={() => setMobileOpen(true)}
              aria-label="打开目录"
            >
              <Icon name="menu" />
            </button>
            <span>世界档案</span>
            <Icon name="chevronRight" size={13} />
            <span>角色</span>
            <Icon name="chevronRight" size={13} />
            <strong>归墟</strong>
            <span className="archive-badge">原创</span>
          </div>
          <div className="topbar-actions">
            <button
              className="search-trigger"
              aria-label="搜索档案"
              onClick={() => setSearchOpen(true)}
            >
              <Icon name="search" size={16} />
              <span>搜索档案</span>
              <kbd>⌘ K</kbd>
            </button>
            <div className="topbar-divider" />
            <button
              className={`favorite-button ${favorite ? "saved" : ""}`}
              aria-label={favorite ? "已收藏" : "收藏档案"}
              onClick={() => {
                setFavorite(!favorite);
                notify(favorite ? "已取消收藏。" : "归墟档案已收藏至本地。");
              }}
            >
              <Icon name="bookmark" size={17} />
              <span>{favorite ? "已收藏" : "收藏档案"}</span>
            </button>
            <button
              className="icon-button settings-trigger"
              onClick={() => setSettingsOpen(true)}
              aria-label="阅读设置"
            >
              <Icon name="settings" size={18} />
            </button>
          </div>
          <div
            className="reading-progress"
            style={{ width: `${scrollProgress}%` }}
          />
        </header>
        <main className="main-content">
          <Hero onNavigate={navigate} />
          <nav className="section-tabs" aria-label="章节快捷导航">
            <div>
              {navItems.map((n, i) => (
                <button
                  key={n.id}
                  className={active === n.id ? "active" : ""}
                  onClick={() => navigate(n.id)}
                >
                  <span>{String(i + 1).padStart(2, "0")}</span>
                  {["总览", "哲学", "形态", "神通", "道具", "世界", "命途"][i]}
                </button>
              ))}
            </div>
            <span className="tab-version">
              ARCHIVE v1.0 <i />
            </span>
          </nav>
          <Overview />
          <Philosophy />
          <Forms
            selected={selectedForm}
            onSelect={setSelectedForm}
            current={currentForm}
            onSetCurrent={(i) => {
              setCurrentForm(i);
              notify(`当前形态已切换为「${forms[i].name}」。`);
            }}
          />
          <Abilities
            selectedSkill={selectedSkill}
            onSelectSkill={setSelectedSkill}
          />
          <Relics
            selected={selectedRelic}
            onSelect={setSelectedRelic}
            equipped={equipped}
            onEquip={equip}
          />
          <World />
          <Simulation />
          <footer className="footer">
            <div>
              <Sigil size={29} />
              <span>
                归墟<span>这不是被注定的命。</span>
              </span>
            </div>
            <p>
              原创角色档案 · 设定版本 1.0
              <br />
              <small>所有力量、世界与数字均为虚构设定。</small>
            </p>
            <button className="text-button" onClick={() => navigate("top")}>
              返回顶部
              <Icon name="arrowUpRight" size={16} />
            </button>
          </footer>
        </main>
      </div>
      {searchOpen && (
        <Modal title="搜索档案" onClose={closeSearch}>
          <div className="search-input">
            <Icon name="search" size={20} />
            <input
              autoFocus
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="搜索形态、神通、道具或世界观…"
              aria-label="搜索档案内容"
            />
            <kbd>ESC</kbd>
          </div>
          <div className="search-results">
            <span className="eyebrow">
              {query ? `找到 ${results.length} 条档案` : "探索推荐"}
            </span>
            {results.length ? (
              results.map((item) => (
                <button key={item.id} onClick={() => chooseResult(item)}>
                  <div className="search-result-icon">
                    <Icon name={item.icon} size={20} />
                  </div>
                  <div>
                    <strong>{item.title}</strong>
                    <span>{item.subtitle}</span>
                  </div>
                  <Icon name="arrowUpRight" size={17} />
                </button>
              ))
            ) : (
              <div className="empty-search">
                <Icon name="search" size={32} />
                <h3>没有找到对应档案</h3>
                <p>试试「归虚」「无终」「命隙」或「自由」。</p>
              </div>
            )}
          </div>
        </Modal>
      )}
      {settingsOpen && (
        <Modal title="阅读设置" onClose={closeSettings}>
          <p className="modal-note">
            让档案以你喜欢的方式展开。设置仅保存在当前浏览器。
          </p>
          <div className="setting-row">
            <div>
              <strong>减弱动态效果</strong>
              <span>关闭背景动画与平滑滚动。</span>
            </div>
            <button
              className={`toggle ${reduceMotion ? "on" : ""}`}
              role="switch"
              aria-checked={reduceMotion}
              aria-label="减弱动态效果"
              onClick={() => setReduceMotion(!reduceMotion)}
            >
              <i />
            </button>
          </div>
          <div className="setting-row">
            <div>
              <strong>放大正文</strong>
              <span>让长篇设定更舒适地阅读。</span>
            </div>
            <button
              className={`toggle ${largeType ? "on" : ""}`}
              role="switch"
              aria-checked={largeType}
              aria-label="放大正文"
              onClick={() => setLargeType(!largeType)}
            >
              <i />
            </button>
          </div>
          <div className="settings-reset">
            <strong>本地档案</strong>
            <p>收藏、装备、形态与命途进度保存在此设备。</p>
            <button
              className="button button-outline button-small"
              onClick={() => (resetConfirm ? reset() : setResetConfirm(true))}
            >
              <Icon name="reset" size={15} />
              {resetConfirm ? "确认清除所有本地进度" : "重置本地进度"}
            </button>
          </div>
        </Modal>
      )}
      <div
        className={`toast ${toast ? "visible" : ""}`}
        role="status"
        aria-live="polite"
      >
        <Icon name="check" size={17} />
        <span>{toast}</span>
      </div>
    </div>
  );
}
