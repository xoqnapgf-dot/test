import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { chapters, bookMeta } from "@/data/cases";
import { parts } from "@/data/dossier";
import { useDossier } from "@/lib/store";
import { Icon } from "./Icon";

const motes = Array.from({ length: 22 }, (_, i) => ({
  left: `${(i * 47 + 9) % 100}%`,
  top: `${(i * 29 + 14) % 100}%`,
  size: 1 + (i % 4) * 0.7,
  delay: `${(i % 11) * 0.9}s`,
  duration: `${8 + (i % 7) * 1.4}s`,
}));

const drops = Array.from({ length: 26 }, (_, i) => ({
  left: `${(i * 37 + 3) % 100}%`,
  delay: `${(i % 13) * 0.31}s`,
  duration: `${0.62 + (i % 5) * 0.16}s`,
  opacity: 0.12 + (i % 5) * 0.055,
}));

export function Cover() {
  const reduce = useReducedMotion();
  const { openChapter, lastReadId, progress, setPanel, settings } = useDossier();
  const [opening, setOpening] = useState(false);
  const visualRef = useRef<HTMLDivElement>(null);
  const last = lastReadId ? chapters.find((c) => c.id === lastReadId) : null;
  const hasProgress = last && (progress[last.id] ?? 0) > 0;
  const target = hasProgress ? last.id : "prologue";
  const targetLabel = hasProgress && last
    ? `续读 · ${last.title.split(" ")[0]}`
    : "从头启封 · 序章";

  useEffect(() => {
    if (reduce) return;
    const el = visualRef.current;
    if (!el) return;
    let frame = 0;
    const onMove = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const rect = el.getBoundingClientRect();
        const x = (event.clientX - rect.left) / rect.width - 0.5;
        const y = (event.clientY - rect.top) / rect.height - 0.5;
        el.style.setProperty("--tilt-x", `${(-y * 5).toFixed(2)}deg`);
        el.style.setProperty("--tilt-y", `${(x * 7).toFixed(2)}deg`);
        el.style.setProperty("--sheen-x", `${(x + 0.5) * 100}%`);
        el.style.setProperty("--sheen-y", `${(y + 0.5) * 100}%`);
      });
    };
    const onLeave = () => {
      el.style.setProperty("--tilt-x", "0deg");
      el.style.setProperty("--tilt-y", "0deg");
    };
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerleave", onLeave);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerleave", onLeave);
    };
  }, [reduce]);

  const open = () => {
    if (reduce) {
      openChapter(target);
      return;
    }
    setOpening(true);
    window.setTimeout(() => openChapter(target), 760);
  };

  return (
    <div className={`cover-world${opening ? " is-opening" : ""}`}>
      <div className="cover-rain" aria-hidden="true">
        {drops.map((d, i) => (
          <span
            key={i}
            style={{
              left: d.left,
              opacity: d.opacity,
              animationDelay: d.delay,
              animationDuration: d.duration,
            }}
          />
        ))}
      </div>
      <div className="cover-ambience" aria-hidden="true">
        {motes.map((m, i) => (
          <span
            key={i}
            style={{
              left: m.left,
              top: m.top,
              width: m.size,
              height: m.size,
              animationDelay: m.delay,
              animationDuration: m.duration,
            }}
          />
        ))}
      </div>

      <header className="cover-top">
        <button className="cover-brand" onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}>
          <span className="brand-mark" aria-hidden="true">
            <span>卷</span>
          </span>
          <span className="brand-copy">
            <b>渡州档案</b>
            <em>DUZHOU CASE FILES · LITERARY ARCHIVE</em>
          </span>
        </button>
        <div className="cover-top-center" aria-hidden="true">
          <span className="micro-rule" />
          <span>长篇悬疑推理</span>
          <span className="micro-rule" />
        </div>
        <div className="cover-top-actions">
          <button className="quiet-button" onClick={() => setPanel("about")}>
            阅读说明
          </button>
          {hasProgress && (
            <button className="quiet-button only-wide" onClick={() => openChapter(last!.id)}>
              返回上次
            </button>
          )}
        </div>
      </header>

      <main className="cover-main">
        <motion.section
          className="cover-copy"
          initial={reduce ? false : { opacity: 0, y: 22 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
        >
          <div className="cover-kicker">
            <span className="kicker-index">DZ·2016·008</span>
            <span className="kicker-slash" />
            <span>第一卷</span>
            <span className="kicker-status">
              <i /> 全本收录
            </span>
          </div>
          <h1 className="cover-title">
            <span className="title-main" aria-label="罪恶世界">
              <span className="title-char">罪</span>
              <span className="title-char">恶</span>
              <span className="title-char">世</span>
              <span className="title-char">界</span>
            </span>
            <span className="title-rule">
              <span />
              <i>THE EIGHTH BOTTLE</i>
              <span />
            </span>
            <span className="title-volume">第八瓶水</span>
          </h1>
          <p className="cover-tagline">天使与恶魔之间，只有一步之遥。</p>
          <p className="cover-deck">
            一台自动售货机在十三分钟内吐出了八瓶水。
            <br className="only-wide" />
            十三岁的少年说：别喝。
          </p>
          <div className="cover-actions">
            <button className="open-case" onClick={open} disabled={opening}>
              <span className="open-case-seal">启</span>
              <span>
                <b>启封卷宗</b>
                <em>OPEN THE CASE FILE</em>
              </span>
              <Icon name="arrowUpRight" size={17} />
            </button>
            {hasProgress ? (
              <button className="resume-button" onClick={() => openChapter(last.id)}>
                <Icon name="bookmark" size={15} />
                {targetLabel}
              </button>
            ) : (
              <button className="resume-button" onClick={() => setPanel("about")}>
                <Icon name="book" size={15} />
                卷前说明
              </button>
            )}
          </div>
          <div className="cover-ledger">
            <div>
              <span>作者</span>
              <b>{bookMeta.author}</b>
            </div>
            <div>
              <span>正文</span>
              <b>{bookMeta.totalChars.toLocaleString("en-US")} 字</b>
            </div>
            <div>
              <span>卷长</span>
              <b>{chapters.length} 节</b>
            </div>
            <div>
              <span>状态</span>
              <b className="accent">全本</b>
            </div>
          </div>
        </motion.section>

        <motion.aside
          className="cover-object"
          initial={reduce ? false : { opacity: 0, x: 40, rotate: 1.5 }}
          animate={{ opacity: 1, x: 0, rotate: 0 }}
          transition={{ duration: 1.15, delay: 0.16, ease: [0.22, 1, 0.36, 1] }}
          aria-label="卷宗封面"
        >
          <div className="cover-photo-frame" ref={visualRef}>
            <img src="./images/cover.jpg" alt="深色书桌上摊开的案卷、画着鸭子的橡皮与台灯" />
            <div className="cover-photo-vignette" />
            <div className="cover-photo-grain" />
            <div className="cover-photo-label">
              <span>CASE FILE</span>
              <span>NO. 008</span>
            </div>
            <div className="cover-seal" aria-hidden="true">
              <span>在</span>
              <span>办</span>
              <span className="seal-year">2016—2026</span>
            </div>
            <div className="cover-photo-caption">
              <span>卷宗影像</span>
              <span>概念摄影 · 自制</span>
            </div>
          </div>

          <div className="sample-card">
            <div className="sample-photo">
              <img src="./images/eraser.jpg" alt="画着完整草帽鸭子的白橡皮" />
              <span className="sample-tape" aria-hidden="true" />
              <span className="sample-stamp">物证 001</span>
            </div>
            <div className="sample-copy">
              <span className="type-label">EXHIBIT A / 卷前摘录</span>
              <p>“草帽是完整的。”</p>
              <span className="sample-hint">那是一切开始不对劲的地方。</span>
            </div>
          </div>

          <div className="cover-ribbon" aria-hidden="true">
            <span>第八瓶水</span>
            <span>VOL. I</span>
          </div>
        </motion.aside>
      </main>

      <footer className="cover-bottom">
        <div className="cover-parts" aria-label="全卷结构">
          {parts.map((p) => (
            <button key={p.number} onClick={() => openChapter(["ch-01", "ch-05", "ch-10", "ch-15"][p.number - 1])}>
              <em>0{p.number}</em>
              <span>{p.title}</span>
            </button>
          ))}
        </div>
        <div className="cover-disclaimer">
          <span>虚构文学作品</span>
          <span className="dot" />
          <span>所有人物、地点与案件均属虚构</span>
          <span className="dot" />
          <span>影像为依据原文制作的概念图</span>
        </div>
      </footer>

      <div className="opening-curtain" aria-hidden={!opening}>
        <div className="opening-seal">
          <span>启</span>
          <em>CASE UNSEALED</em>
        </div>
        <p>正在启封 · 请稍候</p>
      </div>
      {settings.motion && (
        <div className="cover-glow" aria-hidden="true" />
      )}
    </div>
  );
}
