import { caveats, sources } from "@/data/content";
import { Section, Reveal, Tag, SideBadge, Card } from "./ui";
import { cn } from "@/utils/cn";

export function StrictVsClose() {
  return (
    <Section
      id="strict"
      eyebrow="两种读法"
      title="严格按衡天条文是「不可判定」，细读原文是「病人胜」——两者并不矛盾"
      intro={
        <>
          衡天第五版 1.7.3 的示例几乎就是这一对：甲综合量级宇◆、位格「—」；乙综合量级更低、位格有过关记录。条文的结论是「不可判定」。但条文同时规定，只要有「已确认的表现」证明一方能作用到对方那一维，就可以用该维比较。细读要做的就是把这一环补上。
        </>
      }
    >
      <div className="grid gap-5 lg:grid-cols-2">
        <Reveal delay={1} className="h-full">
          <Card className="h-full border-[#d6cde6] bg-gradient-to-b from-[#ece8f3] to-white/80">
            <div className="text-xs tracking-[0.3em] text-lilac">形式判定</div>
            <h3 className="mt-1 text-2xl font-bold text-ink">不可判定</h3>
            <ul className="mt-4 space-y-3 text-[14px] leading-7 text-ink-2">
              <li><b className="text-ink">规则：</b>跨作品、双方强项在不同维度时，只有双方都能作用到对方所在那一维，才用该维比较；否则写「不可判定」并说明缺哪一环。</li>
              <li><b className="text-ink">病人缺的环：</b>条目把他的作用范围写成「亿万宇宙」，没有论证这一范围是否覆盖「全部位面」与弗坦真身所在的「物质世界之外」。</li>
              <li><b className="text-ink">弗坦缺的环：</b>它的域（精神污染、因果落子）从未作用于一个「不在时间里、不在道里」的对象；它的破只是苏醒后的未来观测〔下〕。</li>
              <li><b className="text-ink">结论的含义：</b>「不可判定」说的是证据链完整度，不是势均力敌。衡天自己也写：写出它，比用某一维硬排胜负更准确。</li>
            </ul>
          </Card>
        </Reveal>
        <Reveal delay={2} className="h-full">
          <Card className="h-full border-[#e3d2ad] bg-gradient-to-b from-[#f7efdf] to-white/80">
            <div className="text-xs tracking-[0.3em] text-bronze">细读判定</div>
            <h3 className="mt-1 text-2xl font-bold text-ink">病人胜（压制），抹除留白</h3>
            <ul className="mt-4 space-y-3 text-[14px] leading-7 text-ink-2">
              <li><b className="text-ink">补上病人那一环：</b>他的一次作用是「诸世空间粉碎、时光海蒸干、大道破灭」<Tag t="实" className="mx-1" />，复原句覆盖「大道内外」，碰杯复原覆盖「大道之外，言语难以描述的所在」。弗坦的位面是同一时空的频率叠加、真身在「没有时间没有空间」之地——这些都是空间、时间、道、道外四类之一，没有第五类。</li>
              <li><b className="text-ink">弗坦那一环是反证：</b>「道中不显，时光中无形」「物质的，精神的，命运的，道，混沌等，都对他失去意义」<Tag t="实" className="mx-1" />——不是「没有证据能打到」，而是「有证据打不到」。</li>
              <li><b className="text-ink">两边缺环不对称：</b>病人缺的是「能否彻底抹除弗坦」（不灭 vs 从未展示抹除他人），弗坦缺的是「任何一种手段能否触及病人」。前者只影响赢法，后者决定输赢。</li>
              <li><b className="text-ink">所以：</b>胜负可判，判给病人；「杀死」不可判，留白。这与诡秘地海对弗坦的处置完全一致——它从来只能被压熄。</li>
            </ul>
          </Card>
        </Reveal>
      </div>

      <Reveal className="mt-8 rounded-3xl border border-line bg-white/70 p-6 sm:p-8">
        <h3 className="text-xl font-bold text-ink">什么证据会翻盘</h3>
        <p className="mt-1 text-sm text-ink-3">结论是可证伪的。出现下面任何一条，都应该重新算。</p>
        <div className="mt-5 grid gap-4 md:grid-cols-2">
          {[
            { side: "futan" as const, t: "弗坦苏醒的直接毁灭规模", d: "原文或设定集写明位面总数 ≥10⁸，或给出位面的结构性生成方式，弗坦升到宇◆乃至更高——那时破维持平，胜负完全落到「域能否触及」上。" },
            { side: "futan" as const, t: "弗坦同化过「时间之外」的对象", d: "任何一处写明弗坦的落子或同化作用于一个没有过去未来、不在物质与法则之内的存在。目前全书里它的对手全是时间线束（查尔斯）或神明（002）。" },
            { side: "bingren" as const, t: "病人被外部手段伤到的实例", d: "遮天文本中出现病人被精神、法则或因果类手段压制的描写。现有唯一例子是「内部而起，不是外部侵袭」的病——反而是反例。" },
            { side: "bingren" as const, t: "「亿万」的读法被推翻", d: "若把「亿万」只读作「极多」而不取数，病人的主档失去数目依据，掉回「元·多」。那时两人的破维都是「数目未定」，但病人仍多出控维与〔实〕的证据等级。" },
          ].map((x) => (
            <div key={x.t} className="rounded-2xl border border-line bg-paper-2/60 p-4">
              <div className="flex items-center gap-2">
                <SideBadge side={x.side}>{x.side === "futan" ? "利好弗坦" : "利空病人"}</SideBadge>
              </div>
              <h4 className="mt-2 font-bold text-ink">{x.t}</h4>
              <p className="mt-1 text-[13.5px] leading-6 text-ink-2">{x.d}</p>
            </div>
          ))}
        </div>
      </Reveal>
    </Section>
  );
}

export function Caveats() {
  return (
    <Section
      id="caveats"
      eyebrow="争议与证据可靠性"
      title="哪些地方站得不那么稳"
      tone="paper2"
      intro={<>两份条目各自列出的风险点，加上本次细读新发现的两处，以及两个常见粉丝理论的处理。每一条都写明它会不会改变结论。</>}
    >
      <div className="grid gap-4 md:grid-cols-2">
        {caveats.map((c, i) => (
          <Reveal key={c.title} delay={((i % 2) + 1) as 1 | 2} className="h-full">
            <div className={cn("flex h-full flex-col rounded-2xl border bg-white/75 p-5", c.side === "bingren" ? "border-[#e3d2ad]" : c.side === "futan" ? "border-[#bfd6db]" : "border-line")}>
              <div>{c.side === "both" ? <span className="inline-flex rounded-full border border-line bg-paper-2 px-2.5 py-0.5 text-xs font-bold text-ink-2">双方</span> : <SideBadge side={c.side} />}</div>
              <h4 className="mt-2 font-bold text-ink">{c.title}</h4>
              <p className="mt-1.5 text-[13.5px] leading-6 text-ink-2">{c.body}</p>
            </div>
          </Reveal>
        ))}
      </div>
    </Section>
  );
}

export function Sources() {
  return (
    <Section id="sources" eyebrow="方法与来源" title="读了什么、核对了什么、没做什么" tone="white">
      <div className="grid gap-5 lg:grid-cols-3">
        <Reveal delay={1} className="lg:col-span-2">
          <Card className="h-full">
            <h3 className="font-bold text-ink">阅读与核对</h3>
            <ul className="mt-3 space-y-2 text-[13.5px] leading-6 text-ink-2">
              {sources.read.map((s, i) => (
                <li key={i} className="flex gap-2"><span className="mt-2.5 h-1 w-1 shrink-0 rounded-full bg-sage" /><span>{s}</span></li>
              ))}
            </ul>
            <h3 className="mt-6 font-bold text-ink">没有做到的</h3>
            <ul className="mt-3 space-y-2 text-[13.5px] leading-6 text-ink-2">
              {sources.notDone.map((s, i) => (
                <li key={i} className="flex gap-2"><span className="mt-2.5 h-1 w-1 shrink-0 rounded-full bg-seal/70" /><span>{s}</span></li>
              ))}
            </ul>
          </Card>
        </Reveal>
        <Reveal delay={2}>
          <Card className="h-full">
            <h3 className="font-bold text-ink">原始资料</h3>
            <ul className="mt-3 space-y-2 text-[13.5px] leading-6">
              {sources.links.map((l) => (
                <li key={l.url}>
                  <a href={l.url} target="_blank" rel="noreferrer" className="text-sea underline decoration-sea/30 underline-offset-4 hover:decoration-sea">
                    {l.label} ↗
                  </a>
                </li>
              ))}
            </ul>
            <h3 className="mt-6 font-bold text-ink">证据标签</h3>
            <ul className="mt-3 space-y-1.5 text-[13px] text-ink-2">
              <li><Tag t="实" className="mr-2" />已确认：文本直接展示</li>
              <li><Tag t="下" className="mr-2" />下限：只能确认至少如此</li>
              <li><Tag t="推" className="mr-2" />推定：单步规则推出</li>
              <li><Tag t="隐" className="mr-2" />未观测：有能力但未展示规模</li>
              <li><Tag t="缺" className="mr-2" />缺：文本没有可用表现</li>
            </ul>
          </Card>
        </Reveal>
      </div>

      <Reveal className="mt-10 border-t border-line pt-6 text-xs leading-6 text-ink-3">
        <p>本页是对《衡天⊙多维战力量级体系（第五版）》及其两份定级条目的跨作品细读推演，所有引文均标注出处；角色与作品版权归原作者辰东、狐尾的笔及起点中文网所有。量级代字的完整含义见各节就地展开。</p>
        <p className="mt-1">⊙ 衡天 · 跨作品推演 · 三世铜棺之主 × 弗坦</p>
      </Reveal>
    </Section>
  );
}
