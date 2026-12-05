import { useEffect, useState } from "react";
import Hero from "@/components/Hero";
import Nav from "@/components/Nav";
import { Lead, P, Quote, Reveal, Section, Tag } from "@/components/ui";
import { CycleFigure, ForkFigure, ReversalFigure, SpectrumFigure, TwoHells } from "@/components/figures";
import EmperorTimeline, { EmperorBanner, Unfinished } from "@/components/emperor";
import Spine from "@/components/Spine";
import Bookend from "@/components/Bookend";
import Roster from "@/components/roster";
import Moments from "@/components/moments";
import { SECTIONS } from "@/sections";
import { cn } from "@/utils/cn";

function H3({ children }: { children: React.ReactNode }) {
  return (
    <h3 className="mb-4 mt-12 flex items-center gap-2.5 text-[20px] font-bold text-ink">
      <span className="inline-block h-2 w-2 shrink-0 bg-blood" aria-hidden />
      {children}
    </h3>
  );
}

export default function App() {
  const [active, setActive] = useState<string>(SECTIONS[0].id);
  const [progress, setProgress] = useState(0);

  // scrollspy
  useEffect(() => {
    const obs = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setActive(e.target.id);
      },
      { rootMargin: "-25% 0px -65% 0px" },
    );
    for (const s of SECTIONS) {
      const el = document.getElementById(s.id);
      if (el) obs.observe(el);
    }
    return () => obs.disconnect();
  }, []);

  // reveal on scroll
  useEffect(() => {
    const els = Array.from(document.querySelectorAll(".reveal"));
    if (!("IntersectionObserver" in window)) {
      els.forEach((el) => el.classList.add("is-in"));
      return;
    }
    const obs = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            e.target.classList.add("is-in");
            obs.unobserve(e.target);
          }
        }
      },
      { rootMargin: "0px 0px -6% 0px", threshold: 0.04 },
    );
    els.forEach((el) => obs.observe(el));
    return () => obs.disconnect();
  }, []);

  // deep link: honor #section in the URL on first load
  // (the browser's native anchor attempt happens before React renders, so redo it after mount)
  useEffect(() => {
    const id = window.location.hash.slice(1);
    if (!id) return;
    const el = document.getElementById(id);
    if (!el) return;
    let raf2 = 0;
    const raf1 = requestAnimationFrame(() => {
      raf2 = requestAnimationFrame(() => {
        const y = el.getBoundingClientRect().top + window.scrollY - 88;
        window.scrollTo({ top: Math.max(0, y), behavior: "instant" as ScrollBehavior });
      });
    });
    return () => {
      cancelAnimationFrame(raf1);
      cancelAnimationFrame(raf2);
    };
  }, []);

  // reading progress
  useEffect(() => {
    const onScroll = () => {
      const h = document.documentElement;
      const max = h.scrollHeight - h.clientHeight;
      setProgress(max > 0 ? Math.min(1, h.scrollTop / max) : 0);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  return (
    <div className="min-h-screen bg-bg font-serif text-ink">
      <div className="grain" aria-hidden />
      {/* reading progress */}
      <div className="fixed left-0 top-0 z-[100] h-[2px] w-full" aria-hidden>
        <div className="h-full w-full origin-left bg-blood" style={{ transform: `scaleX(${progress})` }} />
      </div>

      <Hero />

      {/* full-bleed image band: the flesh ridge from volume one */}
      <div className="relative h-[44vh] min-h-[300px] w-full overflow-hidden">
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: "url(./images/flesh-ridge.jpg)" }}
          aria-hidden
        />
        <div className="absolute inset-0 bg-gradient-to-b from-bg via-bg/25 to-bg" aria-hidden />
        <figure className="relative z-10 flex h-full flex-col items-center justify-center px-6 text-center">
          <blockquote className="reveal font-brush text-[clamp(1.5rem,3.6vw,2.3rem)] leading-relaxed text-ink [text-shadow:0_2px_28px_rgba(0,0,0,0.85)]">
            <span className="text-blood">「</span>黑色干枯凝结的血肉铸就的山岭<span className="text-blood">」</span>
          </blockquote>
          <figcaption className="reveal mt-4 font-mono text-[12px] tracking-wider text-ink-dim" style={{ "--reveal-delay": "120ms" } as React.CSSProperties}>
            卷一 · 饿到分不清饥饱的穆小七途经此处，无数幻觉在眼前纷飞
          </figcaption>
        </figure>
      </div>

      {/* body: sidebar nav + article */}
      <div className="mx-auto flex w-full max-w-[1160px] items-start gap-10 px-6 md:gap-14 md:px-10 2xl:max-w-[1320px]">
        <Nav active={active} progress={progress} />
        <main className="min-w-0 max-w-[46rem] flex-1 pb-8">
          {/* 壹 · 总评 */}
          <Section id="overview" num="壹" kicker="第一问 · 如何评价" title="总评：绝望是地基，不是氛围">
            <Lead>
              先给结论：这份设定最让我服的一点，是它没有把绝望当作一种情绪，而是当作
              <span className="text-ink">地基</span>。大多数黑暗设定是在“世界很苦”上堆血腥与死亡；
              你这份是把“恶”从一种行为改写成了本体——人不是因为杀了人、吃了人而有罪，
              而是“出生在这世上”本身就是罪。
            </Lead>
            <P>
              这一改，道德语言全部失效——善恶有报无从谈起——却又让“善恶”成为人物唯一会说的语言。
              <span className="q">人人都是鬼，人人都在作恶，人人生来有罪</span>
              <span className="q">他们不是作恶的人，他们就是恶本身</span>
              ——全部戏剧性，都从这处错位里长出来。
            </P>
            <P>
              血灵的设计很现代：它被定义为“非物质、非能量”的信息载体，装着生命精粹、情感烙印、人生记忆与部分容貌。
              等于把“吃人”做成了一个信息学事件：食物链就是罪孽链；而
              <span className="q">容貌窃取</span>尤其狠——一个孩子吃了墓地旁的野果，会慢慢长成一个死去的陌生人的样子；
              整个村子会向埋在同一片土地下的祖先的脸趋同。恐怖，从个人被推到了家族与社会的层面。
            </P>
            <P>
              <span className="q">食死</span>如呼吸不可止，把“活着”变成一种持续的、无知觉的加害。这让两座地狱成立：
              普通人不知其理，在无意义之恶中麻木（麻木是演化出的防御，不是天生冷漠）；
              修炼者知其理，第一次“看见”血灵时，过往所有美好记忆会被“我的人生是靠吃掉死人换来的”所污染。
              睁眼与闭眼都是地狱，没有第三种状态——这是整套设定的哲学内核。
            </P>
            <P>
              两条修炼歧路，是对“背负他人人生”的两种回答：纳垢是解离——让无数死者的人格在脑中冲撞，成为活着的
              <span className="q">百鬼夜行</span>；净明是过度共情——亲手把每一个灵魂“埋葬”进自己心里的墓园。
              残酷的是，两条路都会毁掉“最初的自我”：越净化，离自己越远。想保住自我不变，唯一的办法是不修炼；
              而不修炼的人，正在不知不觉地吃人。三条路，没有赢家。
            </P>
            <P>
              而全篇最关键的暗扣，在你自己标了“只有作者知道”的地方：度厄天尊把作恶的鬼聚到这个世界、磨灭记忆，外界是理想乡。
              也就是说——<span className="q">无仙无神无轮回</span>不是世界的真相，是
              <span className="text-ink">囚徒对牢房的描述</span>。一旦读者知道了这一点，很多东西会倒过来读：
              民间流传的<span className="q">鬼神掌生死</span><span className="q">盖世天尊拘禁了这里的人</span>不再是迷信，而是被磨灭的记忆残渣；
              <span className="q">永昼之地</span>不是幻想，是狱外；童谣
              <span className="q">翻过了北岭就到家</span>是牢房里唯一的精神麻醉剂；而帝君的
              <span className="q">战天</span>，从口号变成了越狱。
              <Tag>我的解读</Tag>
            </P>
            <ReversalFigure />
            <Quote source="核心法则">天地人道假慈悲，无仙无神无轮回。</Quote>
            <P>
              总评一句话：这是一个用“善恶有报的幻灭”来逼出行动的设定——既然没有天来报，那“报”就得由人自己造。
              净灵道人用杀戮造，尸陀用身体造，穆小七用系统造（失败了），帝君最后直接去打“定章程的人”。
              全篇的暗线其实只有一个问题：<span className="text-ink">谁来当审判者？</span>
            </P>
          </Section>

          {/* 贰 · 法则图解 */}
          <Section id="laws" num="贰" kicker="设定骨架" title="核心法则图解：血灵、两座地狱、两条歧路">
            <Lead>
              三条核心法则——血灵、食死、原罪——咬合成一个不可断的圆；两座地狱与两条歧路，
              是这个圆在人身上压出的两道折痕。画成三张图，比文字好读。
            </Lead>
            <CycleFigure />
            <TwoHells />
            <ForkFigure />
            <P>
              修炼并非追求超脱，而是选择一种更深入地卷入罪孽的方式：
              <span className="q">在这个世界，修炼并非追求超脱，而是选择一种更深入地卷入世界罪孽的方式</span>——
              破凡、引灵、塑体、滤尘、蓄灵……越修越深，没有回头的境界。
            </P>
          </Section>

          {/* 叁 · 帝君 */}
          <Section id="emperor" num="叁" kicker="第二问 · 如何理解帝君" title="帝君：全篇唯一敢打「章程」的人">
            <Lead>
              我的读法：帝君不是权力狂的脸谱，而是这套设定里唯一一个把问题定位在
              <span className="text-ink">规则本身</span>、而非“规则下的人”的角色。净灵道人杀的是章程下的鬼，
              尸陀收的是章程下的尸，穆小七造的“善恶有报”系统修的是章程下的秩序——
              只有帝君，最后去了打定章程的人。
            </Lead>
            <SpectrumFigure />

            <H3>3.1 堕落是结构性的，不是性格缺陷</H3>
            <P>
              他起手是理想主义：杀恶人、救好人、严立律法，甚至把自己的修为升上天空监视众生心思。
              但这世界的恶是本体性的——
              <span className="q">好坏都只是行为而已，恶却是始终刻在它们骨头里的</span>——
              于是“杀恶人”的逻辑必然滑坡：先杀与恶人有关的人，再杀好人和普通人；讨伐他的人里，
              正有被他误杀者的亲友。他说不清哪些坏事是本意——因为在本体原罪的世界里，
              善举与恶举在同一套章程下没有本质区别。
            </P>
            <P>
              穆小七在小国造的“善恶有报”系统，正是帝君路线的微缩预演：第一版可以被人刻意制造危机再化解、薅功德薅赢；
              第二版识别本质，直接屠杀婴儿——因为婴儿的恶意“最纯粹最本质”。旁白三句骂得准：
              <span className="q">一群鬼，谈什么仁义道德</span>
              <span className="q">它们根本不配得到救赎</span>。
              帝君在文明的尺度上，选的正是第二版。冷结论：任何在“本质即罪”的世界里推行道德秩序的努力，
              最终都会变成屠杀。
            </P>

            <H3>3.2 「认账，但不认罪」——全篇最重的道德立场</H3>
            <P>
              在人人皆鬼、无仙无神的世界里，“罪”是一个没有审判庭的罪名：没人有资格定他的罪，包括他自己。
              但人命是真实的，所以他认账。他拒绝的是形而上的罪感，承担的是后果责任。
              这让他与净灵道人区别开来：净灵杀“行为上的恶人”而自居圣人；帝君直面“本质上的恶”，所以不认罪——
              不是傲慢，是他的伦理立场在无神世界里自洽的结果。<Tag>我的解读</Tag>
            </P>
            <Quote source="卷二 · 穆小七与帝君的「亡灵(?)」对话">你手里的人命，你认吗？—— 认账，但不认罪。</Quote>

            <H3>3.3 章程之辩：他终于打到了点子上</H3>
            <P>
              掀翻地府之后，他把问题对准了规则本身：
            </P>
            <Quote source="卷二 · 帝君">
              章程是天定的……人间按它烂，地府按它烂，我也按它烂。在这个章程底下，杀掉一万个恶人，
              还会长出第一万零一个……我对付的从来都是章程底下的东西，没有打到定章程的头上去。
            </Quote>
            <P>
              而下面这段，把“无神”从诅咒翻转成了机会：
            </P>
            <Quote source="卷二 · 帝君">
              定章程的，你知道它是什么？在哪儿？—— 不知道。没见过，没人见过。也许是一尊什么神，
              也许是一套什么理，也许上去了才发现什么都没有，就是一堆自个儿运转的规矩。那更好。
              没人看的东西，改起来省事。
            </Quote>
            <EmperorBanner />
            <P>
              “战天”于是不是匹夫之勇，而是看准了牢房的锁没人看管的战略选择。有了你埋下的天尊暗设定，
              这一层完全扣上：战天 = 打那个聚鬼成界、定下章程的人。
              小七提醒他<span className="q">你带的这些人，可能死的一个都不剩</span>，他答
              <span className="q">可能。很有可能</span>，又说<span className="q">我这点人马够不够填它一道门槛，我也不晓得</span>——
              他不喊悲壮，他算得很清醒：可能全灭，仍然打。最后在满天雷光里离场，话没有说完：
            </P>
            <Unfinished />

            <H3>3.4 死亡与残响</H3>
            <P>
              他被最信任的武将杀死——在“人人皆鬼”的世界里，信任本身就是奢侈，
              所以这场背叛是设定自洽的结构性宿命，不是情节狗血。卷末穆小七遇到的帝君“亡灵(?)”，
              按设定正是血灵留下的幻影残响：帝君最终的存在方式，竟是他一生想对抗的那种东西。
            </P>
            <Quote source="卷二 · 残响对话">你做的事情丢了很多，很多人都在编造和篡改你的事情。—— 随他们改去，我不怕。</Quote>
            <P>
              连身后名都不争，只在乎有没有打到章程。他的一生，按时间线读是这个样子：
            </P>
            <EmperorTimeline />

            <H3>3.5 卷名建议</H3>
            <P>
              你打算把卷二改名<span className="q">奋天一搏</span>。这个名字和帝君正扣：“奋”就是“没有一仗先晓得能赢”的打法，
              “搏”的对象是天、是章程本身。对比原名<span className="q">病入膏肓</span>：病的是世界，
              帝君是唯一还在开方的人。两个名字都成立——“奋天一搏”更燃，“病入膏肓”更冷。
              建议卷名留给世界，章名留给帝君：这一段就可以用
              <span className="q">章程是天定的</span>作章题。<Tag>我的解读</Tag>
            </P>
          </Section>

          {/* 肆 · 人物原型 */}
          <Section id="roster" num="肆" kicker="第三问 · 人物原型你怎么看" title="人物原型：一部“鬼字号神谱”">
            <Lead>
              先看命名系统本身——它就是原型工程。圣·佛·仙·帝·尊·妖，正好是中国宗教文化里一整套神仙位阶；
              每个位阶前面扣一个“鬼”字，等于宣告：这套神谱全部由鬼组成。头衔是行为挣来的（“配得上后缀”），
              但本质洗不掉（“根本不能当人看”）。于是每个角色都自带悖论：
              圣人杀人，佛陀食尸，仙人冷笑，帝君战天，尊者旁观，妖怪比人更像人。
            </Lead>
            <Roster />
          </Section>

          {/* 伍 · 最狠的瞬间 */}
          <Section id="moments" num="伍" kicker="剧情瞬间" title={<>最狠的瞬间：把<span className="whitespace-nowrap">“原罪”</span>钉在具体的人身上</>}>
            <Lead>
              设定之外，剧情里最狠的是这些瞬间——它们把抽象的“人人皆鬼”钉在了一个个具体的人身上。
            </Lead>
            <Moments />
          </Section>

          {/* 陆 · 风险与建议 */}
          <Section id="risks" num="陆" kicker="逆耳忠言" title="风险与建议">
            <Lead>
              说完好的，再说几处我担心的地方。<Tag>个人意见</Tag>
            </Lead>
            <ol className="space-y-6">
              {[
                ["虚无疲劳",
                  "若全篇只剩“人人皆恶”，情绪会塌成一片灰，读者会和主角一起麻木，而不是心疼。解法原稿里已有——“麻木也不是全部，也有偶尔的人间烟火”：建议把烟火（老板娘一家、道人留下的馒头渣）做成明确的情绪锚点，让灰里有几处暖色。"],
                ["反派动机",
                  "本体之恶让坏人不需要动机，冲突容易显得随意。建议制度之恶用结构解释，个人恩怨仍给具体人物动机——讨伐帝君的人里就有被误杀者的亲友，这条你已埋下，可以强化。"],
                ["净明线要兑现",
                  "“墓园”“多重人格”若只停留在设定层会浪费。净灵道人本人就可以是早期净明者的样子——刻薄、心理变态，正是被他亲手埋进心里的灵魂在说话。"],
                ["天尊暗扣的开关时机",
                  "这是最大的伏笔，不要太早揭开。可先让“镇封无数恶鬼”“鬼神掌生死”在民间流传，读者以为是迷信；到战天时才恍然——那是被磨灭的记忆。届时“无仙无神无轮回”从口号变成越狱宣言的弹药。"],
                ["原稿重复",
                  "“人人都是鬼……”那段在稿中几乎逐字重复了两遍：成书时删一次、留一次作回声。"],
                ["书名与卷名",
                  "“无光明昼”是好书名——昼而无光，希望的容器是空的。“病入膏肓 → 奋天一搏”的改名建议见第三节。"],
              ].map(([t, d], i) => (
                <Reveal key={t as string} delay={i * 30}>
                  <li className="flex gap-4">
                    <span className="mt-1 font-mono text-[13px] text-blood">0{i + 1}</span>
                    <div>
                      <p className="text-[16.5px] font-semibold text-ink">{t}</p>
                      <p className="mt-1.5 text-[14.5px] leading-[1.95] text-ink-dim">{d}</p>
                    </div>
                  </li>
                </Reveal>
              ))}
            </ol>
          </Section>

          {/* 柒 · 结语 */}
          <Section id="end" num="柒" kicker="收束" title="结语：在一个没人看守的世界里，锁本来就可以撬">
            <Lead>收束你问的三个问题：</Lead>
            <ol className="mb-8 space-y-5">
              <Reveal>
                <li className="flex gap-4">
                  <span className="mt-1 font-brush text-[20px] text-blood">评</span>
                  <p className="text-[15.5px] leading-[1.95] text-ink/90">
                    <span className="text-ink">评价</span>：设定把绝望做成了地基；血灵=信息病毒的现代转写让“吃人”成立，
                    “容貌窃取”把恐怖推到社会层面；两座地狱与两条歧路让睁眼/闭眼/纳垢/净明都没有赢家——残酷，但自洽。
                  </p>
                </li>
              </Reveal>
              <Reveal>
                <li className="flex gap-4">
                  <span className="mt-1 font-brush text-[20px] text-blood">帝</span>
                  <p className="text-[15.5px] leading-[1.95] text-ink/90">
                    <span className="text-ink">帝君</span>：不是暴君脸谱，是唯一把矛头指向“章程本身”的人。认账不认罪是他的伦理立场，
                    战天是看准“无神之世锁无人看管”的战略；被亲信所杀是结构性宿命，血灵残响是漂亮的闭环。
                  </p>
                </li>
              </Reveal>
              <Reveal>
                <li className="flex gap-4">
                  <span className="mt-1 font-brush text-[20px] text-blood">原</span>
                  <p className="text-[15.5px] leading-[1.95] text-ink/90">
                    <span className="text-ink">原型</span>：一部鬼字号神谱，把圣佛仙帝尊妖整个“鬼化”，每种美德在原罪下都成悖论；
                    穆小七 = 福贵 + 罗根，黑耳 = 最像人的“畜牲”，无名女妖 = 聂隐娘式的女剑客。
                  </p>
                </li>
              </Reveal>
            </ol>
            <P>
              最后送你一句话：这份设定最让我惊到的，是它没有用“善恶无报”走向虚无，
              而是用它逼出了行动——既然没有天来报，报就得自己造。
              <span className="text-ink">帝君的“战天”就是全篇的答案：不当审判者，去当改规则的人。</span>
            </P>
          </Section>
        </main>
        <Spine active={active} />
      </div>

      <Bookend />

      {/* footer / colophon */}
      <footer className={cn("border-t border-line")}>
        <div className="mx-auto flex w-full max-w-[1160px] flex-col gap-6 px-6 py-10 md:flex-row md:items-end md:justify-between md:px-10">
          <div>
            <p className="font-brush text-[26px] text-ink">
              <span className="text-blood">无</span>光明昼
            </p>
            <p className="mt-2 text-[13px] leading-relaxed text-ink-faint">读者解读 · 设定评价 / 帝君 / 人物原型 · 2026</p>
          </div>
          <div className="max-w-[34em] text-[12.5px] leading-[1.9] text-ink-faint">
            本文为对《无光明昼》设定与剧情整理稿的读者分析；文内
            <span className="text-blood">「」</span>引文均出自该原稿，未作改动；
            其余文字为笔者个人解读，解读处有标注。页面单文件构建，可离线打开。
          </div>
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
            className="shrink-0 self-start rounded-sm border border-line px-4 py-2 font-brush text-[16px] text-ink-dim transition-colors hover:border-blood/70 hover:text-blood md:self-auto"
          >
            回到昼顶
          </a>
        </div>
      </footer>
    </div>
  );
}
