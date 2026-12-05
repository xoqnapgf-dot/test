import { useEffect, useRef, useState } from "react";
import {
  ArrowUp,
  ArrowUpRight,
  Library,
  Menu,
  Search,
  X,
} from "lucide-react";
import { useArchive } from "../lib/archive-context";
import { useArchiveClock, useLockBody, useScrolled } from "../lib/hooks";
import { useEffect as useEffectReact, useState as useStateReact } from "react";

export const navItems = [
  { id: "overture", num: "00", label: "总说", en: "OVERTURE" },
  { id: "dossiers", num: "01", label: "在册者", en: "DOSSIERS" },
  { id: "atlas", num: "02", label: "坐标", en: "ATLAS" },
  { id: "concepts", num: "03", label: "概念", en: "CONCEPTS" },
  { id: "relations", num: "04", label: "拓扑", en: "RELATIONS" },
  { id: "chronology", num: "05", label: "纪年", en: "CHRONOLOGY" },
  { id: "lab", num: "06", label: "实验", en: "THE LAB" },
];

export function AudioToggle({ className = "" }: { className?: string }) {
  const [playing, setPlaying] = useState(false);
  const contextRef = useRef<AudioContext | null>(null);
  const nodesRef = useRef<OscillatorNode[]>([]);
  const gainRef = useRef<GainNode | null>(null);

  useEffect(() => {
    return () => {
      nodesRef.current.forEach((node) => {
        try {
          node.stop();
        } catch {
          /* already stopped */
        }
      });
      contextRef.current?.close().catch(() => undefined);
    };
  }, []);

  const toggle = async () => {
    if (playing) {
      if (gainRef.current && contextRef.current) {
        const now = contextRef.current.currentTime;
        gainRef.current.gain.cancelScheduledValues(now);
        gainRef.current.gain.linearRampToValueAtTime(0.0001, now + 0.6);
        window.setTimeout(() => {
          nodesRef.current.forEach((node) => {
            try {
              node.stop();
            } catch {
              /* already stopped */
            }
          });
          nodesRef.current = [];
        }, 650);
      }
      setPlaying(false);
      return;
    }

    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = contextRef.current ?? new AudioCtx();
      contextRef.current = ctx;
      if (ctx.state === "suspended") await ctx.resume();

      const master = ctx.createGain();
      master.gain.setValueAtTime(0.0001, ctx.currentTime);
      master.gain.exponentialRampToValueAtTime(0.032, ctx.currentTime + 2.4);
      const filter = ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.value = 560;
      filter.Q.value = 0.8;
      master.connect(filter);
      filter.connect(ctx.destination);
      gainRef.current = master;

      const frequencies = [55, 82.41, 110, 164.81];
      nodesRef.current = frequencies.map((frequency, i) => {
        const oscillator = ctx.createOscillator();
        oscillator.type = i % 2 ? "triangle" : "sine";
        oscillator.frequency.value = frequency;
        oscillator.detune.value = i % 2 ? 4 : -5;
        const voiceGain = ctx.createGain();
        voiceGain.gain.value = i === 3 ? 0.08 : 0.18;
        const lfo = ctx.createOscillator();
        lfo.frequency.value = 0.06 + i * 0.017;
        const lfoGain = ctx.createGain();
        lfoGain.gain.value = 0.04;
        lfo.connect(lfoGain);
        lfoGain.connect(voiceGain.gain);
        lfo.start();
        oscillator.connect(voiceGain);
        voiceGain.connect(master);
        oscillator.start();
        return oscillator;
      });
      setPlaying(true);
    } catch {
      setPlaying(false);
    }
  };

  return (
    <button
      type="button"
      className={`audio-toggle ${playing ? "is-playing" : ""} ${className}`}
      onClick={toggle}
      aria-pressed={playing}
      aria-label={playing ? "关闭档案声场" : "开启档案声场"}
      title={playing ? "关闭档案声场" : "开启档案声场"}
    >
      <span className="audio-bars" aria-hidden="true">
        <i />
        <i />
        <i />
      </span>
      <span>{playing ? "声场开" : "声场关"}</span>
    </button>
  );
}

function Topbar() {
  const { openPalette, setMenuOpen, goSection, navigate } = useArchive();
  const scrolled = useScrolled(26);
  const now = useArchiveClock();

  const openHome = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
    navigate("/");
  };

  return (
    <header className={`topbar ${scrolled ? "is-scrolled" : ""}`}>
      <button className="brand" onClick={openHome} aria-label="返回花园档案首页">
        <span className="brand-mark" aria-hidden="true">G</span>
        <span className="brand-word">
          <strong>花园档案</strong>
          <span>THE GARDEN DOSSIER</span>
        </span>
      </button>

      <div className="topbar-meta" aria-hidden="true">
        <span className="dot" />
        <span>ARCHIVE 001—046</span>
        <span className="meta-hide">FOND: MOZHE</span>
        <span className="meta-hide">
          {String(now.getHours()).padStart(2, "0")}:
          {String(now.getMinutes()).padStart(2, "0")} CST
        </span>
      </div>

      <div className="topbar-actions">
        <button className="search-trigger" onClick={openPalette} aria-label="搜索档案">
          <Search size={13} strokeWidth={1.5} aria-hidden="true" />
          <span className="search-label">检索档案</span>
          <kbd aria-hidden="true">⌘K</kbd>
        </button>
        <button
          className="icon-btn"
          onClick={() => goSection("dossiers")}
          aria-label="前往在册者目录"
        >
          <Library size={14} strokeWidth={1.4} aria-hidden="true" />
        </button>
        <button
          className="icon-btn topbar-menu"
          onClick={() => setMenuOpen(true)}
          aria-label="打开档案目录"
        >
          <Menu size={15} strokeWidth={1.4} aria-hidden="true" />
        </button>
      </div>
    </header>
  );
}

function SideRail() {
  const { goSection } = useArchive();
  const [current, setCurrent] = useState("hero");

  useEffect(() => {
    const sections = ["hero", ...navItems.map((item) => item.id)]
      .map((id) => document.getElementById(id))
      .filter((node): node is HTMLElement => Boolean(node));
    if (!sections.length || !("IntersectionObserver" in window)) return;
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (visible) setCurrent(visible.target.id);
      },
      { rootMargin: "-35% 0px -55% 0px", threshold: [0, 0.2, 0.6] }
    );
    sections.forEach((node) => observer.observe(node));
    return () => observer.disconnect();
  }, []);

  return (
    <aside className="side-rail is-visible" aria-label="档案章节索引">
      <div className="rail-inner">
        <span className="rail-status">PRIVATE COLLECTION</span>
        <div className="rail-rule" />
        <nav className="rail-nav" aria-label="章节导航">
          {navItems.map((item) => (
            <button
              key={item.id}
              className={`rail-link ${current === item.id ? "is-current" : ""}`}
              onClick={() => goSection(item.id)}
              aria-label={`${item.num} ${item.label}`}
              aria-current={current === item.id ? "true" : undefined}
            >
              <span>{item.label}</span>
              <small>{item.num}</small>
            </button>
          ))}
        </nav>
        <div className="rail-foot">
          <AudioToggle />
          <div className="rail-rule" />
          <span className="rail-status">ACCESS ∞ / 2026</span>
        </div>
      </div>
    </aside>
  );
}

function MobileMenu() {
  const { menuOpen, setMenuOpen, goSection, openPalette } = useArchive();
  useLockBody(menuOpen);

  useEffect(() => {
    if (!menuOpen) return;
    const onEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", onEscape);
    return () => window.removeEventListener("keydown", onEscape);
  }, [menuOpen, setMenuOpen]);

  if (!menuOpen) return null;

  return (
    <div className="menu-layer" role="dialog" aria-modal="true" aria-label="移动端档案目录">
      <div className="mobile-menu-head">
        <span className="mono" style={{ color: "var(--gold)" }}>
          INDEX / 档案目录
        </span>
        <button
          className="icon-btn"
          onClick={() => setMenuOpen(false)}
          aria-label="关闭目录"
        >
          <X size={16} strokeWidth={1.4} />
        </button>
      </div>
      <nav className="mobile-nav" aria-label="移动端章节导航">
        <button className="mobile-nav-link" onClick={() => goSection("hero")}>
          <span className="num">—</span>
          <span className="name">档案封面</span>
          <span className="en">COVER</span>
        </button>
        {navItems.map((item) => (
          <button
            key={item.id}
            className="mobile-nav-link"
            onClick={() => goSection(item.id)}
          >
            <span className="num">{item.num}</span>
            <span className="name">{item.label}</span>
            <span className="en">
              {item.en} <ArrowUpRight size={10} aria-hidden="true" />
            </span>
          </button>
        ))}
      </nav>
      <div className="mobile-menu-foot">
        <div>
          <div>THE GARDEN DOSSIER</div>
          <div style={{ opacity: 0.55, marginTop: 4 }}>FICTIONAL ARCHIVE · 2026</div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 8 }}>
          <button onClick={openPalette}>⌕ 检索</button>
          <AudioToggle />
        </div>
      </div>
    </div>
  );
}

function ReadingProgress() {
  const [progress, setProgress] = useStateReact(0);

  useEffectReact(() => {
    let frame = 0;
    const update = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      setProgress(max > 0 ? Math.min(100, (window.scrollY / max) * 100) : 0);
    };
    const onScroll = () => {
      if (frame) return;
      frame = window.requestAnimationFrame(() => {
        update();
        frame = 0;
      });
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", update);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <div className="read-progress" aria-hidden="true">
      <span style={{ transform: `scaleX(${progress / 100})` }} />
    </div>
  );
}

function BackToTop() {
  const visible = useScrolled(720);
  return (
    <button
      className={`back-top ${visible ? "is-visible" : ""}`}
      onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
      aria-label="回到档案封面"
      tabIndex={visible ? 0 : -1}
    >
      <ArrowUp size={13} strokeWidth={1.4} aria-hidden="true" />
      <span>TOP</span>
    </button>
  );
}

export function Chrome() {
  return (
    <>
      <div className="grain" aria-hidden="true" />
      <div className="ambient-vignette" aria-hidden="true" />
      <ReadingProgress />
      <Topbar />
      <SideRail />
      <BackToTop />
      <MobileMenu />
    </>
  );
}
