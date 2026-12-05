import { useRef, useState, type ReactNode } from "react";
import { Glass, Spring, useFrame, type GlassHandle } from "../glass/Glass";
import { engine } from "../glass/engine";
import { BREAKTHROUGH, FODDER, LADDER_STEPS, SCALE_CHAIN } from "../content";

const N = LADDER_STEPS.length;

export function Ladder() {
  const [step, setStep] = useState(0);
  const [sub, setSub] = useState(0);
  const stepRef = useRef(0);
  const subRef = useRef(0);
  const gauge = useRef<HTMLDivElement>(null);
  const drop = useRef<GlassHandle>(null);
  const dy = useRef(new Spring(0, 180, 20));
  const chipRail = useRef<HTMLDivElement>(null);
  const chips = useRef<(HTMLButtonElement | null)[]>([]);

  useFrame((f) => {
    const p = f.ladder * N;
    const s = Math.min(N - 1, Math.floor(p));
    if (s !== stepRef.current) {
      stepRef.current = s;
      setStep(s);
      // 移动端：让当前步骤胶囊始终居中可见
      const rail = chipRail.current;
      const chip = chips.current[s];
      if (rail && chip) {
        rail.scrollTo({ left: chip.offsetLeft - (rail.clientWidth - chip.offsetWidth) / 2, behavior: "smooth" });
      }
    }
    const sb = Math.floor((p - s) * SCALE_CHAIN.length);
    if (sb !== subRef.current) {
      subRef.current = sb;
      setSub(sb);
    }
    const g = gauge.current;
    const d = drop.current?.el;
    if (g && d) {
      const h = g.clientHeight;
      dy.current.target = (Math.min(f.ladder, 0.9999) * N + 0.5) / N * h - 0.5 / N * h;
      const y = dy.current.step(f.dt);
      const v = Math.abs(dy.current.v);
      const st = Math.min(0.9, v / 900);
      d.style.transform = `translate(-50%, ${y - 14}px) scale(${1 - st * 0.35}, ${1 + st})`;
    }
  });

  const jump = (i: number) => {
    const el = document.querySelector<HTMLElement>("[data-ladder]");
    if (!el) return;
    const top = el.getBoundingClientRect().top + (engine.lenis ? engine.lenis.scroll : window.scrollY);
    const span = el.offsetHeight - window.innerHeight;
    engine.scrollTo(top + span * ((i + 0.5) / N));
  };

  return (
    <section id="ladder" data-scene="3" data-ladder className="relative" style={{ height: `${N * 90 + 100}vh` }}>
      <div className="sticky top-0 flex h-[100svh] items-center overflow-hidden pt-16 lg:pt-0">
        <div className="mx-auto grid w-full max-w-7xl grid-cols-1 gap-4 px-5 md:px-10 lg:grid-cols-[220px_minmax(0,1fr)] lg:gap-8">
          {/* 深度刻度 */}
          <div className="relative hidden lg:block">
            <div className="t-kicker mb-6">03 · Descriptor Ladder</div>
            <div ref={gauge} className="relative h-[56vh]">
              <div className="absolute left-[14px] top-0 h-full w-px bg-gradient-to-b from-white/5 via-white/25 to-white/5" />
              {LADDER_STEPS.map((s, i) => (
                <button
                  key={s.key}
                  onClick={() => jump(i)}
                  className={`absolute left-0 flex -translate-y-1/2 items-center gap-4 text-left transition-all duration-500 ${i === step ? "text-white" : "text-white/35 hover:text-white/70"}`}
                  style={{ top: `${((i + 0.5) / N) * 100}%` }}
                >
                  <span className={`ml-[11px] h-[7px] w-[7px] rounded-full transition-all duration-500 ${i <= step ? "bg-white" : "bg-white/25"}`} />
                  <span className={`t-serif whitespace-nowrap text-[14px] transition-transform duration-500 ${i === step ? "translate-x-1" : ""}`}>{s.title}</span>
                </button>
              ))}
              <Glass
                ref={drop}
                className="pointer-events-none absolute left-[15px] top-0 h-7 w-7 rounded-full"
                glass={{ radius: 999, bezel: 14, refraction: 18, frost: 0.4, order: 30, spec: 1.3, tint: [1, 1, 1, 0.05] }}
              />
            </div>
          </div>

          {/* 卡片 */}
          <div className="relative flex flex-col items-center justify-center gap-3 lg:items-start">
            {/* 移动端步骤导航：可点按跳转，当前项自动居中 */}
            <div
              ref={chipRail}
              className="no-scrollbar edge-fade-r -mx-5 flex w-[calc(100%+40px)] shrink-0 gap-1.5 overflow-x-auto px-5 py-1 lg:hidden"
              role="tablist"
              aria-label="描述数值步骤"
            >
              {LADDER_STEPS.map((s, i) => (
                <button
                  key={s.key}
                  ref={(el) => {
                    chips.current[i] = el;
                  }}
                  role="tab"
                  aria-selected={i === step}
                  onClick={() => jump(i)}
                  className={`t-serif shrink-0 whitespace-nowrap rounded-full px-3.5 py-2 text-[13px] transition-all duration-500 ${
                    i === step ? "bg-white text-black shadow-[0_4px_18px_rgba(255,255,255,.25)]" : i < step ? "bg-white/[0.12] text-white/75" : "bg-white/[0.05] text-white/45"
                  }`}
                >
                  {s.title}
                </button>
              ))}
            </div>
            <Glass className="w-full max-w-[760px] rounded-[38px]" glass={{ radius: 38, bezel: 26, refraction: 48, frost: 3.8, order: 31, tint: [0.03, 0.035, 0.08, 0.32] }}>
              <div className="flex items-center justify-between px-6 pt-6 md:px-9 md:pt-8">
                <div className="flex items-center gap-3">
                  <span className="t-mono whitespace-nowrap text-[11px] text-white/45">{String(step + 1).padStart(2, "0")} / {String(N).padStart(2, "0")}</span>
                  <span className="t-kicker hidden sm:inline">{LADDER_STEPS[step].en}</span>
                </div>
                <div className="flex gap-1">
                  {LADDER_STEPS.map((_, i) => (
                    <span key={i} className={`h-1 rounded-full transition-all duration-700 ${i === step ? "w-6 bg-white" : i < step ? "w-2 bg-white/50" : "w-2 bg-white/15"}`} />
                  ))}
                </div>
              </div>
              <div key={step} className="min-h-[300px] px-5 pb-7 pt-4 sm:min-h-[400px] md:min-h-[460px] md:pt-5 md:px-9 md:pb-10 animate-[panelin_.75s_cubic-bezier(.22,1,.36,1)]">
                <h3 className="t-serif text-[26px] font-semibold leading-tight md:text-[48px]">{LADDER_STEPS[step].title}</h3>
                <div className="mt-4 max-lg:max-h-[calc(100svh-300px)] max-lg:overflow-y-auto max-lg:overscroll-contain md:mt-6">
                  <StepBody step={step} sub={sub} />
                </div>
              </div>
            </Glass>
          </div>
        </div>
      </div>
    </section>
  );
}

function P({ children }: { children: ReactNode }) {
  return <p className="text-[15px] leading-[1.9] text-white/72 md:text-[16px]">{children}</p>;
}

function StepBody({ step, sub }: { step: number; sub: number }) {
  switch (LADDER_STEPS[step].key) {
    case "intro":
      return (
        <div className="space-y-5">
          <P>以下全部数值，都只是在描述一个人：<b className="text-white">六级半步永恒者大圆满</b>。</P>
          <P>（原本是写给六级基础永恒者大圆满的，因某些原因改成了六级半步永恒者大圆满——具体原因见原作第 69 章。）</P>
          <div className="grid grid-cols-3 gap-3 pt-3">
            {["永恒者体系", "第二境 · 半步永恒者", "六级 · 大圆满"].map((t, i) => (
              <div key={t} className="rounded-2xl border border-white/10 p-4">
                <div className="t-mono text-[10px] text-white/40">0{i + 1}</div>
                <div className="t-serif mt-2 text-[15px] md:text-[17px]">{t}</div>
              </div>
            ))}
          </div>
          <p className="pt-2 text-[13px] text-white/45">向下滚动，背景中的盒子会一层层“缩成一个点”——每一层都成为下一层里微不足道的一粒尘埃。</p>
        </div>
      );
    case "index":
      return (
        <div>
          <P>每一阶炮灰，都有属于它的一套“指数”来细分：</P>
          <div className="mt-5 grid grid-cols-1 gap-1.5 sm:grid-cols-3">
            {FODDER.map((f, i) => (
              <div key={f.tier} className={`rounded-2xl px-4 py-3 ${i === FODDER.length - 1 ? "sm:col-span-3 bg-gradient-to-r from-white/[0.12] to-transparent" : "bg-white/[0.06]"}`} style={{ animation: `panelin .6s ${i * 50}ms both` }}>
                <div className="text-[11.5px] text-white/45">{f.tier}</div>
                <div className="t-serif mt-0.5 text-[16px]">{f.index}</div>
              </div>
            ))}
          </div>
          <p className="mt-4 text-[13px] leading-relaxed text-white/50">三十六阶及之后，每提升一阶增加两套指数；每达到 36 的倍数，每阶增加的指数套数再加一；360 的倍数则加十。</p>
        </div>
      );
    case "compare":
      return <Comparator />;
    case "origin":
      return (
        <div className="space-y-5">
          <div className="rounded-3xl bg-white/[0.06] p-5">
            <div className="t-kicker">原点 = </div>
            <div className="t-serif mt-2 text-[24px] md:text-[28px]">自然语言全文本组合</div>
          </div>
          <P>超越了一切数量与大小，超越逻辑、道理、数学、物理、哲学、神学、玄学、科学——所有的一切，都只是原点的一小部分。原点可描述，却又不可描述，描述出来就是不可描述。</P>
          <div className="flex items-center gap-4 pt-2">
            <div className="flex-1">
              <div className="relative h-2 rounded-full bg-white/10">
                <div className="absolute inset-y-0 left-0 w-[99.4%] rounded-full bg-gradient-to-r from-indigo-400 via-sky-300 to-white" />
                <div className="absolute -top-1.5 right-0 h-5 w-px bg-white" />
              </div>
              <div className="mt-2 flex justify-between text-[11px] text-white/45">
                <span>战力指数 0</span>
                <span>原点 → 0.999…</span>
                <span className="text-white">1 · 超越原点</span>
              </div>
            </div>
          </div>
        </div>
      );
    case "realm":
      return (
        <div className="space-y-4">
          <P>上面的一切，都只是“零次境界”之下的炮灰阶级。</P>
          <div className="grid gap-2">
            {[
              ["零次境界", "以此为基础，再往上叠无限炮灰阶级"],
              ["一次境界", "再往上叠 ℵ₀ 次零次境界"],
              ["二次境界", "再往上叠 ℵ₁ × ℵ₁ 次一次境界"],
              ["三次境界", "再往上叠 ℵ₂ ^ ℵ₂ 次二次境界"],
              ["四次境界……", "次境界同样没有最高，只有更高"],
            ].map(([a, b], i) => (
              <div key={a} className="flex items-baseline gap-4 rounded-2xl bg-white/[0.05] px-4 py-3" style={{ animation: `panelin .6s ${i * 70}ms both` }}>
                <span className="t-serif w-24 shrink-0 text-[16px]">{a}</span>
                <span className="text-[13.5px] text-white/65">{b}</span>
              </div>
            ))}
          </div>
        </div>
      );
    case "shore":
      return (
        <div className="space-y-5">
          <P>境界之上是<b className="text-white">彼岸</b>。以上全部，都在零次彼岸之下。</P>
          <div className="space-y-2">
            {[
              ["零次彼岸", "至少再往上叠无止境次境界"],
              ["一次彼岸", "至少再往上叠……（无可计数）……次境界"],
              ["二次彼岸", "至少再往上叠……（更加无可计数）……次一次彼岸"],
            ].map(([a, b], i) => (
              <div key={a} className="relative overflow-hidden rounded-2xl border border-white/10 px-4 py-4" style={{ animation: `panelin .6s ${i * 90}ms both` }}>
                <div className="t-serif text-[18px]">{a}</div>
                <div className="mt-1 text-[13.5px] text-white/60">{b}</div>
              </div>
            ))}
          </div>
          <p className="text-[13px] text-white/45">最高不封顶。</p>
        </div>
      );
    case "scale":
      return (
        <div className="space-y-5">
          <div className="t-serif overflow-hidden whitespace-nowrap text-[19px] sm:text-[26px] md:text-[34px]">
            刻度 <span className="text-white/50">＞＞＞＞＞……＞＞＞＞</span> 指数
          </div>
          <P>刻度以“有提升”为单位：只要稍有提升，就相当于增加了……（无可无可……无可无可计数）……次彼岸的指数。一切与指数有关的套路，都会被一切刻度、乃至<b className="text-white">负数的刻度</b>碾压。</P>
          <div className="grid grid-cols-3 gap-2 text-center">
            {[["零阶刻度", "一阶、二阶……"], ["零阶一级", "二级、三级……"], ["零阶一级一段", "二段、三段……"]].map(([a, b]) => (
              <div key={a} className="rounded-2xl bg-white/[0.06] px-2 py-4">
                <div className="t-serif text-[15px]">{a}</div>
                <div className="mt-1 text-[11.5px] text-white/50">{b}</div>
              </div>
            ))}
          </div>
          <p className="text-[13px] text-white/45">而以上描述的，全部只是一阶一级一段刻度。</p>
        </div>
      );
    case "values":
      return (
        <div className="space-y-6">
          <P>指数与刻度被统称为“描述数值”：指数为零段数值，刻度为一段数值……而“段”之上——</P>
          <div className="flex flex-wrap items-center gap-x-1.5 gap-y-3">
            {SCALE_CHAIN.map((c, i) => (
              <span key={c} className="flex items-center gap-1.5">
                <span
                  className={`t-serif flex h-12 w-12 items-center justify-center rounded-2xl text-[22px] transition-all duration-500 md:h-14 md:w-14 md:text-[26px] ${i <= sub ? "bg-white text-black shadow-[0_0_30px_rgba(255,255,255,.35)]" : "bg-white/[0.07] text-white/50"}`}
                  style={{ transform: i === sub ? "scale(1.12)" : "none", transitionTimingFunction: "var(--spring)" }}
                >
                  {c}
                </span>
                {i < SCALE_CHAIN.length - 1 && <span className="text-white/25">›</span>}
              </span>
            ))}
          </div>
          <p className="text-[13px] text-white/50">继续滚动，逐级点亮。“道”之上，是零天位、一天位、二天位……</p>
        </div>
      );
    case "tianwei":
      return (
        <div className="space-y-5">
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-3xl bg-white/[0.06] p-5">
              <div className="t-kicker">天位</div>
              <div className="t-serif mt-2 text-[17px] leading-relaxed">一段零天位、二段……<br />一段一天位、二段……</div>
            </div>
            <div className="rounded-3xl bg-gradient-to-br from-white/[0.16] to-white/[0.03] p-5">
              <div className="t-kicker">道位</div>
              <div className="t-serif mt-2 text-[17px] leading-relaxed">绝对碾压天位</div>
            </div>
          </div>
          <P>无论天位多大——不可达基数也好，0＝1 也罢，哪怕是数学上不能存在的、超越数学、凌驾数学的数字——道位依旧绝对碾压。道位之上，还可以继续创造“位”，以及包含这个体系的体系……永无止境，绝不封顶。</P>
        </div>
      );
    default:
      return (
        <div className="flex min-h-[340px] flex-col justify-center">
          <div className="t-serif text-[30px] leading-snug md:text-[44px]">
            而这，
            <br />
            还不是六级半步永恒者大圆满的<span className="shimmer-text">极限</span>！！
          </div>
          <p className="mt-8 max-w-lg text-[14px] leading-relaxed text-white/55">指数 → 境界 → 彼岸 → 刻度 → 段 → 级 → 阶 → 层 → 塔 → 域 → 国 → 界 → 世 → 天 → 道 → 天位 → 道位 → ……</p>
        </div>
      );
  }
}

/* —— 指数比较器：先比高阶，再比低阶（字典序） —— */
const KEYS = ["极限指数", "破坏指数", "战力指数"] as const;
function parse(v: string) {
  const s = v.trim();
  if (s === "∞" || s.toLowerCase() === "inf") return Infinity;
  const n = Number(s);
  return Number.isFinite(n) ? n : 0;
}
function Comparator() {
  const [a, setA] = useState(["15", "10", "20"]);
  const [b, setB] = useState(["15.0001", "0", "∞"]);
  let verdict = "势均力敌";
  let at = -1;
  for (let i = 0; i < 3; i++) {
    const x = parse(a[i]);
    const y = parse(b[i]);
    if (x !== y) {
      at = i;
      verdict = x > y ? "甲 胜" : "乙 胜";
      break;
    }
  }
  const field = (v: string[], set: (s: string[]) => void, idx: number, who: string) => {
    const isInf = v[idx].trim() === "∞";
    return (
      <div key={idx}
        className={`flex flex-col items-start gap-0.5 rounded-2xl px-3 py-2 transition-colors sm:flex-row sm:items-center sm:justify-between sm:gap-2 ${at === idx ? "bg-white/[0.14] ring-1 ring-white/40" : "bg-white/[0.05]"}`}>
        <span className="whitespace-nowrap text-[11.5px] text-white/55">{KEYS[idx]}</span>
        <span className="flex w-full min-w-0 items-center gap-1.5 sm:w-auto">
          <input
            aria-label={`${who}${KEYS[idx]}`}
            value={v[idx]}
            onChange={(e) => {
              const n = v.slice();
              n[idx] = e.target.value;
              set(n);
            }}
            className="t-mono w-full min-w-0 bg-transparent text-left text-[16px] text-white outline-none sm:w-24 sm:text-right"
            inputMode="decimal"
          />
          {/* 数字键盘打不出 ∞：给一个显式的快捷开关 */}
          <button
            onClick={() => {
              const n = v.slice();
              n[idx] = isInf ? "0" : "∞";
              set(n);
            }}
            aria-label={`${who}${KEYS[idx]}设为${isInf ? "零" : "无穷"}`}
            aria-pressed={isInf}
            className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[14px] transition-all duration-300 ${isInf ? "bg-white text-black shadow-[0_0_14px_rgba(255,255,255,.4)]" : "bg-white/[0.08] text-white/55 hover:bg-white/[0.16]"}`}
          >
            ∞
          </button>
        </span>
      </div>
    );
  };
  return (
    <div>
      <div className="hidden sm:block"><P>“二阶炮灰：极限指数15 破坏指数10 战力指数20”并不表示三者相等，而是在极限指数的基础上提升破坏指数，再以此为基础提升战力指数。<b className="text-white">低阶指数无法通过叠加达到高阶指数。</b></P></div>
      <p className="text-[14px] leading-relaxed text-white/72 sm:hidden">先对比高阶指数，再对比低阶指数。<b className="text-white">低阶指数无法通过叠加达到高阶指数。</b></p>
      <div className="mt-5 grid grid-cols-2 gap-3">
        {[{ who: "甲", v: a, set: setA }, { who: "乙", v: b, set: setB }].map((s) => (
          <div key={s.who} className="space-y-1.5">
            <div className="t-serif px-1 text-[15px]">{s.who}</div>
            {[0, 1, 2].map((i) => field(s.v, s.set, i, s.who))}
          </div>
        ))}
      </div>
      <div className="mt-4 flex flex-wrap items-baseline gap-3 rounded-2xl bg-gradient-to-r from-white/[0.12] to-transparent px-4 py-3">
        <span className="t-serif text-[22px]">{verdict}</span>
        <span className="text-[12.5px] text-white/60">{at >= 0 ? `在「${KEYS[at]}」上分出高下，其后的低阶指数${at < 2 ? "——哪怕是 ∞——" : ""}不再有任何意义。` : "三套指数完全一致。"}</span>
      </div>
      <div className="no-scrollbar mt-4 flex gap-1.5 overflow-x-auto pb-1 md:grid md:grid-cols-5 md:overflow-visible md:pb-0">
        {BREAKTHROUGH.map((x) => (
          <div key={x.step} className="w-[150px] shrink-0 rounded-xl bg-white/[0.04] p-2 md:w-auto md:shrink">
            <div className="t-mono text-[12px] text-white">{x.step}</div>
            <div className="mt-1 text-[10.5px] leading-snug text-white/50">{x.meaning}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
