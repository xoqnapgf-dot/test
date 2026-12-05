import { useMemo, useState } from "react";
import { poem } from "@/content/poem";
import { meter, skills, type Skill } from "@/content/skills";
import { KV, Notch, Section, SectionHeader, Slip, Sub } from "./Primitives";
import { cn } from "@/utils/cn";

/* ---------------- 律表 ---------------- */
function ToneChart() {
  return (
    <figure className="m-0 border border-ink/30 bg-paper-2/40 p-4 sm:p-6">
      <figcaption className="mb-4 flex flex-wrap items-baseline gap-x-6 gap-y-1 text-[0.85rem] text-ink-2">
        <span className="display text-[1.05rem] tracking-[0.3em] text-ink">律表</span>
        <span>○ 平</span>
        <span>● 仄</span>
        <span>◎ 韵</span>
        <span className="text-zhu">红 · 出律</span>
      </figcaption>
      <ol className="m-0 list-none space-y-1.5 p-0">
        {poem.lines.map((l, i) => {
          const sk = skills[i];
          return (
            <li
              key={l.text}
              className={cn(
                "grid grid-cols-[1.6rem_1fr] items-center gap-x-2 sm:grid-cols-[2rem_8.5rem_1fr_auto] sm:gap-x-4",
                l.broken && "text-zhu"
              )}
            >
              <span className="display text-[1.4rem] leading-none">{sk.char}</span>
              <span className="display order-3 col-span-2 text-[0.98rem] tracking-[0.12em] sm:order-none sm:col-span-1">{l.text}</span>
              <span className="display flex gap-[0.35em] text-[1.25rem] leading-none" aria-label={`平仄：${l.tones}`}>
                {l.tones.split("").map((t, j) => {
                  const isRhyme = j === 4 && l.rhyme;
                  return (
                    <span key={j} aria-hidden>
                      {isRhyme ? "◎" : t === "平" ? "○" : "●"}
                    </span>
                  );
                })}
              </span>
              <span className="hidden text-[0.8rem] tracking-[0.15em] text-ink-3 sm:inline">
                {sk.tone === "拗" ? "拗 · 不救" : `${sk.tone}式`}
                {l.note ? ` · ${l.note}` : ""}
              </span>
            </li>
          );
        })}
      </ol>
      <p className="mt-4 text-[0.85rem] leading-relaxed text-ink-3">
        每式以第二字定声：平式三（视、偿、泉），仄式四（削、刻、户、负），拗一（予）。联内相对：平对仄。联间相粘：仄粘仄、平粘平。第八句第二字当平而仄，与第七句同声——失对、出律，且不救。
      </p>
    </figure>
  );
}

/* ---------------- 式 ---------------- */
function SkillCard({ s }: { s: Skill }) {
  const toneColor = s.tone === "拗" ? "text-zhu" : s.tone === "仄" ? "text-ink" : "text-ink-3";
  return (
    <article className={cn("slip slip-grain flex flex-col p-5", s.tone === "拗" && "outline outline-1 outline-zhu/50")}>
      <header className="flex items-start gap-4">
        <span className={cn("display text-[3.4rem] leading-[0.9]", s.tone === "拗" && "text-zhu")}>{s.char}</span>
        <div className="min-w-0 flex-1 pt-1">
          <div className="display text-[1.15rem] tracking-[0.12em]">{s.verse}</div>
          <div className="mt-1 flex flex-wrap gap-x-3 gap-y-1 text-[0.8rem] tracking-[0.12em] text-ink-3">
            <span>第{["一", "二", "三", "四", "五", "六", "七", "八"][s.n - 1]}句</span>
            <span>第{["一", "二", "三", "四"][s.couplet - 1]}联 · {s.role}句</span>
            <span className={toneColor}>{s.tone === "拗" ? "拗 · 不救" : `${s.tone}式`}</span>
          </div>
        </div>
      </header>
      <dl className="mt-4 grid grid-cols-[3rem_1fr] gap-x-3 gap-y-1 border-y border-ink/20 py-2 text-[0.88rem]">
        <dt className="text-ink-3">费</dt>
        <dd className="m-0">{s.cost}</dd>
        <dt className="text-ink-3">及</dt>
        <dd className="m-0">{s.range}</dd>
      </dl>
      <ul className="m-0 mt-4 flex-1 list-none space-y-2 p-0">
        {s.effect.map((e) => (
          <li key={e.slice(0, 14)} className="flex gap-2.5 text-[0.95rem] leading-[1.8]">
            <Notch className="mt-[0.55em] text-ink/70" />
            <span>{e}</span>
          </li>
        ))}
      </ul>
      {s.variants && (
        <ul className="m-0 mt-4 list-none space-y-1 border-t border-ink/20 p-0 pt-3 text-[0.9rem]">
          {s.variants.map((v) => (
            <li key={v.k} className="flex gap-3">
              <span className="display shrink-0 text-ink-2">{v.k}</span>
              <span className="text-ink-2">{v.v}</span>
            </li>
          ))}
        </ul>
      )}
      {s.rule && (
        <p className="m-0 mt-4 text-[0.9rem] leading-relaxed">
          <span className="mr-2 text-zhu">规矩</span>
          {s.rule}
        </p>
      )}
    </article>
  );
}

/* ---------------- 试律 ---------------- */
type Step = { char: string; status: string; note: string; pain: number; cost: number; cls: string };

const baseCost: Record<string, number> = { 视: 0, 削: 8, 刻: 10, 偿: 0, 泉: 0, 户: 12, 负: 0, 予: 0 };
const byChar = Object.fromEntries(skills.map((s) => [s.char, s])) as Record<string, Skill>;
const partner = (s: Skill) => skills.find((x) => x.couplet === s.couplet && x.char !== s.char)!;

function evaluate(seq: string[]) {
  const steps: Step[] = [];
  let pain = 0;
  let last: Skill | null = null;
  let awaiting: Skill | null = null;
  let rescueable: Skill | null = null;
  let prevOk = false;
  let ended: "" | "石" | "王" = "";
  let chengpian = false;
  const doneOrder: number[] = [];
  let fuPending = false;

  const mark = (c: number) => {
    if (!doneOrder.includes(c)) doneOrder.push(c);
  };

  for (const ch of seq) {
    const s = byChar[ch];
    let status = "";
    let note = "";
    let cls = "text-ink";
    let base = baseCost[ch] ?? 0;
    if (prevOk && base > 0) base = Math.max(0, base - 2);
    let penalty = 0;

    if (fuPending) {
      if (ch === "予") {
        status = "倾";
        note = "第八句出律，不救。予一人：四勾，然后勾己。第七句这才落下——尽头是石身。";
        cls = "text-zhu";
        ended = "王";
        steps.push({ char: ch, status, note, pain, cost: 0, cls });
        break;
      }
      // 任何别的式：第七句落下
      status = "落";
      note = "第七句落下：入石身。这一战到头。";
      cls = "text-ink-3";
      ended = "石";
      steps.push({ char: "负", status, note, pain, cost: 0, cls });
      break;
    }

    if (ch === "予") {
      status = "失律";
      note = "予只能接在负之后。";
      cls = "text-zhu";
      pain += 15;
      steps.push({ char: ch, status, note, pain, cost: 15, cls });
      prevOk = false;
      last = s;
      continue;
    }

    if (ch === "负") {
      fuPending = true;
      const ok = !!last && !awaiting && !rescueable && last.tone === "仄";
      status = ok ? "合粘 · 悬" : last ? "拗 · 悬" : "起 · 悬";
      note = "第七句念出，悬着不落。下一式若是予，它等到予倾了才落；若是别的，立刻落下入石。";
      cls = ok ? "text-ink" : "text-gold";
      steps.push({ char: ch, status, note, pain, cost: 0, cls });
      prevOk = ok;
      last = s;
      continue;
    }

    if (!last) {
      if (s.role === "出") {
        status = "起";
        awaiting = s;
        prevOk = false;
        note = `第${["一", "二", "三", "四"][s.couplet - 1]}联起。下一式须接 ${partner(s).char}。`;
      } else {
        status = "失律";
        note = "对句不能起篇。";
        cls = "text-zhu";
        penalty = 15;
        prevOk = false;
      }
    } else if (rescueable) {
      if (partner(rescueable).char === ch) {
        status = "救";
        note = `接上 ${rescueable.char} 的对句，救回。诗从第${["一", "二", "三", "四"][rescueable.couplet - 1]}联续下去。`;
        mark(rescueable.couplet);
        awaiting = null;
        rescueable = null;
        prevOk = true;
      } else {
        status = "失律";
        note = "拗而不救。痛值 +15。";
        cls = "text-zhu";
        penalty = 15;
        rescueable = null;
        awaiting = s.role === "出" ? s : null;
        prevOk = false;
      }
    } else if (awaiting) {
      if (partner(awaiting).char === ch) {
        status = "合对";
        note = `${awaiting.char}${ch} 成联。`;
        mark(s.couplet);
        awaiting = null;
        prevOk = true;
      } else if (s.role === "出") {
        status = "拗";
        note = `丢下 ${awaiting.char} 不收，跳起新联。下一式接 ${partner(s).char} 可救。`;
        cls = "text-gold";
        rescueable = s;
        awaiting = null;
        prevOk = false;
      } else {
        status = "失律";
        note = `${awaiting.char} 未收，又用了别联的对句。无救，痛值 +15。`;
        cls = "text-zhu";
        penalty = 15;
        awaiting = null;
        prevOk = false;
      }
    } else {
      if (s.role === "出") {
        if (s.tone === last.tone) {
          status = "合粘";
          note = `${last.char}（${last.tone}）粘 ${ch}（${s.tone}）。下一式须接 ${partner(s).char}。`;
          awaiting = s;
          prevOk = true;
        } else {
          status = "拗";
          note = `失粘：${last.char} 是${last.tone}，${ch} 是${s.tone}。下一式接 ${partner(s).char} 可救。`;
          cls = "text-gold";
          rescueable = s;
          prevOk = false;
        }
      } else {
        status = "失律";
        note = "一联已收，不能再接对句。痛值 +15。";
        cls = "text-zhu";
        penalty = 15;
        prevOk = false;
      }
    }

    pain += base + penalty;
    const cost = base + penalty;

    if (!chengpian && doneOrder.length >= 3 && doneOrder[0] === 1 && doneOrder[1] === 2 && doneOrder[2] === 3) {
      chengpian = true;
      pain = 0;
      status += " · 成篇";
      note += " 前三联按序走完：痛值清零，下一次偿不限一人。";
      cls = "text-zhu";
    }

    if (pain >= 100) {
      pain = 100;
      ended = "石";
      note += " 痛值到一百，入石。";
    }

    steps.push({ char: ch, status, note, pain, cost, cls });
    last = s;
    if (ended) break;
  }

  return { steps, pain, ended, fuPending, awaiting, rescueable, chengpian };
}

function MeterPlayground() {
  const [seq, setSeq] = useState<string[]>([]);
  const r = useMemo(() => evaluate(seq), [seq]);
  const finished = r.ended !== "";
  const lastStep = r.steps[r.steps.length - 1];

  const canUse = (ch: string) => {
    if (finished) return false;
    if (r.fuPending) {
      // 第七句悬着：予接上就倾；别的式会让第七句落下（结束）；负不能重复
      return ch !== "负";
    }
    if (ch === "予") return false; // 只能接在负之后
    return true;
  };

  const presets: { k: string; v: string[] }[] = [
    { k: "合律全篇", v: ["视", "削", "刻", "偿", "泉", "户", "负", "予"] },
    { k: "一联", v: ["视", "削", "负"] },
    { k: "拗而救", v: ["视", "刻", "偿"] },
    { k: "失律", v: ["视", "偿", "削"] },
  ];

  return (
    <div className="border border-ink/30 bg-paper-2/40 p-4 sm:p-6">
      <div className="flex flex-wrap items-baseline justify-between gap-3">
        <h4 className="display m-0 text-[1.2rem] tracking-[0.25em]">试律</h4>
        <div className="flex flex-wrap gap-2 text-[0.82rem]">
          {presets.map((p) => (
            <button
              key={p.k}
              type="button"
              onClick={() => setSeq(p.v)}
              className="border border-ink/30 px-2 py-0.5 tracking-[0.1em] text-ink-2 hover:border-ink"
            >
              {p.k}
            </button>
          ))}
          <button
            type="button"
            onClick={() => setSeq([])}
            className="border border-zhu/60 px-2 py-0.5 tracking-[0.1em] text-zhu"
          >
            重来
          </button>
        </div>
      </div>
      <p className="mt-2 text-[0.88rem] leading-relaxed text-ink-2">按次序点八式，看它合律、拗、救、失律；看痛值怎么涨，到七十开狂身，到一百入石。</p>

      {/* 八式按钮 */}
      <div className="mt-4 grid grid-cols-4 gap-2 sm:grid-cols-8">
        {skills.map((s) => {
          const enabled = canUse(s.char);
          return (
            <button
              key={s.char}
              type="button"
              disabled={!enabled}
              onClick={() => setSeq((q) => [...q, s.char])}
              className={cn(
                "slip slip-grain flex flex-col items-center py-2 transition-transform",
                enabled ? "hover:-translate-y-0.5" : "opacity-35"
              )}
              aria-label={`${s.char}（${s.tone === "拗" ? "拗" : s.tone + "式"}）`}
            >
              <span className={cn("display text-[1.9rem] leading-none", s.tone === "拗" && "text-zhu")}>{s.char}</span>
              <span className="mt-1 text-[0.78rem] tracking-[0.1em] text-ink-3">
                {s.tone === "拗" ? "拗" : s.tone}
                {baseCost[s.char] ? ` +${baseCost[s.char]}` : ""}
              </span>
            </button>
          );
        })}
      </div>

      {/* 痛值 */}
      <div className="mt-5">
        <div className="flex items-baseline justify-between text-[0.82rem] text-ink-3">
          <span>
            痛 <span className="display text-[1.3rem] text-ink">{r.pain}</span>
            <span className="ml-2">{r.pain >= 100 ? "入石" : r.pain >= 70 ? "狂身可开" : ""}</span>
          </span>
          <span>0 — 70 — 100</span>
        </div>
        <div className="relative mt-1 h-3 border border-ink/40 bg-paper">
          <div className="h-full bg-ink/80 transition-[width] duration-300" style={{ width: `${r.pain}%` }} />
          <span className="absolute top-0 h-full w-px bg-zhu" style={{ left: "70%" }} aria-hidden />
        </div>
      </div>

      {/* 已走的句 */}
      <ol className="m-0 mt-5 flex min-h-[3.4rem] list-none flex-wrap gap-2 p-0" aria-label="已走的式">
        {r.steps.length === 0 && <li className="text-[0.88rem] text-ink-3">还没起句。</li>}
        {r.steps.map((st, i) => (
          <li key={i} className={cn("slip flex items-center gap-2 px-2 py-1", st.cls)}>
            <span className="display text-[1.3rem] leading-none">{st.char}</span>
            <span className="text-[0.78rem] tracking-[0.1em]">{st.status}</span>
          </li>
        ))}
      </ol>
      {lastStep && (
        <p className={cn("m-0 mt-3 text-[0.92rem] leading-relaxed", lastStep.cls)}>
          {lastStep.note}
          {finished && r.ended === "石" && <span className="ml-2 text-ink-3">（重来，或者走回去。）</span>}
        </p>
      )}
    </div>
  );
}

export function Bashi() {
  return (
    <Section id="bashi">
      <SectionHeader num="卷七" title="律 · 八式" note="他只守一条法，是他自己写的。" />
      <p className="prose-ky measure">{meter.intro}</p>

      <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-[1.1fr_1fr] lg:items-start">
        <ToneChart />
        <KV items={meter.rules} kClass="text-zhu" />
      </div>

      <Sub>八式</Sub>
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        {skills.map((s) => (
          <SkillCard key={s.n} s={s} />
        ))}
      </div>

      <Sub>试律</Sub>
      <MeterPlayground />

      <Slip className="max-w-[30rem]">我不是来报仇的，是来对账的。一铢不多。</Slip>
    </Section>
  );
}
