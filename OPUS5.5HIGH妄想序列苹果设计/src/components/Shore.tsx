import { Glass } from "../glass/Glass";
import { engine } from "../glass/engine";
import { useReveal } from "./common";
import { IMG } from "../assets";

const CHECKS = [
  ["上数 亿→载（10⁸ → 10⁴⁰⁹⁶）", "维基百科「汉字数字」「垓」·《数术记遗》原文", "一致"],
  ["ε₀ 为 PA 的证明论序数；Γ₀ = φ(1,0,0) 为 ATR₀ 的", "维基百科 · 序数分析资料", "一致"],
  ["SVO = ψ(Ω^Ω^ω)，LVO = ψ(Ω^Ω^Ω)", "Googology Wiki「List of countable ordinals」", "一致"],
  ["BHO = ψ(ε_{Ω+1}) = ψ₀(Ω₂)，KP / ID₁", "维基百科「Bachmann–Howard ordinal」", "一致"],
  ["BO = ψ₀(Ω_ω)，Π¹₁-CA₀", "Googology Wiki · 维基百科「Large countable ordinal」", "一致"],
  ["原文“Ω 为第一个非递归序数”", "最小非递归序数为 ω₁ᶜᴷ；Ω = ω₁ 为第一个不可数序数", "原文表述不严谨，已标注"],
  ["阿僧祇、那由他等佛典大数", "各典籍、进位体系取值不一", "不给出定值"],
];

export function Shore() {
  const ref = useReveal<HTMLElement>();
  return (
    <section ref={ref} id="shore" data-scene="7" className="relative px-5 pt-40 md:px-10">
      <div className="mx-auto flex min-h-[90svh] max-w-5xl flex-col items-center justify-center text-center">
        <div className="reveal t-kicker">07 · Entropy Zero</div>
        <h2 className="reveal t-serif mt-8 text-[40px] font-semibold leading-[1.35] md:text-[76px]">
          无尽的旅途的终点，
          <br />
          便是下一次
          <span className="shimmer-text">无法抵达的彼岸</span>
        </h2>
        <p className="reveal t-serif mt-10 max-w-2xl text-[16px] leading-[2] text-white/55 md:text-[18px]">
          无论如何描写，都永远之后也可以永远的假设永远的还有“更多”“更强悍”“更宏伟”“更无解”的内容没有写完——“……”
        </p>
        <Glass className="reveal mt-16 w-full max-w-4xl overflow-hidden rounded-[36px] p-2.5" glass={{ radius: 36, bezel: 24, refraction: 44, frost: 3, order: 5 }}>
          <div className="relative overflow-hidden rounded-[28px]">
            <img src={IMG["far-shore"].full} alt="星海尽头永远无法抵达的光亮彼岸，一叶玻璃小舟独自驶向它" className="img-fade h-[220px] w-full object-cover md:h-[320px]" onLoad={(e) => e.currentTarget.classList.add("img-in")} />
            <div className="absolute inset-x-0 bottom-0 flex items-end justify-between bg-gradient-to-t from-black/70 via-black/15 to-transparent p-5">
              <span className="t-kicker !text-white/60">The Unreachable Far Shore</span>
              <span className="t-serif text-[14px] text-white/70">「最高不封顶」</span>
            </div>
          </div>
        </Glass>
        <Glass as="button" interactive onClick={() => engine.scrollTo(0)} className="reveal mt-14 flex h-14 items-center gap-3 rounded-full px-8 text-[15px]" glass={{ radius: 999, bezel: 18, refraction: 30, frost: 2.4, order: 6, tint: [0.5, 0.5, 1, 0.22] }}>
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none"><path d="M7 12V2M3 6l4-4 4 4" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
          回到原点
        </Glass>
      </div>

      <footer className="safe-bottom mx-auto max-w-7xl pt-24">
        <Glass className="reveal rounded-[34px] p-6 md:p-9" glass={{ radius: 34, bezel: 22, refraction: 36, frost: 3.6, order: 7 }}>
          <div className="grid gap-10 md:grid-cols-[1fr_1.6fr]">
            <div>
              <div className="t-serif text-[22px]">关于这份档案</div>
              <p className="mt-4 text-[13.5px] leading-[1.9] text-white/60">
                非官方灵感设计作品。设定内容整理自知乎专栏「妄想序列」「万物序列」（作者署名“万物云顶上的黎曼”，自述《妄想序列》由其恋人书写；转载文本中署名作者为“绝对道一”）。《万物序列》旧版自述为 SCP-3999 的同人作品，原文中的“亿万”“无限”等皆为对宏大概念的虚指。
              </p>
              <p className="mt-4 text-[13.5px] leading-[1.9] text-white/60">插画为依据原文意象由 AI 生成；背景、液态玻璃与文字折射均为实时 WebGL 着色器渲染。</p>
            </div>
            <div>
              <div className="t-serif text-[22px]">事实核对</div>
              <div className="mt-4 divide-y divide-white/[0.08]">
                {CHECKS.map(([a, b, c]) => (
                  <div key={a} className="grid gap-1 py-3 md:grid-cols-[1.2fr_1.3fr_auto] md:gap-4">
                    <div className="text-[13px] text-white/85">{a}</div>
                    <div className="text-[12px] text-white/45">{b}</div>
                    <div className={`text-[12px] ${c === "一致" ? "text-emerald-200/80" : "text-amber-200/85"}`}>{c}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
          <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-6 text-[11px] tracking-[0.2em] text-white/35">
            <span>DELUSION SEQUENCE · OBSERVATION ARCHIVE</span>
            <span>一念一清净</span>
          </div>
        </Glass>
      </footer>
    </section>
  );
}
