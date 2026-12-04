import { useCallback, useEffect, useRef, useState } from "react";
import { sfxBeep } from "../lib/audio";

const LINES: { t: string; c?: string; d?: number }[] = [
  { t: "SCiPNET TERMINAL v4.7.2 — SITE-19 / 安全终端", c: "text-ash-300" },
  { t: "正在建立加密隧道 ......................... [ 已连接 ]", c: "text-term" },
  { t: "身份认证：<REDACTED> / 权限等级 3", c: "text-ash-300" },
  { t: "生物识别 …… 虹膜扫描 …… [ 通过 ]", c: "text-term" },
  { t: "", d: 120 },
  { t: "警告：以下文件包含可致命认知危害之描述。", c: "text-blood-bright" },
  { t: "在浏览 SCP-173 影像资料期间，请勿长时间闭合双眼。", c: "text-blood-bright" },
  { t: "", d: 120 },
  { t: "正在加载 项目编号 SCP-173 ……", c: "text-ash-200" },
  { t: "  ├─ 收容程序 ...................... OK", c: "text-term" },
  { t: "  ├─ 描述与观测记录 ................ OK", c: "text-term" },
  { t: "  ├─ 事故报告 173-B（影像重建）..... OK", c: "text-term" },
  { t: "  └─ 附录 / 回收日志 ............... OK", c: "text-term" },
  { t: "", d: 200 },
  { t: "SECURE.  CONTAIN.  PROTECT.", c: "text-amber-term" },
];

export default function Boot({ onEnter }: { onEnter: () => void }) {
  const [done, setDone] = useState(false);
  const [shown, setShown] = useState<string[]>([]);
  const [cur, setCur] = useState("");
  const [leaving, setLeaving] = useState(false);
  const idx = useRef(0);
  const ch = useRef(0);

  useEffect(() => {
    let cancelled = false;
    const tick = () => {
      if (cancelled) return;
      const line = LINES[idx.current];
      if (!line) {
        setDone(true);
        return;
      }
      if (ch.current <= line.t.length) {
        setCur(line.t.slice(0, ch.current));
        ch.current += 2;
        setTimeout(tick, 8 + Math.random() * 14);
      } else {
        setShown((s) => [...s, line.t]);
        setCur("");
        idx.current += 1;
        ch.current = 0;
        setTimeout(tick, line.d ?? 90);
      }
    };
    const start = setTimeout(tick, 320);
    return () => {
      cancelled = true;
      clearTimeout(start);
    };
  }, []);

  const enter = useCallback(() => {
    if (leaving) return;
    setLeaving(true);
    sfxBeep(1320, 0.08, 0.1);
    setTimeout(onEnter, 620);
  }, [leaving, onEnter]);

  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if ((e.key === "Enter" || e.key === " ") && done) enter();
    };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [done, enter]);

  const skip = () => {
    if (done) enter();
    else {
      idx.current = LINES.length;
      setShown(LINES.map((l) => l.t));
      setCur("");
      setDone(true);
    }
  };

  const colorOf = (t: string) => LINES.find((l) => l.t === t)?.c ?? "text-ash-200";

  return (
    <div
      className={`fixed inset-0 z-[100] flex items-center justify-center bg-[#05060a] transition-opacity duration-500 ${
        leaving ? "pointer-events-none opacity-0" : "opacity-100"
      }`}
      onClick={skip}
    >
      <div className="scanlines pointer-events-none absolute inset-0 opacity-40" />
      <div className="vignette pointer-events-none absolute inset-0" />

      <div className="anim-soft-flicker relative w-full max-w-3xl px-6 font-mono text-[12.5px] leading-relaxed sm:text-sm">
        <div className="mb-5 flex items-center gap-3 border-b border-ash-600/70 pb-3 text-[10px] uppercase tracking-[0.35em] text-ash-400">
          <span className="inline-block h-2 w-2 animate-pulse rounded-full bg-term" />
          secure terminal · site-19
          <span className="ml-auto normal-case tracking-normal">04:12:07</span>
        </div>

        <div className="min-h-[46vh]">
          {shown.map((l, i) => (
            <div key={i} className={`${colorOf(l)} glow-term whitespace-pre-wrap`} style={{ opacity: 0.55 + Math.min(1, (i + 1) / shown.length) * 0.45 }}>
              {l || "\u00A0"}
            </div>
          ))}
          {!done && <div className="caret text-term glow-term whitespace-pre-wrap">{cur}</div>}
        </div>

        {done && (
          <button
            onClick={(e) => {
              e.stopPropagation();
              enter();
            }}
            className="group mt-6 w-full border border-term/40 bg-term/5 px-5 py-4 text-left text-term transition hover:bg-term/15"
            style={{ animation: "pulseRed 2.6s infinite" }}
          >
            <span className="caret tracking-widest">&gt; 按 [ENTER] 接入档案</span>
            <span className="mt-1 block text-[10px] uppercase tracking-[0.3em] text-ash-400 group-hover:text-ash-200">
              点击任意处继续 · 建议佩戴耳机
            </span>
          </button>
        )}

        {!done && (
          <div className="absolute bottom-0 right-6 text-[10px] uppercase tracking-[0.3em] text-ash-500">
            点击跳过
          </div>
        )}
      </div>
    </div>
  );
}
