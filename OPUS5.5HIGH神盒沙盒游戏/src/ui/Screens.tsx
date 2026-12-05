import { useEffect, useState } from "react";
import { useStore, store } from "../game/store";
import { getGame } from "../game/instance";
import { GAME_TITLE, OPENING_QUOTE, ENDING_LINES } from "../game/data/lore";
import { audio } from "../game/core/audio";
import keyart from "../assets/keyart.jpg";

export function Loading() {
  const p = useStore((s) => s.loadProgress);
  const t = useStore((s) => s.loadText);
  const phase = useStore((s) => s.phase);
  const [gone, setGone] = useState(false);
  useEffect(() => {
    if (phase !== "loading") {
      const id = setTimeout(() => setGone(true), 1400);
      return () => clearTimeout(id);
    }
  }, [phase]);
  if (gone) return null;
  return (
    <div className={`fixed inset-0 z-50 flex flex-col items-center justify-end overflow-hidden bg-[#05060d] transition-opacity duration-[1300ms] ${phase !== "loading" ? "opacity-0 pointer-events-none" : "opacity-100"}`}>
      <img src={keyart} alt="" className="absolute inset-0 h-full w-full object-cover opacity-55 kenburns" />
      <div className="absolute inset-0 bg-gradient-to-t from-[#05060d] via-[#05060d]/60 to-[#05060d]/30" />
      <div className="relative mb-[12vh] w-[min(560px,86vw)] text-center">
        <div className="title-glyph text-[clamp(44px,9vw,92px)] leading-none">神盒</div>
        <div className="mt-2 tracking-[0.6em] text-[11px] text-[#e9c784]/70">THE ENDLESS TRAVELER</div>
        <div className="mx-auto mt-10 h-px w-full bg-white/10">
          <div className="h-px bg-gradient-to-r from-transparent via-[#f3d79a] to-[#fff4d6] transition-[width] duration-300" style={{ width: `${Math.round(p * 100)}%` }} />
        </div>
        <div className="mt-3 flex justify-between text-[12px] text-white/55">
          <span>{t}</span>
          <span className="tabular-nums">{Math.round(p * 100)}%</span>
        </div>
      </div>
    </div>
  );
}

export function Title() {
  const phase = useStore((s) => s.phase);
  const solved = useStore((s) => s.solved);
  const visited = useStore((s) => s.visited);
  const cycle = useStore((s) => s.cycle);
  const isTouch = useStore((s) => s.isTouch);
  const has = solved.some(Boolean) || visited.some(Boolean);
  const count = solved.slice(1, 13).filter(Boolean).length;
  if (phase !== "title") return null;
  return (
    <div className="fixed inset-0 z-40 flex flex-col items-center justify-center px-6 text-center">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(5,6,13,0.15),rgba(5,6,13,0.75)_75%)]" />
      <div className="title-content relative max-h-[calc(100dvh-48px)] overflow-y-auto py-4 [scrollbar-width:none]">
        <div className="text-[11px] tracking-[0.8em] text-[#e9c784]/70 rise" style={{ animationDelay: "0.1s" }}>
          GOD · BOX · WORLD
        </div>
        <h1 className="title-glyph mt-3 text-[clamp(64px,14vw,150px)] leading-[0.95] rise" style={{ animationDelay: "0.25s" }}>
          神盒
        </h1>
        <div className="mt-3 text-[clamp(16px,2.4vw,22px)] tracking-[0.5em] text-[#f3e6c4]/90 rise" style={{ animationDelay: "0.45s" }}>
          无尽旅者
        </div>
        <p className="title-quote mx-auto mt-8 max-w-[640px] text-[13px] leading-7 text-white/75 rise" style={{ animationDelay: "0.65s" }}>
          “{OPENING_QUOTE}”
          <span className="mt-1 block text-right text-[#e9c784]/70">—— 引路人（致全体读者）</span>
        </p>
        <div className="mt-10 flex flex-col items-center gap-3 rise" style={{ animationDelay: "0.85s" }}>
          <button
            className="btn-primary"
            onClick={() => {
              getGame()?.start();
              audio.sfx("ui");
            }}
          >
            {has ? `继续旅程 · ${count} / 12` : "开始旅程"}
          </button>
          <div className="flex gap-3">
            <button className="btn-ghost" onClick={() => store.set({ panel: "settings" })}>
              设置
            </button>
            {has && (
              <button
                className="btn-ghost"
                onClick={() => {
                  if (confirm("清除所有进度，从渡口重新开始？")) {
                    store.resetProgress();
                    location.reload();
                  }
                }}
              >
                重新开始
              </button>
            )}
          </div>
        </div>
        <div className="title-hint mt-10 text-[11px] leading-6 text-white/55 rise" style={{ animationDelay: "1s" }}>
          {isTouch ? "左下摇杆移动 · 点按地面前往 · 双指旋转 / 缩放" : "WASD 移动 · 点击地面前往 · E 交互 · Q / R 或右键拖拽旋转 · 滚轮缩放 · M 地图 · C 图鉴"}
          {cycle > 1 && <div className="text-[#e9c784]/60">第 {cycle} 次循环</div>}
        </div>
      </div>
      <div className="absolute bottom-4 left-0 right-0 text-center text-[10px] tracking-widest text-white/25">{GAME_TITLE} · 改编自『神盒世界』设定文本</div>
    </div>
  );
}

export function Ending() {
  const phase = useStore((s) => s.phase);
  const step = useStore((s) => s.endingStep);
  const cycle = useStore((s) => s.cycle);
  if (phase !== "ending") return null;
  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center px-6 text-center">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent,rgba(0,0,0,0.6))]" />
      {step < ENDING_LINES.length ? (
        <p key={step} className="ending-line relative max-w-[760px] text-[clamp(17px,2.6vw,26px)] leading-[1.9] text-[#f6ecd2]">
          {ENDING_LINES[step]}
        </p>
      ) : (
        <div className="relative">
          <div className="text-[11px] tracking-[0.7em] text-[#e9c784]/70">THE BEGINNING</div>
          <div className="title-glyph mt-4 text-[clamp(40px,8vw,84px)] leading-tight">最不起眼的起始点</div>
          <p className="mx-auto mt-6 max-w-[620px] text-[14px] leading-8 text-white/70">
            所有超越“神盒世界”的“无尽过程”，都是『神盒世界』自身的一部分。
            <br />
            图鉴中已解锁「彼岸」条目：世界群 · 神明 · 深渊 · 全能法则 · 「？」
          </p>
          <div className="mt-10 flex flex-wrap justify-center gap-3">
            <button className="btn-primary" onClick={() => getGame()?.endEnding(true)}>
              继续漫游
            </button>
            <button className="btn-ghost" onClick={() => store.set({ panel: "codex", codexFocus: 14 })}>
              阅读彼岸
            </button>
            <button className="btn-ghost" onClick={() => getGame()?.endEnding(false)}>
              开启第 {cycle + 1} 次循环
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
