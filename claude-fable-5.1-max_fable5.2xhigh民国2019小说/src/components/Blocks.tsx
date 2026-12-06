import { useEffect, useState, type ReactNode } from "react";
import type { Block } from "../content/types";
import { beat, CLAPPER_BIG, CLAPPER_SMALL, type BeatKind } from "../lib/beat";

/** 把 "……油炸【鬼】，" 里的韵脚变成高亮 */
export function Rhyme({ text }: { text: string }) {
  const parts = text.split(/(【[^】]*】)/g).filter(Boolean);
  return (
    <>
      {parts.map((p, i) =>
        p.startsWith("【") ? <mark key={i}>{p.slice(1, -1)}</mark> : <span key={i}>{p}</span>,
      )}
    </>
  );
}

export function Paragraph({ text, note }: { text: string; note?: string }) {
  if (!note) return <p>{text}</p>;
  return (
    <div className="has-note">
      <p>{text}</p>
      <aside className="note-inline" aria-label="眉批">
        <span className="note-tag">眉批</span>
        {note}
      </aside>
    </div>
  );
}

export function Scene({ text }: { text: string }) {
  return <h3 className="scene">{text}</h3>;
}

export function Quote({ lines, cite }: { lines: string[]; cite?: string }) {
  return (
    <blockquote className="poem">
      {lines.map((l, i) => (
        <p key={i}>{l}</p>
      ))}
      {cite && <div className="cite">—— {cite}</div>}
    </blockquote>
  );
}

export function SmsGroup({ items }: { items: Extract<Block, { type: "sms" }>[] }) {
  return (
    <div className="sms-group" role="group" aria-label="手机短信">
      {items.map((m, i) => (
        <div className="sms" key={i}>
          <div className="meta">
            {m.from} · {m.time}
          </div>
          <div className="bubble">{m.text}</div>
        </div>
      ))}
    </div>
  );
}

/** 纸条 / 电报 */
export function Slip({ kind, head, lines }: Extract<Block, { type: "slip" }>) {
  return (
    <div className={`slip slip-${kind}`} role="note" aria-label={kind === "telegram" ? "电报" : "纸条"}>
      {head && <div className="slip-head">{head}</div>}
      {lines.map((l, i) => (
        <p key={i}>{l}</p>
      ))}
    </div>
  );
}

/** 木刻局部：小幅，宽屏浮在正文右侧 */
export function Vignette({ src, alt, caption }: Extract<Block, { type: "vignette" }>) {
  return (
    <figure className="vignette">
      <img src={src} width={560} height={560} loading="lazy" decoding="async" alt={alt} />
      <figcaption>{caption}</figcaption>
    </figure>
  );
}

/** 真照片：像贴在书页上的一张相片 */
export function Photo({ src, alt, caption, credit }: Extract<Block, { type: "photo" }>) {
  return (
    <figure className="photo reveal">
      <div className="photo-frame">
        <img src={src} width={1112} height={868} loading="lazy" decoding="async" alt={alt} />
      </div>
      <figcaption>
        <span className="photo-tag">史照</span>
        {caption}
        <span className="photo-credit">{credit}</span>
      </figcaption>
    </figure>
  );
}

export function BeatButton({ kind = "boombap" }: { kind?: BeatKind }) {
  const [on, setOn] = useState(beat.playing && beat.kind === kind);
  const [ok, setOk] = useState(true);
  useEffect(() => {
    setOk(beat.available);
    return beat.subscribe((playing, k) => setOn(playing && k === kind));
  }, [kind]);
  if (!ok) return null;
  const name = kind === "clapper" ? "竹板" : "BEAT";
  return (
    <button
      type="button"
      className="beat-btn"
      aria-pressed={on}
      aria-label={on ? `停止${kind === "clapper" ? "竹板" : "节拍"}` : `播放${kind === "clapper" ? "竹板" : "节拍"}`}
      onClick={() => beat.toggle(kind)}
    >
      <span className="beat-bars" aria-hidden="true">
        <i />
        <i />
        <i />
      </span>
      {name} {on ? "停" : kind === "clapper" ? "起" : "放"}
    </button>
  );
}

function ClapperIcon() {
  return (
    <svg className="clapper-icon" width="14" height="16" viewBox="0 0 14 16" aria-hidden="true">
      <rect x="2" y="1" width="4" height="11" rx="1" fill="currentColor" transform="rotate(-8 4 6)" />
      <rect x="8" y="1" width="4" height="11" rx="1" fill="currentColor" transform="rotate(8 10 6)" />
      <path d="M7 11v4" stroke="#c0392b" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

function StageHead({ left, unplugged, children }: { left: ReactNode; unplugged?: boolean; children?: ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-3 mb-4 flex-wrap">
      <div className="stage-label">
        {unplugged ? <ClapperIcon /> : <span className="live-dot" aria-hidden="true" />}
        {left}
      </div>
      <div className="flex items-center gap-3">{children}</div>
    </div>
  );
}

export function Battle({ left, right, rounds }: Extract<Block, { type: "battle" }>) {
  return (
    <section className="stage reveal" aria-label={`${left} 对 ${right} 的说唱对决`}>
      <StageHead left={<span>LIVE · 地下天堂 · BATTLE</span>}>
        <BeatButton />
      </StageHead>
      <div className="flex items-baseline justify-between font-hei text-paper mb-4">
        <span className="text-xl sm:text-2xl">{left}</span>
        <span className="text-paper-3 text-sm tracking-[0.3em]">对</span>
        <span className="text-xl sm:text-2xl">{right}</span>
      </div>
      <div className="battle-grid">
        {rounds.map((r, i) => (
          <div className={`round round-${r.side}`} key={i}>
            <div className="who">
              {r.side === "L" ? left : right} · 第{["一", "二", "三", "四"][Math.floor(i / 2)] ?? i + 1}回合
            </div>
            {r.lines.map((l, j) => (
              <p className="lyric" key={j}>
                <Rhyme text={l} />
              </p>
            ))}
          </div>
        ))}
      </div>
    </section>
  );
}

export function Verse({ title, who, cue, lines, hook, unplugged }: Extract<Block, { type: "verse" }>) {
  const prefix = unplugged ? "不插电" : "MIC";
  const label = cue ?? (who ? `${prefix} · ${who}` : prefix);
  return (
    <section
      className={`stage reveal ${unplugged ? "unplugged" : ""}`}
      aria-label={title ? `歌曲《${title}》` : `${who ?? ""} 的唱词`}
    >
      <StageHead unplugged={unplugged} left={<span>{label}</span>}>
        {(title || unplugged) && <BeatButton kind={unplugged ? "clapper" : "boombap"} />}
      </StageHead>
      {title && <div className="stage-title">《{title}》</div>}
      <div className="space-y-1">
        {lines.map((l, i) => (
          <p className="lyric" key={i}>
            {l.who && <span className="lyric-who">{l.who}</span>}
            <Rhyme text={l.text} />
          </p>
        ))}
      </div>
      {hook && (
        <div className="stage-hook">
          <div className="stage-label mb-2">
            <span>{unplugged ? "副歌 · 一句传一句" : "HOOK · 全场跟唱"}</span>
          </div>
          {hook.map((l, i) => (
            <p className="lyric hook" key={i}>
              <Rhyme text={l} />
            </p>
          ))}
        </div>
      )}
    </section>
  );
}

export function OpBoard() {
  const groups = [
    {
      n: "甲",
      name: "强攻组",
      members: "梅贻琦 · 徐志摩",
      task: "翻后墙，放倒两个岗哨，进东跨院提人。闪光弹、烟雾弹各两枚，用完就跑。",
    },
    {
      n: "乙",
      name: "技术组",
      members: "巴金",
      task: "留在地下五十米。用笔记本接管衙门的四个摄像头，把昨晚的走廊画面循环播放。",
    },
    {
      n: "丙",
      name: "接应组",
      members: "梁启超 · 胡适",
      task: "越野车和摩托在后街待命，车不熄火。三点五十分之前没出来，就撤。",
    },
  ];
  return (
    <figure className="opboard reveal" aria-label="营救闻一多的三组分工">
      <figcaption className="opboard-title">条案上的铅笔图 · 步军统领衙门 · 三组</figcaption>
      <div className="grid gap-4 sm:grid-cols-3 mt-3">
        {groups.map((g) => (
          <div className="op-group" key={g.n}>
            <h4>
              <span className="n">{g.n}</span>
              {g.name}
            </h4>
            <div className="members">{g.members}</div>
            <p className="task">{g.task}</p>
          </div>
        ))}
      </div>
      <div className="font-hei text-sm tracking-[0.12em] text-ink-2 mt-4 border-t border-ink-2/40 pt-2">
        墙高一丈二 · 正门两岗 · 后墙一岗 · 监控四个 · 牢房在东跨院
      </div>
    </figure>
  );
}

/**
 * 梅贻琦的算术：便衣从 0001 拨起，每天 40 回，哪天拨到 1910。
 * 48 格 = 48 天（5 月 12 日 — 6 月 28 日），每行 8 天，行尾是当天收工时试到的号码。
 */
export function DialFigure() {
  const days = Array.from({ length: 48 }, (_, k) => {
    const n = k + 1;
    const inMay = n <= 20;
    const d = inMay ? 11 + n : n - 20;
    const label = n === 1 ? "5.12" : n === 21 ? "6.1" : n === 48 ? "6.28" : String(d);
    return { n, label, full: `${inMay ? 5 : 6} 月 ${d} 日` };
  });
  const rows = Array.from({ length: 6 }, (_, r) => days.slice(r * 8, r * 8 + 8));
  return (
    <figure className="dialfig reveal">
      <figcaption className="dial-title">梅贻琦的算术 · 他们哪天拨到一九一〇</figcaption>
      <ul className="dial-facts">
        <li>
          每天 <span className="n">40</span> 回 × 三毛 = <span className="n">12</span> 块
        </li>
        <li>
          从 0001 拨起，第 <span className="n">1910</span> 回落在第 <span className="n">48</span> 天
        </li>
        <li>
          第 48 天是 <span className="n">6 月 28 日</span>，一共 <span className="n">573</span> 块
        </li>
      </ul>
      <div
        className="dial-grid"
        role="img"
        aria-label="四十八格日历：从五月十二日到六月二十八日，每格一天，每天试四十个号码；第四十八天六月二十八日试到一九一〇"
      >
        {rows.map((row, r) => (
          <div className="dial-row" key={r}>
            {row.map((d) => (
              <span
                key={d.n}
                className={`dial-cell ${d.n === 1 ? "first" : ""} ${d.n === 48 ? "hit" : ""} ${d.n === 21 ? "june" : ""}`}
                title={`第 ${d.n} 天 · ${d.full} · 试到 ${String(Math.min(d.n * 40, 1910)).padStart(4, "0")}`}
              >
                {d.label}
              </span>
            ))}
            <span className={`dial-tally ${r === 5 ? "hit" : ""}`}>
              {r === 5 ? "1910 开" : String((r + 1) * 320).padStart(4, "0")}
            </span>
          </div>
        ))}
      </div>
      <div className="dial-legend">
        <span>
          <i className="sw first" />
          开拨 · 五月十二日
        </span>
        <span>
          <i className="sw hit" />
          地板松了 · 六月二十八日
        </span>
        <span className="dim">一格一天 · 行尾是那天收工时试到的号码</span>
      </div>
    </figure>
  );
}

/** 一副竹板七块，以及页面上“竹板 起”实际打的两小节 */
export function ClapperFigure() {
  const big = [-11, 11];
  const small = [-18, -9, 0, 9, 18];
  return (
    <figure className="banfig reveal">
      <div className="banfig-head">
        <figcaption className="dial-title">一副竹板 · 七块</figcaption>
        <BeatButton kind="clapper" />
      </div>
      <div className="banfig-pair">
        <div className="ban">
          <svg viewBox="0 0 120 150" aria-hidden="true">
            <defs>
              <filter id="ban-cut" x="-5%" y="-5%" width="110%" height="110%">
                <feTurbulence type="fractalNoise" baseFrequency="0.8" numOctaves="1" seed="3" result="n" />
                <feDisplacementMap in="SourceGraphic" in2="n" scale="2" />
              </filter>
            </defs>
            <g filter="url(#ban-cut)">
              {big.map((a) => (
                <g key={a} transform={`rotate(${a} 60 22)`}>
                  <rect x="47" y="18" width="26" height="120" rx="5" fill="#17130f" stroke="#efe6d3" strokeWidth="1.2" />
                  <path d="M54 32V126" stroke="#efe6d3" strokeWidth="1.4" opacity="0.45" />
                </g>
              ))}
              <path d="M60 22q14-12 24 0M84 22l5 15M84 22l-2 16M84 22l11 11" stroke="#c0392b" strokeWidth="2.6" fill="none" strokeLinecap="round" />
              <circle cx="60" cy="22" r="5.5" fill="#c0392b" />
            </g>
          </svg>
          <div>
            <div className="ban-name">大板 · 两块</div>
            <p>一只手拿，落在拍子上。</p>
          </div>
        </div>
        <div className="ban">
          <svg viewBox="0 0 120 150" aria-hidden="true">
            <g filter="url(#ban-cut)">
              {small.map((a) => (
                <g key={a} transform={`rotate(${a} 60 30)`}>
                  <rect x="52" y="26" width="16" height="86" rx="4" fill="#17130f" stroke="#efe6d3" strokeWidth="1.2" />
                </g>
              ))}
              <path d="M60 30q-12-12-22-2M38 28l-6 13M38 28l1 15M38 28l-11 9" stroke="#c0392b" strokeWidth="2.6" fill="none" strokeLinecap="round" />
              <circle cx="60" cy="30" r="5" fill="#c0392b" />
            </g>
          </svg>
          <div>
            <div className="ban-name">节子板 · 五块</div>
            <p>另一只手，在拍子之间加花。</p>
          </div>
        </div>
      </div>
      <div
        className="banyan"
        role="img"
        aria-label="板眼图：两小节，每小节十六格。大板落在每一拍上，节子板在拍子之间加花，第二小节末尾连打五下"
      >
        {[0, 1].map((bar) => (
          <div className="banyan-bar" key={bar}>
            <span className="banyan-lab">节子</span>
            {Array.from({ length: 16 }, (_, k) => (
              <span
                key={`s${k}`}
                className={`banyan-cell ${k % 4 === 0 ? "beat" : ""} ${CLAPPER_SMALL.has(bar * 16 + k) ? "small" : ""}`}
              >
                <i />
              </span>
            ))}
            <span className="banyan-lab">大板</span>
            {Array.from({ length: 16 }, (_, k) => (
              <span
                key={`b${k}`}
                className={`banyan-cell ${k % 4 === 0 ? "beat" : ""} ${CLAPPER_BIG.has(bar * 16 + k) ? "big" : ""}`}
              >
                <i />
              </span>
            ))}
          </div>
        ))}
      </div>
      <p className="banfig-note">
        板眼图 · 一行一小节，从左往右。按“竹板 起”，听到的就是这两小节：大板落在拍上，节子板加花，末尾一串花点。
      </p>
    </figure>
  );
}

/** 镜厅的长桌：坐满了人，正中两把椅子空着 */
export function ChairsFigure() {
  const seats = 19;
  const x0 = 34;
  const step = (640 - x0 * 2) / (seats - 1);
  const empty = new Set([9, 10]);
  const arches = Array.from({ length: 9 }, (_, k) => 14 + k * 69);
  return (
    <figure className="chairs reveal">
      <svg viewBox="0 0 640 236" role="img" aria-label="示意图：镜厅长桌后坐满了签字的代表，正中两把椅子空着">
        <defs>
          <filter id="cut" x="-2%" y="-2%" width="104%" height="104%">
            <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="1" seed="7" result="n" />
            <feDisplacementMap in="SourceGraphic" in2="n" scale="2.4" />
          </filter>
        </defs>
        <g filter="url(#cut)">
          {/* 镜厅的拱窗 */}
          {arches.map((x, k) => (
            <g key={k} fill="none" stroke="#17130f" strokeWidth="1.6" opacity="0.55">
              <path d={`M${x} 118V44a30 30 0 0 1 60 0V118`} />
              <path d={`M${x + 30} 14V118M${x} 60H${x + 60}M${x} 90H${x + 60}`} strokeWidth="1" />
            </g>
          ))}
          {/* 坐着的人与空椅 */}
          {Array.from({ length: seats }, (_, i) => {
            const cx = x0 + i * step;
            if (empty.has(i)) {
              return (
                <g key={i} fill="none" stroke="#c0392b" strokeWidth="3" strokeLinejoin="round">
                  <path d={`M${cx - 11} 176V128a11 11 0 0 1 22 0V176`} />
                  <path d={`M${cx - 4} 124V176M${cx + 4} 124V176`} strokeWidth="2" />
                </g>
              );
            }
            const tilt = ((i * 37) % 7) - 3; // 每个人坐得不太一样
            return (
              <g key={i} fill="#17130f">
                <circle cx={cx + tilt * 0.4} cy={124} r={8.4} />
                <path d={`M${cx - 14} 178l2-30q2-10 12-11q10 1 12 11l2 30z`} />
              </g>
            );
          })}
          {/* 长桌、桌布和那一页没签的纸 */}
          <rect x="6" y="174" width="628" height="22" fill="#17130f" />
          <path d="M6 204H634M40 196V230M600 196V230" stroke="#17130f" strokeWidth="2" fill="none" />
          <rect x={x0 + 9.5 * step - 17} y="177" width="34" height="10" fill="#efe6d3" />
          <path d={`M${x0 + 9.5 * step - 12} 181h24M${x0 + 9.5 * step - 12} 184h16`} stroke="#17130f" strokeWidth="1" />
        </g>
      </svg>
      <figcaption>凡尔赛宫，镜厅，六月二十八日下午三点。为中国全权代表留的两把椅子，一直空着。</figcaption>
    </figure>
  );
}

export function EndMark({ text }: { text: string }) {
  return <p className="end-mark">（{text}）</p>;
}
