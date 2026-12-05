/* Content-derived diagrams. All labels are short references to the document's own terms. */

import type { CSSProperties } from "react";
const fSans = "'Noto Sans SC Sub','PingFang SC','Microsoft YaHei',sans-serif";
const fSerif = "'Noto Serif SC Sub','Noto Serif SC','Songti SC',serif";
const lbl: CSSProperties = { fill: "#46536a", fontFamily: fSans, fontSize: 11 };
const lblB: CSSProperties = { fill: "#1c2434", fontFamily: fSans, fontSize: 11.5, fontWeight: 700 };
const lblW: CSSProperties = { fill: "#e9edf5", fontFamily: fSans, fontSize: 11 };
const lblRB: CSSProperties = { fill: "#a83226", fontFamily: fSans, fontSize: 11.5, fontWeight: 700 };
const lblBig: CSSProperties = { fill: "#a83226", fontFamily: fSans, fontSize: 13, fontWeight: 800 };
const lblBlue: CSSProperties = { fill: "#7fb3d5", fontFamily: fSans, fontSize: 11 };

/* ---- 售货机手法剖面：凸轮 / 微动开关 / 橡皮三角 ---- */
export function MechanismFig() {
  return (
    <figure className="overflow-hidden rounded-2xl border border-line bg-card shadow-[0_18px_50px_-24px_rgba(28,36,52,0.35)]">
      <div className="border-b border-line bg-paper2/70 px-5 py-3">
        <span className="font-sanscn text-[12px] font-bold tracking-[0.22em] text-camphor">图示 · 七号货道剖面（手法原理）</span>
      </div>
      <svg viewBox="0 0 720 340" className="block h-auto w-full" role="img" aria-label="售货机七号货道剖面示意：橡皮三角卡住微动开关，电机持续转动，八瓶水依次掉落">
        <rect x="24" y="28" width="672" height="284" rx="14" fill="#fffdf6" stroke="#ddd2bc" />
        {/* channel */}
        <rect x="60" y="66" width="470" height="64" rx="10" fill="#d9e9f2" opacity="0.55" stroke="#2e6f9e" strokeWidth="1.4" />
        <text x="72" y="56" style={lblB}>七号货道 · 螺旋弹簧</text>
        {/* spiral */}
        <path d="M78 98 q10-16 20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0" fill="none" stroke="#2e6f9e" strokeWidth="2" opacity="0.7" />
        {/* 8 bottles */}
        {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
          <g key={i}>
            <rect x={86 + i * 52} y="80" width="26" height="40" rx="6" fill="#fffdf6" stroke="#2e6f9e" strokeWidth="1.5" />
            <path d={`M${92 + i * 52} 80v-5h14v5`} fill="none" stroke="#2e6f9e" strokeWidth="1.5" />
            <path d={`M${86 + i * 52} 100h26`} stroke="#7fb3d5" strokeWidth="1.2" />
          </g>
        ))}
        <text x="60" y="152" style={lbl}>货道内八瓶水，一瓶接一瓶被推出</text>
        {/* drop chute */}
        <path d="M530 98h62v118" fill="none" stroke="#46536a" strokeWidth="1.6" strokeDasharray="5 4" />
        <path d="M592 150l-6 40M592 150l6 40" stroke="#a83226" strokeWidth="0" />
        {[0, 1, 2].map((i) => (
          <g key={i} opacity={1 - i * 0.25}>
            <rect x={580} y={140 + i * 52} width="24" height="36" rx="6" fill="#fffdf6" stroke="#a83226" strokeWidth="1.5" />
            <path d={`M586 ${140 + i * 52}v-5h12v5`} fill="none" stroke="#a83226" strokeWidth="1.5" />
          </g>
        ))}
        <text x="566" y="292" style={lbl}>出货口</text>
        {/* motor + cam + switch */}
        <circle cx="150" cy="238" r="34" fill="#efe7d6" stroke="#1c2434" strokeWidth="1.6" />
        <circle cx="150" cy="238" r="7" fill="#1c2434" />
        <path d="M150 204v-14M150 204a34 34 0 0 1 30 18" fill="none" stroke="#1c2434" strokeWidth="1.4" />
        <text x="104" y="292" style={lblB}>电机</text>
        <path d="M118 262a40 40 0 0 0 52 6" fill="none" stroke="#a83226" strokeWidth="1.6" markerEnd="url(#arrR)" />
        <text x="86" y="318" style={lbl}>一直转，直到超时保护停机</text>
        {/* cam */}
        <ellipse cx="252" cy="238" rx="30" ry="20" fill="#fffdf6" stroke="#1c2434" strokeWidth="1.6" transform="rotate(-18 252 238)" />
        <circle cx="252" cy="238" r="5" fill="#1c2434" />
        <text x="228" y="292" style={lblB}>凸轮</text>
        {/* micro switch */}
        <rect x="330" y="216" width="74" height="44" rx="8" fill="#22473a" />
        <path d="M330 228l-42 6" stroke="#1c2434" strokeWidth="2.4" strokeLinecap="round" />
        <text x="322" y="292" style={lblB}>微动开关</text>
        <text x="322" y="308" style={lbl}>压下 → 主板停机（一次只出一件）</text>
        {/* eraser triangle wedged */}
        <path d="M292 218l26 10-20 14z" fill="#a83226" />
        <path d="M298 224c4-3 9-4 13-2" fill="none" stroke="#fffdf6" strokeWidth="1.4" />
        <path d="M318 200l-8 14" stroke="#a83226" strokeWidth="1.4" strokeDasharray="3 3" />
        <text x="270" y="186" style={{ ...{}, fill: "#a83226", fontFamily: "'PingFang SC','Microsoft YaHei',sans-serif", fontSize: "12px", fontWeight: 700 } as never}>橡皮三角卡住簧片</text>
        <text x="270" y="202" style={lbl}>开关再也压不下去</text>
        {/* backend record */}
        <rect x="470" y="216" width="196" height="62" rx="10" fill="#141c2b" />
        <text x="486" y="240" style={lblW}>后台只记下一笔交易</text>
        <text x="486" y="260" style={lblBlue}>＋一条「七号货道电机超时」</text>
        <defs>
          <marker id="arrR" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto"><path d="M0 0l6 3-6 3z" fill="#a83226" /></marker>
        </defs>
      </svg>
    </figure>
  );
}

/* ---- 十四岁那条线 ---- */
export function AgeLineFig() {
  return (
    <figure className="overflow-hidden rounded-2xl border border-line bg-card shadow-[0_18px_50px_-24px_rgba(28,36,52,0.35)]">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line bg-paper2/70 px-5 py-3">
        <span className="font-sanscn text-[12px] font-bold tracking-[0.22em] text-camphor">图示 · 十四岁那条线（二〇一六年刑法）</span>
        <span className="font-sanscn text-[11px] text-faint">周岁从生日第二天起算</span>
      </div>
      <svg viewBox="0 0 720 252" className="block h-auto w-full" role="img" aria-label="刑事责任年龄线：不满十四周岁不负刑事责任，十四至十六周岁仅对八类重罪负责，十六周岁以上完全负责；齐昭生于六月一日，六月二日才满十四周岁">
        {/* zones */}
        <rect x="60" y="96" width="270" height="44" fill="#a83226" opacity="0.13" />
        <rect x="330" y="96" width="180" height="44" fill="#b98f4e" opacity="0.16" />
        <rect x="510" y="96" width="150" height="44" fill="#22473a" opacity="0.14" />
        <line x1="60" y1="118" x2="660" y2="118" stroke="#1c2434" strokeWidth="2" />
        {/* the line at 14 */}
        <line x1="330" y1="58" x2="330" y2="168" stroke="#a83226" strokeWidth="2.6" />
        <path d="M330 58l10 12H320z" fill="#a83226" />
        <text x="330" y="46" textAnchor="middle" style={lblBig}>十四岁</text>
        {[["12", 150], ["13", 240], ["14", 330], ["15", 420], ["16", 510], ["17", 585], ["18", 660]].map(([a, x]) => (
          <g key={a as string}>
            <line x1={x as number} y1="112" x2={x as number} y2="124" stroke="#1c2434" strokeWidth="1.6" />
            <text x={x as number} y="136" textAnchor="middle" style={lblB}>{a} 周岁</text>
          </g>
        ))}
        <text x="195" y="86" textAnchor="middle" style={lbl}>不满十四周岁 · 不负刑事责任</text>
        <text x="420" y="86" textAnchor="middle" style={lbl}>十四至十六 · 八类重罪才负责</text>
        <text x="585" y="86" textAnchor="middle" style={lbl}>十六周岁以上 · 应当负刑事责任</text>
        {/* Qi Zhao marker */}
        <circle cx="286" cy="118" r="7" fill="#a83226" stroke="#fffdf6" strokeWidth="2.4" />
        <line x1="286" y1="125" x2="286" y2="182" stroke="#a83226" strokeWidth="1.3" strokeDasharray="4 3" />
        <text x="286" y="200" textAnchor="middle" style={lblRB}>齐昭 · 十三岁</text>
        <text x="286" y="217" textAnchor="middle" style={lbl}>二〇〇二年六月一日生 → 六月二日才满十四周岁</text>
        {/* 2021 amendment echo */}
        <path d="M150 232h360" stroke="#8a93a6" strokeWidth="1.3" strokeDasharray="5 4" />
        <circle cx="150" cy="232" r="4.5" fill="#8a93a6" />
        <text x="330" y="248" textAnchor="middle" style={lbl}>二〇二一年刑法修正案（十一）：已满十二周岁不满十四周岁，经最高检核准追诉的，应当负刑事责任</text>
      </svg>
    </figure>
  );
}

/* ---- 双轨时间：主线二十天 / 框架十年后 ---- */
export function DualTrackFig() {
  return (
    <figure className="overflow-hidden rounded-2xl border border-line bg-card shadow-[0_18px_50px_-24px_rgba(28,36,52,0.35)]">
      <div className="border-b border-line bg-paper2/70 px-5 py-3">
        <span className="font-sanscn text-[12px] font-bold tracking-[0.22em] text-camphor">图示 · 双轨时间</span>
      </div>
      <svg viewBox="0 0 720 190" className="block h-auto w-full" role="img" aria-label="主线二〇一六年五月十三日至六月一日共二十天，傅天勤用十三天找到答案；框架为二〇二六年五月十三日起的回望">
        <text x="40" y="44" style={lblB}>主线 · 二〇一六年</text>
        <line x1="40" y1="66" x2="680" y2="66" stroke="#1c2434" strokeWidth="2" />
        <rect x="40" y="60" width="418" height="12" rx="6" fill="#22473a" opacity="0.85" />
        <circle cx="40" cy="66" r="6" fill="#a83226" stroke="#fffdf6" strokeWidth="2" />
        <circle cx="458" cy="66" r="6" fill="#22473a" stroke="#fffdf6" strokeWidth="2" />
        <text x="40" y="92" style={lbl}>五月十三日（星期五）· 案发</text>
        <text x="458" y="92" textAnchor="end" style={lbl}>六月一日（星期三）· 共二十天</text>
        <rect x="40" y="104" width="282" height="8" rx="4" fill="#a83226" opacity="0.75" />
        <text x="40" y="130" style={lblRB}>十三天 —— 「我花了十三天，才知道答案。」</text>
        <text x="40" y="162" style={lblB}>框架 · 二〇二六年</text>
        <line x1="40" y1="178" x2="680" y2="178" stroke="#8a93a6" strokeWidth="1.6" strokeDasharray="6 4" />
        <circle cx="40" cy="178" r="5" fill="#8a93a6" />
        <text x="56" y="182" style={lbl}>五月十三日（星期三）起 · 二十三岁的洪亦贤回望十三岁</text>
      </svg>
    </figure>
  );
}

/* ---- 同一起点，两个方向：法官 / 看见 ---- */
export function ForkFig() {
  return (
    <figure className="overflow-hidden rounded-2xl border border-white/12 bg-white/[0.04]">
      <div className="border-b border-white/10 px-5 py-3">
        <span className="font-sanscn text-[12px] font-bold tracking-[0.22em] text-glasses">图示 · 同一起点，两个方向</span>
      </div>
      <svg viewBox="0 0 720 220" className="block h-auto w-full" role="img" aria-label="陈小满之死是同一起点：齐昭走向我来当法官，傅天勤走向我只负责看见">
        <circle cx="120" cy="110" r="34" fill="none" stroke="#e9edf5" strokeWidth="1.6" />
        <text x="120" y="104" textAnchor="middle" style={{ fill: "#e9edf5", fontFamily: fSerif, fontSize: 13, fontWeight: 700 }}>陈小满</text>
        <text x="120" y="122" textAnchor="middle" style={lblW}>之死</text>
        <text x="120" y="168" textAnchor="middle" style={lblW}>很多人都看见过</text>
        <text x="120" y="184" textAnchor="middle" style={lblW}>没有一个大人做了什么</text>
        <path d="M154 96 C 260 60, 340 52, 440 52" fill="none" stroke="#a83226" strokeWidth="2" />
        <path d="M154 124 C 260 160, 340 168, 440 168" fill="none" stroke="#7fb3d5" strokeWidth="2" />
        <rect x="440" y="28" width="240" height="52" rx="12" fill="#a83226" opacity="0.16" stroke="#a83226" />
        <text x="560" y="50" textAnchor="middle" style={{ fill: "#f3d9d2", fontFamily: fSerif, fontSize: 13.5, fontWeight: 700 }}>既然没人管，我来当法官</text>
        <text x="560" y="68" textAnchor="middle" style={lblW}>齐昭的结论</text>
        <rect x="440" y="140" width="240" height="52" rx="12" fill="#7fb3d5" opacity="0.13" stroke="#7fb3d5" />
        <text x="560" y="162" textAnchor="middle" style={{ fill: "#d7ebf7", fontFamily: fSerif, fontSize: 13.5, fontWeight: 700 }}>我不当法官，我只负责看见</text>
        <text x="560" y="180" textAnchor="middle" style={lblW}>傅天勤的结论</text>
      </svg>
    </figure>
  );
}

/* ---- 三层解答阶梯 ---- */
export function LayersFig() {
  const rows = [
    { n: "第一层", t: "报复社会，远程入侵（金延煦）", c: "#8a93a6", w: "46%" },
    { n: "第二层", t: "为陈小满复仇的大人（警方主流）", c: "#b98f4e", w: "72%" },
    { n: "第三层", t: "齐昭", c: "#a83226", w: "100%" },
  ];
  return (
    <figure className="overflow-hidden rounded-2xl border border-line bg-card shadow-[0_18px_50px_-24px_rgba(28,36,52,0.35)]">
      <div className="border-b border-line bg-paper2/70 px-5 py-3">
        <span className="font-sanscn text-[12px] font-bold tracking-[0.22em] text-camphor">图示 · 三层解答：假答案必须足够强，真答案必须解释每一个细节</span>
      </div>
      <div className="space-y-2.5 px-5 py-5">
        {rows.map((r, i) => (
          <div key={r.n} className="flex items-center gap-3">
            <span className="font-sanscn w-14 shrink-0 text-[12px] font-bold" style={{ color: r.c }}>{r.n}</span>
            <div className="h-10 rounded-lg transition-all" style={{ width: r.w, background: `linear-gradient(90deg, ${r.c}2e, ${r.c}14)`, border: `1.4px solid ${r.c}` }}>
              <span className="font-serifcn flex h-full items-center px-3 text-[13.5px] font-bold whitespace-nowrap text-ink sm:text-[14.5px]">{r.t}</span>
            </div>
            {i < 2 ? <span className="font-sanscn shrink-0 text-[11px] font-bold text-seal">被推翻 ↓</span> : <span className="font-sanscn shrink-0 text-[11px] font-bold text-seal">决定性证据 · 橡皮断面</span>}
          </div>
        ))}
      </div>
    </figure>
  );
}

/* ---- 四部结构弧 ---- */
export function ChapterArcFig() {
  const parts = [
    { t: "第一部　星期五", s: "第一至四章 · 幕间一", c: "#2e6f9e" },
    { t: "第二部　大人们", s: "第五至九章 · 幕间二", c: "#22473a" },
    { t: "第三部　孩子们", s: "第十至十四章", c: "#b98f4e" },
    { t: "第四部　第八瓶水", s: "第十五至十七章", c: "#a83226" },
  ];
  return (
    <figure className="overflow-hidden rounded-2xl border border-line bg-card shadow-[0_18px_50px_-24px_rgba(28,36,52,0.35)]">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line bg-paper2/70 px-5 py-3">
        <span className="font-sanscn text-[12px] font-bold tracking-[0.22em] text-camphor">图示 · 全卷结构：序章 — 四部十七章 — 尾声</span>
        <span className="font-sanscn text-[11px] text-faint">正文约九万字</span>
      </div>
      <div className="grid gap-2.5 px-5 py-5 sm:grid-cols-[auto_1fr_1fr_1fr_1fr_auto] sm:items-stretch">
        <div className="flex items-center justify-center rounded-xl border border-dashed border-faint/60 px-3 py-3 text-center">
          <div><div className="font-serifcn text-[13px] font-bold text-ink">序章</div><div className="font-sanscn mt-0.5 text-[11px] text-faint">橡皮 · 二〇二六年</div></div>
        </div>
        {parts.map((p) => (
          <a key={p.t} href={`#${p.t.startsWith("第一部") ? "part-friday" : p.t.startsWith("第二部") ? "part-adults" : p.t.startsWith("第三部") ? "part-children" : "part-eighth"}`} className="group rounded-xl border px-3 py-3 transition hover:-translate-y-0.5" style={{ borderColor: p.c, background: `${p.c}10` }}>
            <div className="font-serifcn text-[13.5px] font-bold text-ink group-hover:underline">{p.t}</div>
            <div className="font-sanscn mt-0.5 text-[11px] text-ink2">{p.s}</div>
          </a>
        ))}
        <div className="flex items-center justify-center rounded-xl border border-dashed border-faint/60 px-3 py-3 text-center">
          <div><div className="font-serifcn text-[13px] font-bold text-ink">尾声</div><div className="font-sanscn mt-0.5 text-[11px] text-faint">吉苑路十七号</div></div>
        </div>
      </div>
    </figure>
  );
}

/* ---- 人物关系：以陈小满为圆心 ---- */
export function RelationFig() {
  const nodes: { x: number; y: number; name: string; sub: string; r?: number; main?: boolean }[] = [
    { x: 360, y: 150, name: "陈小满", sub: "已故", r: 40, main: true },
    { x: 130, y: 62, name: "齐昭", sub: "唯一的朋友", r: 30 },
    { x: 590, y: 62, name: "贺子航一伙", sub: "草帽 · 过路费", r: 32 },
    { x: 118, y: 238, name: "王秀兰", sub: "母亲 · 保洁员", r: 30 },
    { x: 602, y: 238, name: "邱建国", sub: "老乡 · 补货员", r: 30 },
    { x: 360, y: 268, name: "傅天勤", sub: "坐进他的空桌", r: 30 },
  ];
  const edges: [number, number][] = [[0, 1], [0, 2], [0, 3], [0, 4], [0, 5], [1, 4], [1, 3]];
  return (
    <figure className="overflow-hidden rounded-2xl border border-line bg-card shadow-[0_18px_50px_-24px_rgba(28,36,52,0.35)]">
      <div className="border-b border-line bg-paper2/70 px-5 py-3">
        <span className="font-sanscn text-[12px] font-bold tracking-[0.22em] text-camphor">图示 · 人物关系（以陈小满为圆心）</span>
      </div>
      <svg viewBox="0 0 720 320" className="block h-auto w-full" role="img" aria-label="陈小满位于圆心，与齐昭、贺子航一伙、王秀兰、邱建国、傅天勤相连">
        {edges.map(([a, b], i) => (
          <line key={i} x1={nodes[a].x} y1={nodes[a].y} x2={nodes[b].x} y2={nodes[b].y} stroke={a === 0 ? "#b98f4e" : "#8a93a6"} strokeWidth={a === 0 ? 1.6 : 1.1} strokeDasharray={a === 0 ? "" : "4 3"} opacity="0.75" />
        ))}
        {nodes.map((n) => (
          <g key={n.name}>
            <circle cx={n.x} cy={n.y} r={n.r} fill={n.main ? "#1c2434" : "#fffdf6"} stroke={n.main ? "#1c2434" : "#46536a"} strokeWidth="1.6" />
            <text x={n.x} y={n.y - 1} textAnchor="middle" style={{ fill: n.main ? "#f6f1e6" : "#1c2434", fontFamily: fSerif, fontSize: n.main ? 14 : 12.5, fontWeight: 700 }}>{n.name}</text>
            <text x={n.x} y={n.y + 15} textAnchor="middle" style={{ fill: n.main ? "#b9c4d8" : "#8a93a6", fontFamily: fSans, fontSize: 9.5 }}>{n.sub}</text>
          </g>
        ))}
        <text x="245" y="86" style={lbl}>鸭子橡皮</text>
        <text x="452" y="86" style={lbl}>扔草帽 · 收「过路费」</text>
        <text x="238" y="262" style={lbl}>每周五的一瓶水</text>
        <text x="470" y="262" style={lbl}>钥匙串上的鸭子橡皮</text>
      </svg>
    </figure>
  );
}
