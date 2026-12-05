import { useState } from "react";
import { useStore, store } from "../game/store";
import { LORE, BEYOND } from "../game/data/lore";
import { LAYOUT, EDGES } from "../game/world/layout";
import { getGame } from "../game/instance";
import { audio } from "../game/core/audio";
import type { Quality } from "../game/core/post";

function Shell({ title, sub, children, wide }: { title: string; sub: string; children: React.ReactNode; wide?: boolean }) {
  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/75 p-3 backdrop-blur-[6px]" onClick={() => store.set({ panel: null })}>
      <div className={`panel panel-modal relative flex max-h-[92vh] w-full flex-col ${wide ? "max-w-[1040px]" : "max-w-[640px]"}`} onClick={(e) => e.stopPropagation()}>
        <i className="corner tl" />
        <i className="corner tr" />
        <i className="corner bl" />
        <i className="corner br" />
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-3">
          <div>
            <div className="text-[18px] text-[#f6ecd2]">{title}</div>
            <div className="text-[10px] tracking-[0.4em] text-white/35">{sub}</div>
          </div>
          <button className="grid h-9 w-9 place-items-center rounded-md text-white/60 hover:bg-white/10 hover:text-white" onClick={() => store.set({ panel: null })} aria-label="关闭">
            ×
          </button>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto">{children}</div>
      </div>
    </div>
  );
}

export function Panels() {
  const panel = useStore((s) => s.panel);
  if (panel === "map") return <MapPanel />;
  if (panel === "codex") return <CodexPanel />;
  if (panel === "settings") return <SettingsPanel />;
  return null;
}

function MapPanel() {
  const visited = useStore((s) => s.visited);
  const solved = useStore((s) => s.solved);
  const cur = useStore((s) => s.currentBox);
  const phase = useStore((s) => s.phase);
  const xs = LAYOUT.map((p) => p.x), zs = LAYOUT.map((p) => p.z);
  const minX = Math.min(...xs) - 18,
    maxX = Math.max(...xs) + 18,
    minZ = Math.min(...zs) - 14,
    maxZ = Math.max(...zs) + 14;
  // A schematic map preserves the branch topology but compresses long empty bridges.
  const W = 480, Hh = 760;
  const px = (x: number) => ((x - minX) / (maxX - minX)) * W;
  const pz = (z: number) => ((maxZ - z) / (maxZ - minZ)) * Hh;
  const open = (a: number, b: number) => (b === 13 ? solved.slice(1, 13).every(Boolean) : solved[a]);
  return (
    <Shell title="神盒地图" sub="THE ATLAS · 到访过的盒子可跃迁">
      <div className="flex justify-center px-3 py-2 sm:px-6">
        <svg viewBox={`0 0 ${W} ${Hh}`} className="h-auto max-h-[min(72vh,680px)] w-full max-w-[560px]" role="img" aria-label="神盒世界路线图">
          <defs>
            <radialGradient id="mg" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#e9c784" stopOpacity="0.5" />
              <stop offset="100%" stopColor="#e9c784" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="route" x1="0" x2="0" y1="0" y2="1">
              <stop offset="0" stopColor="#f5dda8" />
              <stop offset="1" stopColor="#9facc7" />
            </linearGradient>
          </defs>
          {EDGES.map(([a, b]) => (
            <line
              key={`${a}-${b}`}
              x1={px(LAYOUT[a].x)}
              y1={pz(LAYOUT[a].z)}
              x2={px(LAYOUT[b].x)}
              y2={pz(LAYOUT[b].z)}
              stroke={open(a, b) ? "url(#route)" : "rgba(255,255,255,0.14)"}
              strokeWidth={open(a, b) ? 2.3 : 1.2}
              strokeDasharray={open(a, b) ? "" : "3 4"}
            />
          ))}
          {LAYOUT.map((p, i) => {
            const v = visited[i];
            const s = solved[i];
            const x = px(p.x),
              y = pz(p.z);
            const size = 18;
            return (
              <g
                key={i}
                className={v && phase === "playing" ? "cursor-pointer" : ""}
                onClick={() => {
                  if (!v || phase !== "playing") return;
                  audio.sfx("ui");
                  getGame()?.travel(i);
                }}
              >
                {i === cur && <circle cx={x} cy={y} r={32} fill="url(#mg)" className="pulse" />}
                <rect
                  x={x - size / 2}
                  y={y - size / 2}
                  width={size}
                  height={size}
                  rx={2}
                  transform={`rotate(45 ${x} ${y})`}
                  fill={s ? LORE[i].accent : v ? "rgba(255,255,255,0.12)" : "rgba(255,255,255,0.03)"}
                  fillOpacity={s ? 0.85 : 1}
                  stroke={v ? LORE[i].accent : "rgba(255,255,255,0.2)"}
                  strokeWidth={1.2}
                />
                <text x={x} y={y + 4} textAnchor="middle" fontSize="11" fontWeight="bold" fill={s ? "#1a1408" : "#f3e6c4"}>
                  {i === 0 ? "序" : i === 13 ? "？" : i}
                </text>
                <text x={x + (p.x < 0 ? -24 : 24)} y={y + 5} textAnchor={p.x < 0 ? "end" : "start"} fontSize="16" fill={v ? "#f3e6c4" : "rgba(255,255,255,0.38)"}>
                  {v ? LORE[i].name : "？？？"}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
      <div className="flex flex-wrap justify-center gap-x-5 gap-y-1 border-t border-white/10 px-4 py-3 text-[11px] text-white/55">
        <span><b className="mr-1 text-[#e9c784]">◆</b>已完成</span>
        <span><b className="mr-1 text-[#e9c784]">◇</b>已到访 · 可跃迁</span>
        <span>未解锁的桥以虚线显示</span>
      </div>
    </Shell>
  );
}

function CodexPanel() {
  const focus = useStore((s) => s.codexFocus);
  const visited = useStore((s) => s.visited);
  const solved = useStore((s) => s.solved);
  const [sel, setSel] = useState(focus);
  const beyond = solved[13];
  const entries = [...LORE.map((l, i) => ({ key: i, label: `${l.stage} · ${l.name}`, kind: "stage" as const })), ...BEYOND.map((b, j) => ({ key: 14 + j, label: `彼岸 · ${b.name}`, kind: "beyond" as const }))];
  const sv = Math.min(sel, entries.length - 1);
  return (
    <Shell title="图鉴 · 神盒目录" sub="CODEX · 抽象世界观延伸层次的目录" wide>
      <div className="flex min-h-0 flex-col sm:flex-row">
        <div className="flex shrink-0 gap-1 overflow-x-auto border-b border-white/10 p-2 sm:max-h-[72vh] sm:w-[240px] sm:flex-col sm:overflow-y-auto sm:border-b-0 sm:border-r">
          {entries.map((e) => {
            const unlocked = e.kind === "stage" ? visited[e.key] : beyond;
            const done = e.kind === "stage" ? solved[e.key] : beyond;
            return (
              <button
                key={e.key}
                onClick={() => {
                  audio.sfx("page");
                  setSel(e.key);
                }}
                className={`shrink-0 whitespace-nowrap rounded-md px-3 py-2 text-left text-[13px] transition ${sv === e.key ? "bg-white/10 text-[#f6ecd2]" : "text-white/55 hover:bg-white/5"}`}
              >
                <span className="mr-2 inline-block w-3 text-center" style={{ color: e.kind === "stage" ? LORE[e.key].accent : "#fff" }}>
                  {done ? "◆" : unlocked ? "◇" : "·"}
                </span>
                {unlocked ? e.label : e.kind === "stage" ? `${LORE[e.key].stage} · ？？？` : "彼岸 · ？？？"}
              </button>
            );
          })}
        </div>
        <div className="min-w-0 flex-1 p-5 sm:p-7">
          {sv < 14 ? <StageEntry i={sv} visited={visited[sv]} solved={solved[sv]} /> : <BeyondEntry j={sv - 14} unlocked={beyond} />}
        </div>
      </div>
    </Shell>
  );
}

function StageEntry({ i, visited, solved }: { i: number; visited: boolean; solved: boolean }) {
  const L = LORE[i];
  if (!visited)
    return (
      <div className="grid h-full min-h-[260px] place-items-center text-center text-white/40">
        <div>
          <div className="title-glyph text-[54px] opacity-40">？</div>
          <div className="mt-2 text-[13px]">尚未抵达此盒。沿着桥继续你的旅程。</div>
        </div>
      </div>
    );
  return (
    <div key={i}>
      <div className="text-[11px] tracking-[0.4em]" style={{ color: L.accent }}>
        {L.stage} · {L.en}
      </div>
      <div className="title-glyph mt-2 text-[40px] leading-none">{L.name}</div>
      <blockquote className="quote mt-6">
        “{L.quote}”<span className="mt-2 block text-right text-[11px] text-white/35">——『神盒世界』原文</span>
      </blockquote>
      <div className="mt-6 space-y-3 text-[14px] leading-7 text-white/75">
        {solved ? (
          L.codex.map((p, k) => <p key={k}>{p}</p>)
        ) : (
          <p className="text-white/40">完成本阶段的沙盒，以解锁完整条目。</p>
        )}
      </div>
      <div className="mt-6 rounded-md border border-white/10 bg-white/[0.03] px-4 py-3 text-[12.5px] text-white/60">
        <span className="mr-2 text-[#e9c784]">{solved ? "◆ 已完成" : "◇ 目标"}</span>
        {L.task}
      </div>
    </div>
  );
}

function BeyondEntry({ j, unlocked }: { j: number; unlocked: boolean }) {
  const b = BEYOND[j];
  if (!unlocked)
    return (
      <div className="grid h-full min-h-[260px] place-items-center text-center text-white/40">
        <div>
          <div className="title-glyph text-[54px] opacity-40">？</div>
          <div className="mt-2 text-[13px]">彼岸的条目，只在旅程的“终点”之后显现。</div>
        </div>
      </div>
    );
  return (
    <div key={j}>
      <div className="text-[11px] tracking-[0.4em] text-white/50">彼岸 · BEYOND THE STAGES</div>
      <div className="title-glyph mt-2 text-[40px] leading-none">{b.name}</div>
      <p className="mt-6 text-[14px] leading-8 text-white/75">{b.text}</p>
    </div>
  );
}

function SettingsPanel() {
  const st = useStore((s) => s.settings);
  const fps = useStore((s) => s.fps);
  const set = (p: Partial<typeof st>) => {
    store.set((s) => ({ settings: { ...s.settings, ...p } }));
    store.save();
  };
  const q = (v: Quality) => {
    if (v === st.quality) return;
    getGame()?.setQuality(v);
  };
  return (
    <Shell title="设置" sub="SETTINGS">
      <div className="space-y-6 p-5 text-[13px] text-white/75">
        <div>
          <div className="mb-2 flex justify-between">
            <span>画质</span>
            <span className="text-white/35 tabular-nums">{fps} FPS</span>
          </div>
          <div className="grid grid-cols-3 gap-2">
            {(
              [
                ["high", "极致"],
                ["medium", "均衡"],
                ["low", "流畅"],
              ] as [Quality, string][]
            ).map(([k, n]) => (
              <button key={k} onClick={() => q(k)} className={`seg ${st.quality === k ? "on" : ""}`}>
                {n}
              </button>
            ))}
          </div>
          <div className="mt-2 text-[11px] text-white/35">切换画质会重新展开神盒（保留进度）。帧率过低时会自动降低渲染分辨率。</div>
        </div>
        <Slider label="音乐" v={st.music} on={(v) => (set({ music: v }), audio.setVolumes(v, st.sfx))} />
        <Slider label="音效" v={st.sfx} on={(v) => (set({ sfx: v }), audio.setVolumes(st.music, v))} />
        <Toggle label="移轴微缩景深" v={st.tiltShift} on={(v) => (set({ tiltShift: v }), getGame()?.setTiltShift(v))} />
        <Toggle label="显示帧率" v={st.showFps} on={(v) => set({ showFps: v })} />
        <div className="rounded-md border border-white/10 bg-white/[0.03] p-3 text-[12px] leading-6 text-white/55">
          <div className="mb-1 text-[#e9c784]">操作</div>
          电脑：WASD / 方向键移动 · 点击地面自动前往 · 点击发光物件自动交互 · E / 空格 交互（部分需长按）· Q / R 或右键拖拽旋转视角 · 滚轮缩放 · M 地图 · C 图鉴 · Esc 设置
          <br />
          手机：左下摇杆移动 · 点按地面前往 · 右下交互键 · 单指横滑旋转 · 双指缩放
        </div>
        <button
          className="w-full rounded-md border border-red-300/20 py-2 text-red-200/70 hover:bg-red-400/10"
          onClick={() => {
            if (confirm("清除所有进度？")) {
              store.resetProgress();
              location.reload();
            }
          }}
        >
          清除进度
        </button>
      </div>
    </Shell>
  );
}

function Slider({ label, v, on }: { label: string; v: number; on: (v: number) => void }) {
  return (
    <label className="block">
      <div className="mb-2 flex justify-between">
        <span>{label}</span>
        <span className="text-white/35 tabular-nums">{Math.round(v * 100)}</span>
      </div>
      <input type="range" min={0} max={1} step={0.01} value={v} onChange={(e) => on(parseFloat(e.target.value))} className="range w-full" />
    </label>
  );
}

function Toggle({ label, v, on }: { label: string; v: boolean; on: (v: boolean) => void }) {
  return (
    <button className="flex w-full items-center justify-between" onClick={() => on(!v)}>
      <span>{label}</span>
      <span className={`toggle ${v ? "on" : ""}`}>
        <i />
      </span>
    </button>
  );
}
