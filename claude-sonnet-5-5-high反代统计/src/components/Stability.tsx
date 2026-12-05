import { useMemo, useRef, useState } from "react";
import { DATA } from "../lib/engine";
import { fix, int, pct } from "../lib/format";
import { Reveal, useSize } from "../lib/hooks";
import { Note, Sheet } from "./Sheet";

const CODE_NOTE: Record<string, string> = {
  "200": "成功",
  "408": "请求超时",
  "429": "触发限流",
  "502": "上游网关错误",
  "503": "服务暂不可用",
  "400": "请求参数错误",
  "404": "未找到",
  "403": "被拒绝",
  "401": "凭证无效",
  "504": "上游网关超时",
  "402": "额度 / 付费要求",
  "409": "冲突",
  "500": "服务内部错误",
  "413": "请求体过大",
};

/** 日志里的 emoji 在没有彩色字体的环境里会变成方块，显示时换成同义的普通符号（原文数据不改） */
const clean = (s: string) => s.replace(/✅/g, "√").replace(/⚠️?/g, "△").replace(/❌/g, "×");
const T0 = Date.UTC(2026, 10, 11, 1, 26, 13);
const two = (n: number) => String(n).padStart(2, "0");
const fmtT = (s: number) => {
  const d = new Date(T0 + s * 1000);
  return `${two(d.getUTCMonth() + 1)}-${two(d.getUTCDate())} ${two(d.getUTCHours())}:${two(d.getUTCMinutes())}:${two(d.getUTCSeconds())}`;
};
const dayKey = (s: number) => {
  const d = new Date(T0 + s * 1000);
  return `${two(d.getUTCMonth() + 1)}-${two(d.getUTCDate())}`;
};

const LV_COLOR = ["#8b7f6e", "#9fb3a6", "#c9a14a", "#c2402a"];
const LV_TEXT = ["text-ink-3", "text-jade", "text-gold", "text-cinnabar"];

function StatusBars() {
  const fails = DATA.status.filter((s) => s.code !== "200");
  const ok = DATA.status.find((s) => s.code === "200")!;
  const max = Math.max(...fails.map((f) => f.requests));
  const waitH = (s: { requests: number; avgMs: number }) => (s.requests * s.avgMs) / 3.6e6;
  const totalFail = fails.reduce((s, f) => s + f.requests, 0);
  const totalWait = fails.reduce((s, f) => s + waitH(f), 0);
  return (
    <div>
      <div className="flex flex-wrap gap-x-10 gap-y-4 items-end pb-5 border-b-2 border-ink">
        <div>
          <div className="zh-label">成功（200）</div>
          <div className="disp font-black text-[clamp(40px,6vw,64px)] leading-none text-jade num-disp">{int(ok.requests)}</div>
          <div className="num text-[12px] text-ink-3 mt-1">平均 {fix(ok.avgMs / 1000, 1)} 秒</div>
        </div>
        <div>
          <div className="zh-label">失败（非 200）</div>
          <div className="disp font-black text-[clamp(40px,6vw,64px)] leading-none text-cinnabar num-disp">{int(totalFail)}</div>
          <div className="num text-[12px] text-ink-3 mt-1">占请求 {pct(totalFail / DATA.totals.requests, 2)}</div>
        </div>
        <div>
          <div className="zh-label">失败累计空等（耗时 × 次数）</div>
          <div className="disp font-black text-[clamp(40px,6vw,64px)] leading-none num-disp">{fix(totalWait, 1)}<span className="text-[0.4em] ml-1">小时</span></div>
          <div className="num text-[12px] text-ink-3 mt-1">估算：以各状态码平均耗时计</div>
        </div>
      </div>
      <div className="hidden sm:grid grid-cols-[72px_minmax(0,1fr)_72px_84px_92px] gap-x-3 py-2 zh-label !text-[12px] border-b border-ink/50">
        <span>状态码</span>
        <span>次数</span>
        <span className="text-right">次数</span>
        <span className="text-right">平均耗时</span>
        <span className="text-right">累计空等</span>
      </div>
      {fails.map((f) => (
        <div key={f.code} className="py-2 border-b border-dashed border-rule sm:grid sm:grid-cols-[72px_minmax(0,1fr)_72px_84px_92px] gap-x-3 items-center">
          <div className="flex items-baseline gap-2 sm:block">
            <b className="num text-[16px]">{f.code}</b>
            <span className="text-[12px] text-ink-3 sm:block">{CODE_NOTE[f.code]}</span>
          </div>
          <div className="h-[12px] bg-paper-3/60 my-1.5 sm:my-0">
            <div className="h-full" style={{ width: `${(f.requests / max) * 100}%`, background: f.code === "408" ? "#c2402a" : "#8b7f6e" }} />
          </div>
          <div className="num text-[13px] sm:text-right flex justify-between sm:block">
            <span className="sm:hidden text-ink-3">次数</span>
            {int(f.requests)}
          </div>
          <div className="num text-[13px] sm:text-right flex justify-between sm:block">
            <span className="sm:hidden text-ink-3">平均耗时</span>
            {fix(f.avgMs / 1000, 1)}s
          </div>
          <div className="num text-[13px] sm:text-right font-semibold flex justify-between sm:block">
            <span className="sm:hidden text-ink-3 font-normal">累计空等</span>
            {fix(waitH(f), 1)} h
          </div>
        </div>
      ))}
    </div>
  );
}

function LogDays() {
  const [ref, w] = useSize<HTMLDivElement>();
  const L = DATA.logs;
  const { keys, data, max } = useMemo(() => {
    const m: Record<string, number[]> = {};
    for (const r of L.rows) {
      const k = dayKey(r[0]);
      (m[k] ||= [0, 0, 0, 0])[r[1]]++;
    }
    const keys = Object.keys(m).sort();
    const max = Math.max(...keys.map((k) => m[k].reduce((a, b) => a + b, 0)));
    return { keys, data: m, max };
  }, [L]);
  const H = 220;
  const Lm = 44;
  const B = 34;
  const iw = w - Lm - 4;
  const step = iw / keys.length;
  const nice = Math.ceil(max / 200) * 200;
  const yy = (v: number) => 8 + (H - 8 - B) * (1 - v / nice);
  return (
    <div ref={ref} className="w-full">
      {w > 0 && (
        <svg width={w} height={H} role="img" aria-label="每日网关日志条数，按级别堆叠" style={{ display: "block" }}>
          {[0, nice / 2, nice].map((t) => (
            <g key={t}>
              <line x1={Lm} x2={Lm + iw} y1={yy(t)} y2={yy(t)} stroke="#1b1713" strokeOpacity={t ? 0.14 : 0.8} strokeDasharray={t ? "2 4" : undefined} />
              <text x={Lm - 6} y={yy(t) + 4} textAnchor="end" fontFamily="JetBrains Mono, monospace" fontSize="12" fill="#695f4f">{int(t)}</text>
            </g>
          ))}
          {keys.map((k, i) => {
            let acc = 0;
            const bw = Math.max(5, step * 0.7);
            const x = Lm + i * step + (step - bw) / 2;
            return (
              <g key={k}>
                {[0, 1, 2, 3].map((lv) => {
                  const v = data[k][lv];
                  if (!v) return null;
                  const y0 = yy(acc);
                  acc += v;
                  return <rect key={lv} x={x} y={yy(acc)} width={bw} height={Math.max(0, y0 - yy(acc) - 0.5)} fill={LV_COLOR[lv]} />;
                })}
                {i % (step < 22 ? 2 : 1) === 0 && (
                  <text x={x + bw / 2} y={H - 14} textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="12" fill="#4a4237">
                    {k.slice(3)}
                  </text>
                )}
              </g>
            );
          })}
          <text x={Lm} y={H - 0.5} fontFamily="JetBrains Mono, Noto Serif SC, monospace" fontSize="12" fill="#695f4f">{keys[0].slice(0, 2)} 月 → {keys[keys.length - 1].slice(0, 2)} 月</text>
        </svg>
      )}
      <div className="flex flex-wrap gap-4 mt-2 text-[13px]">
        {L.levels.map((lv, i) => (
          <span key={lv} className="inline-flex items-center gap-1.5">
            <i className="inline-block w-2.5 h-2.5" style={{ background: LV_COLOR[i] }} />
            {lv}
          </span>
        ))}
      </div>
    </div>
  );
}

function TopPatterns() {
  const L = DATA.logs;
  const list = useMemo(() => {
    const m = new Map<string, { n: number; lv: number }>();
    for (const r of L.rows) {
      const k = clean(L.msgs[r[3]]).replace(/[0-9a-f]{10,}/gi, "#").replace(/\d+/g, "#");
      const o = m.get(k);
      if (o) o.n++;
      else m.set(k, { n: 1, lv: r[1] });
    }
    return [...m.entries()].sort((a, b) => b[1].n - a[1].n).slice(0, 10);
  }, [L]);
  const max = list[0][1].n;
  return (
    <div className="border-t-2 border-ink">
      {list.map(([k, v]) => (
        <div key={k} className="py-2.5 border-b border-dashed border-rule">
          <div className="flex gap-3 items-start">
            <span className={`tag shrink-0 ${LV_TEXT[v.lv]} mt-0.5`}>{L.levels[v.lv]}</span>
            <span className="text-[13px] leading-[1.6] min-w-0 break-words">{k}</span>
            <b className="num text-[14px] ml-auto shrink-0">{int(v.n)}</b>
          </div>
          <div className="h-[4px] bg-paper-3/60 mt-1.5">
            <div className="h-full bg-ink-3" style={{ width: `${(v.n / max) * 100}%` }} />
          </div>
        </div>
      ))}
    </div>
  );
}

function LogBook() {
  const L = DATA.logs;
  const [lv, setLv] = useState<boolean[]>([true, true, true, true]);
  const [cat, setCat] = useState("all");
  const [q, setQ] = useState("");
  const [desc, setDesc] = useState(true);
  const box = useRef<HTMLDivElement>(null);
  const [st, setSt] = useState(0);
  const rowH = 52;
  const H = 468;
  const rows = useMemo(() => {
    const ql = q.trim().toLowerCase();
    let r = L.rows.filter((x) => lv[x[1]] && (cat === "all" || L.cats[x[2]] === cat) && (!ql || L.msgs[x[3]].toLowerCase().includes(ql)));
    if (desc) r = r.slice().reverse();
    return r;
  }, [lv, cat, q, desc, L]);
  const start = Math.max(0, Math.floor(st / rowH) - 4);
  const n = Math.ceil(H / rowH) + 8;
  const slice = rows.slice(start, start + n);
  return (
    <div>
      <div className="flex flex-wrap gap-2 items-center mb-3">
        {L.levels.map((l, i) => (
          <button key={l} className={`btn !min-h-9 !px-3 text-[13px] ${lv[i] ? "on" : ""}`} aria-pressed={lv[i]} onClick={() => setLv((a) => a.map((x, j) => (j === i ? !x : x)))}>
            {l}
          </button>
        ))}
        <select aria-label="分类" value={cat} onChange={(e) => setCat(e.target.value)} className="btn !min-h-9 !px-2 text-[13px] bg-paper">
          <option value="all">全部分类</option>
          {L.cats.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
        <input
          aria-label="搜索日志"
          placeholder="搜索 如：429、已恢复、签到"
          value={q}
          onChange={(e) => {
            setQ(e.target.value);
            setSt(0);
            box.current?.scrollTo(0, 0);
          }}
          className="flex-1 min-w-[160px] min-h-9 px-3 border border-ink bg-white/60 text-[14px]"
        />
        <button className="btn !min-h-9 !px-3 text-[13px]" onClick={() => setDesc((d) => !d)}>
          {desc ? "新 → 旧" : "旧 → 新"}
        </button>
      </div>
      <div className="label mb-1.5">
        {int(rows.length)} / {int(L.rows.length)} 条
      </div>
      <div ref={box} onScroll={(e) => setSt(e.currentTarget.scrollTop)} className="scroll-thin overflow-y-auto border-y-2 border-ink bg-white/40" style={{ height: H }} tabIndex={0} aria-label="网关日志">
        <div style={{ height: rows.length * rowH, position: "relative" }}>
          {slice.map((r, i) => (
            <div key={start + i} className="absolute left-0 right-0 px-3 border-b border-dashed border-rule flex items-start gap-3" style={{ top: (start + i) * rowH, height: rowH, paddingTop: 7 }}>
              <div className="shrink-0 w-[86px] num text-[12px] leading-[1.45]">
                <div className="text-ink-2">{fmtT(r[0]).slice(0, 5)}</div>
                <div className="text-ink-3">{fmtT(r[0]).slice(6)}</div>
              </div>
              <div className="shrink-0 w-[62px]">
                <span className={`tag !h-[20px] ${LV_TEXT[r[1]]}`}>{L.levels[r[1]]}</span>
              </div>
              <div className="min-w-0 text-[12.5px] leading-[1.5] break-words" style={{ display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" }} title={clean(L.msgs[r[3]])}>
                <span className="text-ink-3 mr-1.5">{L.cats[r[2]]}</span>
                {clean(L.msgs[r[3]])}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function Stability() {
  return (
    <Sheet
      id="wen"
      no="柒"
      kicker="RELIABILITY"
      title={<>省钱的代价：<br className="sm:hidden" />等和重试</>}
      lede="免费额度是靠很多账号轮流顶上来的。失败请求不花钱，但花时间——尤其是 408：它们平均要等 98 秒才失败。"
    >
      <div className="grid xl:grid-cols-2 gap-x-14 gap-y-14">
        <Reveal>
          <div className="label mb-3">状态码分布</div>
          <StatusBars />
        </Reveal>
        <Reveal>
          <div className="label mb-3">网关日志 · 每天的声音（共 {int(DATA.logs.rows.length)} 条）</div>
          <LogDays />
          <div className="label mt-9 mb-2">出现最多的 10 种日志（数字已归一）</div>
          <TopPatterns />
        </Reveal>
      </div>
      <div className="mt-14">
        <Reveal>
          <div className="label mb-1">日志簿 · 全部 {int(DATA.logs.rows.length)} 条原文</div>
          <p className="text-[13.5px] text-ink-2 mb-4 max-w-[70ch]">时间为导出方本地时间；邮箱已打码。列表做了虚拟滚动，可按级别、分类、关键字筛选。</p>
          <LogBook />
          <div className="mt-6">
            <Note>
              日志里最多的两类看起来并不是转发故障：<b>「Wasm 插件调用已取消」</b>与<b>「余额查询失败」</b>多半是后台任务的噪声（推断）；真正影响转发的是「所有候选账号均已限额或禁用」——某个模型的账号池被额度耗尽时，网关只能直接报错。
            </Note>
          </div>
        </Reveal>
      </div>
    </Sheet>
  );
}
