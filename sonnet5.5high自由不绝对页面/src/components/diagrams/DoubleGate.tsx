import { useCallback, useEffect, useRef, useState } from "react";
import Infog, { CrossIcon, LockIcon } from "./Infog";
import { useInView } from "../../lib/hooks";

interface Lane {
  name: string;
  tag: string;
  start: { t: string; s: string };
  gate: string[];
  gateNote: string;
  end: { t: string; s: string };
}

const LANES: Lane[] = [
  {
    name: "动机产生",
    tag: "思想预检与自我阉割",
    start: { t: "产生偏离社会轨道的原始冲动", s: "例如杀人或夺取他人财产" },
    gate: ["法律的威慑", "道德的谴责", "自我良心的拷问"],
    gateNote: "权衡利弊：对稳定生活的依恋、对漫长刑期的恐惧、不愿亡命天涯的理性计算",
    end: { t: "动机在萌芽阶段就达成了自我否定", s: "并非物理条件不允许，而是抽象规则已内化为心理机制" },
  },
  {
    name: "能力施展",
    tag: "切断能力与结果的联系",
    start: { t: "冲破道德防线，物理能力完全具备", s: "拥有充足的资金和健全的四肢" },
    gate: ["无形的规则网络", "抽象的法律秩序"],
    gateNote: "在某些实施严格管制的地区",
    end: { t: "无法在商店里直接购买到一把普通的菜刀", s: "阻碍他的，不是物理行走能力，也不是语言沟通能力" },
  },
];

function LaneCard({ lane, stage }: { lane: Lane; stage: number }) {
  const blocked = stage >= 2;
  return (
    <div className="relative min-w-0 border border-rule bg-[var(--paper)]/40 p-4 pb-5">
      <div className="mb-4 flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
        <h4 className="m-0 text-[1.35rem] font-normal" style={{ fontFamily: "var(--font-brush)", letterSpacing: "0.06em" }}>
          {lane.name}
        </h4>
        <span className="text-right text-[0.72rem] tracking-[0.1em] text-accent">{lane.tag}</span>
      </div>

      {/* 起点 */}
      <Node on={stage >= 1} k="起点" t={lane.start.t} s={lane.start.s} />
      <Link on={stage >= 2} />

      {/* 关卡 */}
      <div className="relative">
        <div className={"relative overflow-hidden border-2 p-3 transition-colors duration-500 " + (blocked ? "border-accent" : "border-rule")}>
          {/* 落下的栅栏 */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background: "repeating-linear-gradient(90deg, var(--accent) 0 3px, transparent 3px 18px)",
              opacity: blocked ? 0.26 : 0,
              transform: blocked ? "translateY(0)" : "translateY(-100%)",
              transition: "transform .7s cubic-bezier(.6,0,.2,1), opacity .7s",
            }}
          />

          <p className="relative m-0 mb-2 flex items-center gap-1.5 text-[0.7rem] font-semibold tracking-[0.25em] text-faint">
            <LockIcon size={14} /> 关卡
          </p>
          <div className="relative flex flex-wrap gap-1.5">
            {lane.gate.map((g) => (
              <span key={g} className="border border-rule bg-card px-2 py-0.5 text-[0.88rem]">
                {g}
              </span>
            ))}
          </div>
          <p className="relative mb-0 mt-2.5 text-[0.8rem] leading-relaxed text-muted">{lane.gateNote}</p>
        </div>
      </div>
      <Link on={stage >= 3} dead />

      {/* 终点 */}
      <Node on={stage >= 3} k="结果" t={lane.end.t} s={lane.end.s} bad />
    </div>
  );
}

function Node({ on, k, t, s, bad }: { on: boolean; k: string; t: string; s: string; bad?: boolean }) {
  return (
    <div
      className="flex gap-3 transition-all duration-700"
      style={{ opacity: on ? 1 : 0.28, transform: on ? "none" : "translateY(4px)" }}
    >
      <span
        className={"mt-1 grid h-6 w-6 flex-none place-items-center rounded-full border-2 " + (bad && on ? "border-accent bg-accent text-[var(--accent-ink)]" : "border-ink")}
      >
        {bad && on ? <CrossIcon size={12} /> : <i className="block h-2 w-2 rounded-full bg-ink" />}
      </span>
      <div className="min-w-0">
        <p className="m-0 text-[0.68rem] font-semibold tracking-[0.25em] text-faint">{k}</p>
        <p className="m-0 text-[1rem] font-semibold leading-snug">{t}</p>
        <p className="m-0 mt-0.5 text-[0.82rem] leading-relaxed text-muted">{s}</p>
      </div>
    </div>
  );
}

function Link({ on, dead }: { on: boolean; dead?: boolean }) {
  return (
    <div className="my-1 ml-[11px] h-8 w-[2px] overflow-hidden bg-rule">
      <i
        className={"block w-full " + (dead ? "bg-accent" : "bg-ink")}
        style={{ height: on ? "100%" : "0%", transition: "height .8s ease" }}
      />
    </div>
  );
}

export default function DoubleGate() {
  const [ref, seen] = useInView<HTMLDivElement>(0.35);
  const [stage, setStage] = useState(0);
  const timers = useRef<number[]>([]);

  const run = useCallback(() => {
    timers.current.forEach((t) => window.clearTimeout(t));
    timers.current = [];
    setStage(0);
    [350, 1250, 2250, 3150].forEach((ms, i) => {
      timers.current.push(window.setTimeout(() => setStage(i + 1), ms));
    });
  }, []);

  useEffect(() => {
    if (seen) run();
    return () => timers.current.forEach((t) => window.clearTimeout(t));
  }, [seen, run]);

  return (
    <Infog
      tag="贰"
      title="两道关卡，层层设防"
      lead="同一个冲动，从“动机”和“能力”两个维度被规训。"
      src="这种后天社会构念对绝对自由的抹杀，是全方位且极具隐蔽性的，它分别从“动机产生”与“能力施展”这两个维度对个体进行了深度的规训。"
    >
      <div ref={ref} className="grid gap-5 md:grid-cols-2">
        {LANES.map((l) => (
          <LaneCard key={l.name} lane={l} stage={stage} />
        ))}
      </div>
      <div className="mt-5 flex justify-center">
        <button type="button" className="chip" onClick={run}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M20 12a8 8 0 1 1-2.6-5.9M20 4v5h-5" /></svg>
          重新推演
        </button>
      </div>
    </Infog>
  );
}
