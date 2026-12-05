import { useMemo, useState } from "react";
import { Check, ShieldCheck, RotateCcw, Lock } from "lucide-react";

const ITEMS = [
  { k: "goggles", t: "MK-IV 护目镜检查", d: "封签完整 · 液晶快门失电测试全黑 · 叠层无划伤（§01.2）" },
  { k: "lux", t: "照度确认", d: "遥测三探头一致读数 ≥ 85,000 lx，灯阵无告警（§01.1）" },
  { k: "pair", t: "双人在岗", d: "第二名持证人员在观察窗值守，通讯测试完成（R2 双人核对）" },
  { k: "timer", t: "驻留计时", d: "本次 ≤ 20 min，月累计余量已核对（§01.5）" },
];

/** 进入单元前的核查演示：四项全部确认后签发本次准入 */
export default function EntryChecklist() {
  const [done, setDone] = useState<Record<string, boolean>>({});
  const [granted, setGranted] = useState<string | null>(null);
  const count = ITEMS.filter((i) => done[i.k]).length;
  const all = count === ITEMS.length;
  const stamp = useMemo(
    () => new Date().toLocaleTimeString("zh-CN", { hour12: false }),
    [granted]
  );

  if (granted) {
    return (
      <div className="my-6 overflow-hidden rounded-[4px] border border-[var(--accent-border)] bg-[var(--accent-bg)]">
        <div className="flex flex-wrap items-center gap-4 px-5 py-4">
          <ShieldCheck size={26} className="shrink-0 text-[var(--accent)]" />
          <div className="min-w-0 flex-1">
            <div className="text-[14px] font-semibold text-[var(--text)]">本次准入已签发（演示）</div>
            <div className="mono mt-1 text-[10px] tracking-[0.12em] text-[var(--muted)]">
              ST-11 · {granted} · 计时 20:00 开始 · 安全官保留随时暂停权
            </div>
          </div>
          <button
            onClick={() => { setGranted(null); setDone({}); }}
            className="flex items-center gap-2 rounded-[3px] border border-[var(--border2)] px-3 py-2 text-[var(--muted)] transition-colors hover:border-[var(--accent-border)] hover:text-[var(--accent)]"
          >
            <RotateCcw size={12} /><span className="mono text-[9.5px] tracking-[0.15em]">重新演示</span>
          </button>
        </div>
        <div className="border-t border-[var(--accent-border)] px-5 py-2.5 text-[11px] leading-[1.8] text-[var(--subtle)]">
          提示：真实准入由值班安全官签发并留痕，本演示不产生任何授权。离开时请确认单元内无任何新增阴影源——包括你自己的工具包。
        </div>
      </div>
    );
  }

  return (
    <div className="my-6 overflow-hidden rounded-[4px] border border-[var(--border2)] bg-[var(--panel)]">
      <div className="flex items-center gap-3 border-b border-[var(--border)] px-4 py-2.5">
        <Lock size={12} className="text-[var(--accent)]" />
        <span className="microlabel text-[var(--muted)]!">进入单元核查 · 交互演示</span>
        <span className="mono ml-auto text-[10px] tracking-[0.15em] text-[var(--subtle)]">
          {count} / {ITEMS.length}
        </span>
      </div>
      <div className="grid grid-cols-1 gap-2.5 p-4 sm:grid-cols-2">
        {ITEMS.map((it) => (
          <button
            key={it.k}
            type="button"
            onClick={() => setDone((d) => ({ ...d, [it.k]: !d[it.k] }))}
            className={`check-row ${done[it.k] ? "done" : ""}`}
            aria-pressed={!!done[it.k]}
          >
            <span className="check-box"><Check size={12} strokeWidth={3} /></span>
            <span>
              <span className="block text-[12.5px] font-medium text-[var(--text)]">{it.t}</span>
              <span className="mt-0.5 block text-[10.5px] leading-[1.7] text-[var(--subtle)]">{it.d}</span>
            </span>
          </button>
        ))}
      </div>
      <div className="flex items-center gap-4 border-t border-[var(--border)] px-4 py-3">
        <div className="h-1 flex-1 overflow-hidden rounded bg-[var(--border)]">
          <div className="h-full rounded bg-[var(--accent)] transition-all duration-500" style={{ width: `${(count / ITEMS.length) * 100}%` }} />
        </div>
        <button
          type="button"
          disabled={!all}
          onClick={() => setGranted(stamp)}
          className={`rounded-[3px] px-4 py-2 font-medium transition-all ${
            all
              ? "bg-[var(--accent)] text-[#141105] shadow-[0_0_18px_rgba(230,185,79,0.35)] hover:brightness-110"
              : "cursor-not-allowed bg-[var(--panel2)] text-[var(--subtle)]"
          } text-[12px]`}
        >
          {all ? "签发本次准入 →" : "完成全部核查后签发"}
        </button>
      </div>
    </div>
  );
}
