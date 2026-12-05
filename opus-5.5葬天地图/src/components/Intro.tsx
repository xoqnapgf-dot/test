import { useEffect, useState } from "react";
import { frontisUrl as frontis } from "../assets/media";

export function Intro({ onOpen }: { onOpen: () => void }) {
  const [leaving, setLeaving] = useState(false);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setReady(true), 60);
    return () => clearTimeout(t);
  }, []);
  const open = () => {
    if (leaving) return;
    setLeaving(true);
    setTimeout(onOpen, 900);
  };
  return (
    <div className={`intro ${ready ? "ready" : ""} ${leaving ? "leave" : ""}`} onClick={open} role="dialog" aria-label="葬天殇 · 界域全图">
      <div className="intro-img" style={{ backgroundImage: `url(${frontis})` }} />
      <div className="intro-shade" />
      <div className="intro-c">
        <div className="intro-rule" />
        <div className="intro-seal f-brush">殇</div>
        <h1 className="f-brush">葬天殇</h1>
        <p className="intro-sub">界 域 全 图</p>
        <p className="intro-line">诸天之下，人间之中；世界海里一界，弃塔八十一层；</p>
        <p className="intro-line">三十六重天下，清乐天、靖安、承阳 —— 远安村。</p>
        <button className="intro-btn" onClick={(e) => { e.stopPropagation(); open(); }}>
          <span>展　卷</span>
        </button>
        <p className="intro-tip">十一重界域层层相嵌 · 点选即深入</p>
        <div className="intro-rule" />
      </div>
    </div>
  );
}
