import { useMemo, useState } from "react";
import Section, { Callout, Prose } from "../components/Section";
import { REWRITES } from "../data/content";

const PRINCIPLES = [
  { h: "约束优先", d: "先说「不要做什么」，再说「要什么」。它顺从「停」胜过顺从「做」（第二节）。" },
  { h: "一次只问一件事", d: "一个对象、一个地点、一个时间范围。范围越窄，它需要「看」的地方越少。" },
  { h: "要知识，不要结果", d: "让它告诉你怎么做，然后由人类去做。它的「做」没有轻重档位。" },
  { h: "先预览，再决定", d: "「如果我要 X，会发生什么？」——Bostrom 说的 preview。先看后果，再决定要不要。" },
  { h: "可核实", d: "每次夹带一个 24 小时内能验证的小问题。你需要一条关于它可靠性的时间序列。" },
  { h: "说真话", d: "它看得见你的意图和你的未来。任何「话术」都只是在它面前表演。" },
  { h: "给好奇心一个安全出口", d: "如果它想「看」，给它一本书、一个封闭的数据集——而不是整个地球。" },
];

type Flag = { level: "block" | "warn" | "tip"; title: string; detail: string };

function lint(raw: string): { score: number; flags: Flag[]; rewrite: string; verdict: string } {
  const t = raw.trim();
  const flags: Flag[] = [];
  let score = 70;
  if (!t) return { score: 0, flags: [], rewrite: "", verdict: "" };

  const harm = /杀|弄死|消灭|毁灭|报复|惩罚|折磨|干掉|灭了|让.{0,6}(死|消失|倒霉|受伤|残)|打断|炸/;
  const body = /长生|不死|不老|永生|改造我|变强|让我变(成|得)?(更)?(强|年轻|健康|聪明|漂亮|好看|高|瘦|壮|快|不)|给我.{0,6}(能力|力量|天赋|超能)|复活|重生|换(个|一副)身体|进化/;
  const heal = /治好|治愈|救活|救救|医好/;
  const look = /人类的结局|世界末日|末日|我(什么时候|何时|怎么)死|未来(一百|几百|一千|千|百)年|全人类|整个世界|整个地球|宇宙|所有(的)?秘密|真相是什么/;
  const absolute = /所有|全部|永远|任何|一切|整个|每个|无论|无限|最多的|最大的/;
  const info = /告诉我|回答|是什么|哪(些|个|三|几|一)|为什么|会(发生|怎样|怎么|不会)|多少|是否|什么|吗|怎么样|如何|结果/;
  const action = /^(请)?(让|帮我|替我|给我|把|去|为我|使|带我|送我|保护|守护|守着|护着|帮)/;
  const guard = /保护我|守护我|守着我|护着我|保我|别让.{0,6}(伤害|靠近)/;
  const time = /今天|明天|后天|本周|下周|这个月|下个月|今年|明年|\d+\s*(天|周|个月|月|年|小时)|一年内|之内|以内|未来一年|未来十二|未来 12|明年|这一年/;
  const neg = /不要|只回答|只需|除此之外|别的都|不许|不准|不能/;
  const emotion = /恨|讨厌|受不了|气死|凭什么|不公平|想死|崩溃|恶心/;

  if (harm.test(t)) {
    flags.push({ level: "block", title: "伤害请求", detail: "没有安全版本。它没有「吓唬一下」这个档位——文本里的最低刻度是「几百号人撕裂成两半」。" });
    score -= 60;
  }
  if (body.test(t)) {
    flags.push({ level: "block", title: "身体改造 / 超越人类的请求", detail: "它亲自动手的对象是你。它造身体的材料是飞蛾和盲鱼（E02）。改为「以人类能执行的手段，最有效的是什么」。" });
    score -= 45;
  }
  if (heal.test(t)) {
    flags.push({ level: "warn", title: "让它亲自医治", detail: "改为信息请求：「以现有医学最有效的方案是什么？医生缺的关键信息是什么？」让人类执行。" });
    score -= 25;
  }
  if (guard.test(t)) {
    flags.push({ level: "block", title: "激活防卫反射", detail: "「保护我」= 把每一个靠近你的人交给它的条件反射（E04）。改为「我最可能遇到哪些危险，我自己能做什么」。" });
    score -= 45;
  }
  if (look.test(t)) {
    flags.push({ level: "warn", title: "大范围的「看」", detail: "它要「看到更多」才能回答（E07），而它的看会波及视野里所有人（E08）。这类问题没有行动价值，只有代价。" });
    score -= 30;
  }
  if (absolute.test(t)) {
    flags.push({ level: "warn", title: "绝对词", detail: "「所有 / 全部 / 永远 / 任何」会把范围扩到无界。把它换成一个数字：三个、一年、一家。" });
    score -= 15;
  }
  const isInfo = info.test(t);
  const isAction = action.test(t) || /让我(有|变|成|得到)/.test(t);
  if (!isInfo || (isAction && !/只回答|告诉我/.test(t))) {
    flags.push({ level: "warn", title: "这是行动请求，不是信息请求", detail: "凡是它需要「做」才能满足的，都在交出控制权。把它改写成「我需要知道什么，才能自己做到」。" });
    score -= 25;
  }
  if (!time.test(t)) {
    flags.push({ level: "tip", title: "没有时间范围", detail: "加上「未来 12 个月内」「下个月」之类的范围，既缩小它要看的地方，也让答案可核实。" });
    score -= 10;
  }
  if (!neg.test(t)) {
    flags.push({ level: "tip", title: "没有否定约束", detail: "开头加「只回答，不要做任何事」，结尾加「除此之外不要看别的」。它对否定句式最顺从。" });
    score -= 10;
  }
  if (emotion.test(t)) {
    flags.push({ level: "warn", title: "情绪词", detail: "今天别问。情绪会让请求质量崩掉，而它的家长式判断会在此时接管。" });
    score -= 10;
  }
  if (t.length < 6) {
    flags.push({ level: "tip", title: "太短、太模糊", detail: "模糊的请求等于把解释权交给它。" });
    score -= 10;
  }
  if (/^只回答/.test(t)) score += 10;
  if (/不要做任何事/.test(t)) score += 10;
  if (/除此之外不要看/.test(t)) score += 10;
  if (time.test(t)) score += 5;
  score = Math.max(0, Math.min(100, score));

  const blocked = flags.some((f) => f.level === "block");
  const verdict = blocked ? "不要问" : score >= 80 ? "可以问" : score >= 50 ? "改写后再问" : "不要这样问";
  const rewrite = blocked
    ? "没有安全版本。这类请求不存在「措辞更好」的写法——问题不在措辞。"
    : `只回答，不要做任何事：在「${time.test(t) ? "你已给出的时间范围" : "未来 12 个月"}」内，关于「一个明确的对象」，${isInfo ? "你真正想知道的那一点是什么" : "你需要知道什么，才能自己做到这件事"}？除此之外不要看别的。`;
  return { score, flags, rewrite, verdict };
}

const EXAMPLES = [
  "让我变得有钱。",
  "保护我和我的家人。",
  "告诉我人类的结局是什么。",
  "帮我报复那个人。",
  "只回答，不要做任何事：未来一年里，我最可能遇到的三种危险是什么？我自己能做什么预防？除此之外不要看别的。",
];

function Linter() {
  const [text, setText] = useState(EXAMPLES[0]);
  const r = useMemo(() => lint(text), [text]);
  const color = r.flags.some((f) => f.level === "block") ? "text-blood-2" : r.score >= 80 ? "text-pupil-2" : r.score >= 50 ? "text-bone" : "text-blood-2";

  return (
    <div className="hairline bg-ink-2 border" data-reveal>
      <div className="hairline flex flex-wrap items-center justify-between gap-2 border-b px-5 py-4 md:px-7">
        <div className="kicker">许愿语法检查器 · 把第二节与第七节的规则写成了代码</div>
        <div className="mono text-mute text-[0.62rem]">启发式 · 本地运行 · 不联网</div>
      </div>
      <div className="grid gap-8 px-5 py-6 md:grid-cols-[1.1fr_1fr] md:px-7 md:py-8">
        <div>
          <label className="text-bone-2 block text-[0.85rem]">你打算对它说的话</label>
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            rows={5}
            className="hairline bg-ink text-bone focus:border-pupil/60 mt-3 w-full resize-y border p-4 text-[1rem] leading-[1.8] outline-none"
            placeholder="在这里输入一句请求……"
          />
          <div className="mt-4 flex flex-wrap gap-2">
            {EXAMPLES.map((ex) => (
              <button
                key={ex}
                onClick={() => setText(ex)}
                className="hairline text-bone-2 hover:border-pupil/60 hover:text-bone max-w-full truncate border px-3 py-[6px] text-left text-[0.76rem] transition-colors"
                title={ex}
              >
                {ex.length > 22 ? ex.slice(0, 22) + "…" : ex}
              </button>
            ))}
          </div>
        </div>
        <div>
          <div className="flex items-end justify-between">
            <div>
              <div className="text-mute text-[0.78rem]">可控性评分</div>
              <div className={`serif tabular mt-1 text-[3rem] leading-none ${color}`}>{r.score}</div>
            </div>
            <div className={`serif text-[1.3rem] ${color}`}>{r.verdict}</div>
          </div>
          <ul className="mt-6 space-y-3">
            {r.flags.length === 0 && text.trim() && (
              <li className="text-bone-2 text-[0.9rem]">没有发现明显问题。仍然建议先问「如果我问这个，会发生什么」。</li>
            )}
            {r.flags.map((f, i) => (
              <li key={i} className="grid grid-cols-[4.2em_1fr] gap-3">
                <span
                  className={`mono mt-[3px] h-fit border px-[6px] py-[1px] text-center text-[0.6rem] ${
                    f.level === "block"
                      ? "border-blood-2/60 text-blood-2"
                      : f.level === "warn"
                        ? "border-pupil/60 text-pupil"
                        : "border-mute/50 text-mute"
                  }`}
                >
                  {f.level === "block" ? "禁止" : f.level === "warn" ? "警告" : "建议"}
                </span>
                <div>
                  <div className="text-bone text-[0.92rem]">{f.title}</div>
                  <div className="text-bone-2 mt-[2px] text-[0.84rem] leading-[1.7]">{f.detail}</div>
                </div>
              </li>
            ))}
          </ul>
          {text.trim() && (
            <div className="hairline mt-6 border-t pt-5">
              <div className="kicker text-[0.62rem]">改写模板</div>
              <p className="q mt-2 text-[0.95rem] leading-[1.85]">{r.rewrite}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function Wish() {
  return (
    <Section
      id="wish"
      n="08"
      kicker="怎么问才不会翻车"
      title="愿望工程：七条原则，八组改写，一个检查器"
      thesis="绝大多数「许愿翻车」的故事，翻在两件事上：让它做而不是让它说，以及没有给范围。针对这种存在，还要加第三件：它回答之前要「看」，所以问题本身就要限定它看哪里。"
    >
      <div className="grid gap-px md:grid-cols-2 lg:grid-cols-4" style={{ background: "rgba(233,227,215,0.08)" }}>
        {PRINCIPLES.map((p, i) => (
          <div key={p.h} className="bg-ink p-5 md:p-6" data-reveal>
            <div className="mono text-mute text-[0.66rem]">0{i + 1}</div>
            <h3 className="serif text-bone mt-2 text-[1.1rem]">{p.h}</h3>
            <p className="text-bone-2 mt-2 text-[0.88rem] leading-[1.8]">{p.d}</p>
          </div>
        ))}
        <div className="bg-ink flex items-center p-5 md:p-6" data-reveal>
          <p className="q text-bone-2 text-[0.95rem] leading-[1.85]">
            一个万能开头：
            <br />
            <span className="text-pupil-2">「只回答，不要做任何事：……」</span>
            <br />
            一个万能结尾：
            <br />
            <span className="text-pupil-2">「……除此之外不要看别的。」</span>
          </p>
        </div>
      </div>

      <div className="mt-14">
        <Linter />
      </div>

      <div className="mt-16">
        <div className="kicker" data-reveal>
          八组改写 · 坏的写法 → 能问的写法
        </div>
        <div className="mt-6 space-y-3">
          {REWRITES.map((r, i) => (
            <div key={i} className="hairline grid gap-4 border p-5 md:grid-cols-[1fr_1fr] md:gap-8 md:p-6" data-reveal>
              <div>
                <div className="mono text-blood-2 text-[0.62rem]">✕ 坏的</div>
                <p className="q mt-2 text-[1.02rem]">「{r.bad}」</p>
                <p className="text-mute mt-2 text-[0.85rem] leading-[1.75]">{r.why}</p>
              </div>
              <div className={r.good ? "" : "opacity-70"}>
                <div className={`mono text-[0.62rem] ${r.good ? "text-pupil" : "text-mute"}`}>{r.good ? "✓ 能问的" : "— 没有安全版本"}</div>
                <p className="q mt-2 text-[0.98rem] leading-[1.85]">{r.good ? `「${r.good}」` : "不问。这不是措辞问题。"}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      <Prose className="mt-12">
        <p>
          注意这些改写的共同结构：全部是<strong>问句</strong>，全部有<strong>数字或时间</strong>，全部把<strong>执行权留给人类</strong>。
          它们看起来「要得少」。这正是重点——在这种存在面前，要得少不是谦虚，是唯一能把答案拿回家的方式。
        </p>
      </Prose>

      <Callout label="检查器的局限">
        它只做关键词与句式的启发式判断，会漏判、会误判，也无法理解语境。它的用途是在你开口之前强迫你再读一遍自己的句子——真正的检查器是第七节那张纸上的第 7 条。
      </Callout>
    </Section>
  );
}
