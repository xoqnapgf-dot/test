import React from "react";
import { ChapterBanner, CodexDivider, WorkbenchCorners } from "./BookOrnaments";
import { VeblenDial } from "./interactives/VeblenDial";
import {
  Aleph1,
  Eps,
  Eta,
  GammaOrd,
  M,
  OmegaOrd,
  Phi,
  Pi11,
  Pi12,
  PsiM,
  W1,
  Zeta,
} from "./MathGlyph";
import { ScaleDrawer, Term, useReading } from "./ReadingHelpers";

export const StoryPartOne: React.FC = () => {
  const { mode } = useReading();
  const showMath = mode !== "plain";

  return (
    <div className="surface-paper book-margin-lines">
      {/* ==================== PROLOGUE ==================== */}
      <article id="prologue" className="mx-auto max-w-[44rem] px-5 pt-20 pb-10 sm:px-8 sm:pt-26">
        <ChapterBanner
          seal="序"
          kicker="卷首 · 旧拓"
          title="自吻碑前的停步"
          subtitle="竹筐里的石子一颗没多；变幻无穷的，是它们排成的队形。"
          gist="先分清两件事：「有多少颗石子」一直没变（可数）；我们一路往上爬的，是把同一筐石子排得越来越长、却保证「往回退有限步一定踩到底」的队形。昨夜刚走到排队号追上碑身自己的「自吻碑」。"
        />

        <div className="story-prose">
          <p>
            沿山脊往北铺去的这条青石古道，有个让人初听直犯迷糊的脾气：它长得出奇，却始终装得进一只旧竹筐里。
          </p>
          <p>
            老刻碑人石翁常提醒学徒阿迟，千万别把<strong>「有多少颗石子」</strong>和<strong>「排成什么队形」</strong>混为一谈。好比竹筐里装着编好号的自然数石子：零、一、二、三、四……照平常顺序排是一条无穷长队；要是换条规矩，让「一、二、三、四……」全排在前头，偏把「零」单独拎到整条无穷队伍的最末尾——<strong>筐里的石子一颗也没多，队尾却凭空多出了一级「跨过无穷才踩得到」的新台阶！</strong>
          </p>
          <p>
            刻碑人一辈子计较的，就是脚下这条队形能排多远，同时死守一条底线：不管你站在哪一级石阶上往回退，哪怕第一步跨回来再远，<strong>退着退着总能在有限几步之内一脚踩到底石上停住</strong>——绝不允许像踩进悬空流沙一样没完没了往下掉。
          </p>
          <p>
            昨夜以前，阿迟已经靠一把刻刀走完了一大段老路：
          </p>
          <p>
            先是一块接一块添石，走完一、二、三……所有有限步，在整串台阶尽头立起头一块比它们都高的碑，唤作
            <Term
              label={<>天门 · <M>ω</M></>}
              note="第一个无穷序数。一、二、三……所有有限步全停在它下面，它是头一个比它们都高的位置。"
            >
              天门
            </Term>
            。接着拿天门当底一层层往上垒指数塔：天门、两层天门、三层天门……垒到<strong>再往头上多叠一层天门也纹丝不动</strong>时，立起了第一块暗红的
            <Term
              label={<>初定碑 · <Eps sub="0" /></>}
              note={<>以 <M>ω</M> 为底做指数塔的汇聚处，满足 <M>ω<sup><Eps sub="0" /></sup> = <Eps sub="0" /></M>。根岑（1936）证明它是皮亚诺算术的证明论序数。</>}
            >
              初定碑
            </Term>
            。
          </p>
          <p>
            过了初定碑，师徒俩研开一砚朱砂，专门给这一族「叠塔叠不动的碑」在底座刻排队号：一号初定碑、二号初定碑……第天门号、第「初定碑」号、再把刚立出的碑继续塞进底座当排队号。底座里的号在走，地上的碑在疯长。
          </p>
          <p>
            直到昨夜起风前，底座的排队号终于追上了碑身自己。
          </p>
          <p>
            眼前这块一人半高的黑玄武岩，便是
            <Term
              label={<>自吻碑 · <Zeta sub="0" /></>}
              note={<>朱砂排队号追上碑身自己的最小不动点，即 <M><Eps sub="0" />, <Eps sub={<Eps sub="0" />} />, <Eps sub={<Eps sub={<Eps sub="0" />} />} />, …</M> 的汇聚处，满足 <M><Eps sub={<Zeta sub="0" />} /> = <Zeta sub="0" /></M>。</>}
            >
              自吻碑
            </Term>
            。往它头上叠天门，它纹丝不动；把它的身高抄进底座的朱砂排队号里，映出来的<strong>还是它自己</strong>。
          </p>
        </div>

        {/* Three classical stone-tablet rules */}
        <div className="relative my-11 border-t-2 border-b-2 border-x border-t-[#967843] border-b-[#967843] border-x-[#cabfa9] bg-[#faf6ed] p-5 sm:p-6">
          <WorkbenchCorners />
          <p className="mb-4 text-[0.78rem] font-bold tracking-[0.22em] text-[#7a5820]">
            【随身三约 · 往后全程只靠这三条老规矩】
          </p>
          <div className="grid grid-cols-1 divide-y divide-[#dfd5c1] sm:grid-cols-3 sm:divide-x sm:divide-y-0">
            <div className="pb-3.5 sm:pr-5 sm:pb-0">
              <p className="text-[0.84rem] font-bold tracking-[0.12em] text-[#922e1e]">一 · 汇聚处</p>
              <p className="mt-1.5 mb-0 text-[0.9rem] leading-[1.76] text-[#3a362e]">
                一串没完没了往上的石碑全停在某处下面，<strong>头一块比它们都高的碑</strong>，就是这串的汇聚处。
              </p>
            </div>
            <div className="py-3.5 sm:px-5 sm:py-0">
              <p className="text-[0.84rem] font-bold tracking-[0.12em] text-[#285360]">二 · 不跳步</p>
              <p className="mt-1.5 mb-0 text-[0.9rem] leading-[1.76] text-[#3a362e]">
                有限步里一步跨多大都行；可无穷一串走完后，<strong>下一脚必须正好踩在汇聚处上</strong>，不许顺势多蹦一寸。
              </p>
            </div>
            <div className="pt-3.5 sm:pt-0 sm:pl-5">
              <p className="text-[0.84rem] font-bold tracking-[0.12em] text-[#7a5820]">三 · 外接与内套</p>
              <p className="mt-1.5 mb-0 text-[0.9rem] leading-[1.76] text-[#3a362e]">
                加在碑外头只是往后排队；塞进底座的「编号」里，才是一整轮一整轮往上翻。
              </p>
            </div>
          </div>
        </div>

        <div className="story-prose">
          <p>
            「歇够了就起程吧，」石翁把凉掉的铜壶挂回腰间，「天亮之前，我带你一直走到<strong>世上一切有限规矩再也写不出新字的地方</strong>。别怕高，你腰上的竹筐一路都不会换；唯一会先耗光的，是手里的墨与尺。」
          </p>
          <p className="text-[0.88rem] text-[#635b4e]">
            （阅读小引：当前默认为「素卷」，正文不堆砌数学字母；轻点带虚底线的器物词可随时翻阅白话小笺，亦可在顶栏一键切换「夹注」或「全尺」。）
          </p>
        </div>
      </article>

      <CodexDivider />

      {/* ==================== CHAPTER 1 ==================== */}
      <article id="ch1" className="mx-auto max-w-[66rem] px-5 py-8 sm:px-8 sm:py-12">
        <div className="mx-auto max-w-[44rem]">
          <ChapterBanner
            seal="壹"
            kicker="第一折 · 换墨"
            title="青金墨与双环铜盘"
            subtitle="每当一种编号追上自己，就得换一瓶新墨；直到两只黄铜环替我们省下无穷多个墨瓶。"
            gist="在不动点上直接套旧规矩只会原地打转，必须先「硬添一石」才能迈出下一步。只要规矩守住「步步抬高且不跳步」，它就一定会有追上自己的不动点。把「第几种墨」和「第几座碑」做成内外两只铜环，就是二元维布伦铜盘。"
          />
        </div>

        {/* Asymmetric pairing of narrative opening with silk-mounted plate */}
        <div className="mt-6 grid grid-cols-1 items-center gap-9 lg:grid-cols-12 lg:gap-12">
          <div className="lg:order-2 lg:col-span-6">
            <figure className="plate-frame m-0">
              <img
                src="./images/ch1-brass-dial.jpg"
                alt="素宣纸上静置的双环旧黄铜测仪、盛青金石矿彩的石砚、朱砂碟与竹刻刀"
                className="block h-auto w-full object-cover"
                loading="lazy"
              />
            </figure>
          </div>

          <div className="lg:order-1 lg:col-span-6">
            <div className="story-prose">
              <p>
                天刚蒙蒙亮，阿迟犯的第一个错，几乎每个初学者都会犯。
              </p>
              <p>
                他想找第二座自吻碑，于是站在第一座自吻碑前，把它的身高抄进朱砂排队号，盘算着照昨夜的法子继续往里套。抄完第一遍，还是这块黑石头；抄完第二遍，寸步未移；哪怕连抄天门那么多遍，攒出来的整串脚印<strong>从头到尾全是同一块石头</strong>。
              </p>
              <p>
                「被漩涡吸住了。」石翁弯腰拾起一片指甲盖薄的碎石，轻轻垫在自吻碑顶上，「不动点就像水漩涡的正中心。你站在中心点上转旧规矩，转一万圈也出不去。想破局，第一步反倒最笨——<strong>先硬垫一块小石头，跨出漩涡眼再说</strong>。」
              </p>
            </div>
          </div>
        </div>

        <div className="story-prose mx-auto mt-10 max-w-[44rem]">
          <p>
            多垫了这一片薄石，静止当场打破。阿迟从「自吻加一」重新出发，先叠天门找回下一块朱砂碑，再把新碑一遍遍塞回朱砂排队号——套着套着，号与碑果然<strong>第二次</strong>严丝合缝撞在一起，立出了
            <Term
              label={<>第二座自吻碑 · <Zeta sub="1" /></>}
              note={<>从 <M><Zeta sub="0" /> + 1</M> 起步（绝不可从 <Zeta sub="0" /> 起步），反复送进 <M>α ↦ <Eps sub="α" /></M> 取汇聚处：<M>sup&#123;<Zeta sub="0" />+1, <Eps sub={<><Zeta sub="0" />+1</>} />, <Eps sub={<Eps sub={<><Zeta sub="0" />+1</>} />} />, …&#125;</M>。</>}
            >
              第二座自吻碑
            </Term>
            。
          </p>
          <p>
            朱砂管不住自吻碑了，石翁便在砚台里研开乌黑发亮的
            <Term
              label={<>玄墨 · <Zeta sub="α" /></>}
              note={<>按大小顺序专门给全部「自吻碑」（满足 <M><Eps sub="ξ" /> = ξ</M> 的序数）排号的新规矩。它自己依然步步抬高且不跳步。</>}
            >
              玄墨
            </Term>
            ，专门给一座座自吻碑编新号：零号玄墨碑、一号玄墨碑、二号玄墨碑……
          </p>
          <p>
            「慢着，你想明白没有，」石翁用竹笔敲了敲砚沿，「凭什么朱砂一定能追上自己，玄墨也一定能追上自己？万一哪天换了种新墨，号永远比碑矮半截、一辈子追不上呢？」
          </p>
          <p>
            老人在湿泥地上画了两条极好懂的脚印：
          </p>
          <p>
            第一条规矩<strong>步步往前指，而且绝不跳步</strong>。每当你站定在某处，规矩就往更远处一指：「去那儿！」你听话走过去作为第二步，它又往更前头一指：「再去那儿！」你干脆连走无穷多步，把第 1 步、第 2 步、第 3 步……全收拢到它们的<strong>汇聚处</strong>。现在问：规矩如果站在那个汇聚处上，该指向哪儿？因为它守着「不跳步」的死约，它在汇聚处指出的落点，必须正好等于前面那一串目标的汇聚处——<strong>可第 1 步的目标就是你的第 2 步脚印，第 2 步的目标就是你的第 3 步脚印，整串目标跟整串脚印根本就是同一支队伍！</strong>两支一模一样的队伍收束到同一个终点，规矩一指，指的只能是你脚底下这块石头自己。
          </p>
          <p>
            第二条规矩只改了一丁点：每走一步，固定<strong>往右多挪一石</strong>。它也步步抬高，唯独到了汇聚处耍赖——前面一、二、三……明明聚在天门门口，它偏不踩在天门上，顺势多蹦一寸落到「天门加一」上。就因为这一寸跳步，每次眼看要追平就往前窜一步，整条无穷古道跑穿了，也撞不见半个不动点。
          </p>

          <blockquote className="story-quote">
            <p>
              「少了一句『不跳步』，不动点可以连半个都不剩。你在远山地形图里熟知的『不跳步的路（闭无界路）』，和今天刻碑人追不动点的规矩，底下本就是同一副骨架。」
            </p>
          </blockquote>

          <p>
            想通了这一节，往前的路顺畅得像顺水行舟。拿玄墨的排队号再去追玄墨的碑身——零号自吻碑、「零号自吻」号自吻碑、再套一层玄墨号……撞出来的那块冷蓝巨石，石翁替它点上
            <Term
              label={<>青金碑 · <Eta sub="0" /></>}
              note={<>玄墨排队号追上自己的头一座不动点，即 <M><Zeta sub="0" />, <Zeta sub={<Zeta sub="0" />} />, <Zeta sub={<Zeta sub={<Zeta sub="0" />} />} />, …</M> 的汇聚处，满足 <M><Zeta sub={<Eta sub="0" />} /> = <Eta sub="0" /></M>。叠塔、朱砂、玄墨三套功夫在它身上全数失效。</>}
            >
              青金墨
            </Term>
            。
          </p>
          <p>
            青金追平自己换赭石，赭石追平自己换石绿，石绿再追换雄黄……阿迟低头数了数包袱里的矿石罐子，苦笑道：「师父，照这么换下去，不出半柱香，天底下的颜色名都不够咱们起了。」
          </p>
          <p>
            石翁压根没打算再开新颜料罐。他从木匣里捧出一只沉甸甸的
            <Term
              label={<>双环铜盘 · <Phi args="α, β" /></>}
              note="二元维布伦函数（Veblen, 1908）。外环 α 写「第几种墨」（α = 0 是叠天门次方；α > 0 时专门挑出前面所有 γ < α 旧墨全都涂不动的不动点），内环 β 写「这种墨下的第 β 座碑」。"
            >
              双环铜盘
            </Term>
            ：「挨个起名最笨，<strong>直接给墨色本身编号</strong>就省事了。看仔细：<strong>外环刻『第几种墨』，内环刻『这种墨的第几座碑』</strong>。外环拨零是叠小塔，拨一是朱砂，拨二是玄墨，拨三是青金。外环每往前推一格，盘心就自动筛出<strong>前面所有旧墨泼上去全都纹丝不动</strong>的石头。」
          </p>
          <p>
            阿迟试着把外环一口气拧过四、五、六、七……拧完所有有限数字，外环「嗒」地停在天门格，内环归零。盘心立起一块
            <Term
              label={<>百墨不侵碑 · <Phi args="ω, 0" /></>}
              note={<>二元维布伦外环填 <M>ω</M>、内环填 <M>0</M>，即 <M>1, <Eps sub="0" />, <Zeta sub="0" />, <Eta sub="0" />, …</M> 的汇聚处。一切有限号墨色对它全都不动。切记：它只有两只环，远小于闭环碑 <GammaOrd sub="0" />，绝不是小维布伦序数！</>}
            >
              百墨不侵碑
            </Term>
            ——无论是一号墨、十号墨还是一万号墨，凡是有限数字叫得出来的旧墨，泼上去全都滑落无痕。
          </p>
          <p>
            阿迟刚想松口气，石翁却屈指弹了弹外环那大半圈还没走到的空刻槽：「别停呀。外环才刚走到天门——外环自己能填的编号，可也是整整一条古道呢。」
          </p>

          <ScaleDrawer
            title="第一折尺注 · 正规函数与二元维布伦铜盘"
            subtitle="为何必须先加一才能迈步、不动点引理的三个条件与反例，以及百墨不侵碑的常见误认"
            intuition="只要一条规矩「步步往高处指」而且在无穷串尽头「绝不跳步」，你顺着它一步接一步走无穷多次，收束点就必定追平自己；把这招「挑不动点」做成可编号的外环，就是二元维布伦函数。"
            mappings={[
              {
                story: "不跳步且步步抬高的规矩",
                mathName: "正规函数（normal function）",
                detail: (
                  <>
                    定义在序数上的函数 <M>f</M>，同时满足两条：① <strong>严格递增</strong>（<M>α &lt; β</M> 必有 <M>f(α) &lt; f(β)</M>）；② <strong>极限处连续</strong>（对每个极限序数 <M>λ</M>，<M>f(λ) = sup&#123;f(α) : α &lt; λ&#125;</M>）。
                  </>
                ),
              },
              {
                story: "朱砂 / 玄墨 / 青金",
                mathName: <><Eps sub="α" /> / <Zeta sub="α" /> / <Eta sub="α" /></>,
                detail: (
                  <>
                    分别对应双环铜盘里的 <Phi args="1, α" />、<Phi args="2, α" />、<Phi args="3, α" />。其中{" "}
                    <M><Zeta sub="0" /> = sup&#123;0, <Eps sub="0" />, <Eps sub={<Eps sub="0" />} />, …&#125;</M>，
                    <M><Eta sub="0" /> = sup&#123;0, <Zeta sub="0" />, <Zeta sub={<Zeta sub="0" />} />, …&#125;</M>。
                  </>
                ),
              },
              {
                story: "双环铜盘",
                mathName: <>二元维布伦函数 <Phi args="α, β" />（Veblen, 1908）</>,
                detail: (
                  <>
                    规定 <M><Phi args="0, β" /> = ω<sup>β</sup></M>；对任意 <M>α &gt; 0</M>，<M><Phi args="α, ·" /></M> 严格递增枚举对<strong>一切</strong> <M>γ &lt; α</M> 都满足 <M><Phi args="γ, ξ" /> = ξ</M> 的公共不动点。
                  </>
                ),
              },
            ]}
            theorem={{
              name: "正规函数不动点引理（Veblen, 1908）",
              statement: (
                <>
                  任意正规函数 <M>f</M> 都有任意大的不动点，且把它的全部不动点按顺序排成的新函数（导函数）依然是正规函数。进一步，任意按<strong>集合</strong>索引的一族正规函数（若限制在首个不可数序数 <W1 /> 内部取不动点，则需族的个数少于 <W1 />，即至多可数个），其公共不动点依然无界且闭。
                </>
              ),
              conditions: [
                {
                  condition: "连续性（不跳步）",
                  removed: (
                    <>
                      反例：<M>f(β) = β + 1</M> 严格递增，但在极限处 <M>f(ω) = ω + 1 ≠ ω</M>。它在汇聚处多跳了一步，结果<strong>连一个不动点都没有</strong>。
                    </>
                  ),
                },
                {
                  condition: "严格递增（若只留弱递增且连续）",
                  removed: (
                    <>
                      反例：常函数 <M>f(β) = 0</M> 既连续又弱递增，却只有唯一不动点 <M>0</M>，再也找不出比 <M>1</M> 更高的不动点。
                    </>
                  ),
                },
                {
                  condition: <>在 <W1 /> 内求公共不动点时「族的个数至多可数」</>,
                  removed: (
                    <>
                      在 <W1 /> 内，对每个 <M>α &lt; <W1 /></M> 取闭无界集 <M>C<sub>α</sub> = &#123;β &lt; <W1 /> : β &gt; α&#125;</M>。每一条都是闭无界路，但把足足 <Aleph1 /> 条放一起取交集，结果变成<strong>空集</strong>（正则基数内普通交集只能交「比它自己少」的条数）。
                    </>
                  ),
                },
              ],
            }}
            pitfall={{
              wrong: (
                <>
                  ① 从 <Zeta sub="0" /> 起步反复套 <M>ε</M> 下标能走到 <Zeta sub="1" />。② 把 <Phi args="ω, 0" /> 当成「小维布伦序数」。
                </>
              ),
              right: (
                <>
                  ① 因为 <M><Eps sub={<Zeta sub="0" />} /> = <Zeta sub="0" /></M>，原地套多少遍都停在原地；必须先加 <M>1</M> 跨到 <M><Zeta sub="0" /> + 1</M> 再迭代。② <Phi args="ω, 0" /> 只是<strong>两只环</strong>里外环填 <M>ω</M>，远小于 <GammaOrd sub="0" />；小维布伦序数要允许任意有限多只环。
                </>
              ),
            }}
            proof={{
              label: "四行看懂为什么正规函数必有不动点",
              content: (
                <p className="m-0">
                  从任意起点 <M>α<sub>0</sub></M> 出发，令 <M>α<sub>n+1</sub> = f(α<sub>n</sub>)</M>（若某步已相等就提前完工），取汇聚处{" "}
                  <M>β = sup&#123;α<sub>0</sub>, α<sub>1</sub>, α<sub>2</sub>, …&#125;</M>。
                  由<strong>严格递增</strong>知 <M>β</M> 是极限序数；由<strong>极限连续（不跳步）</strong>得{" "}
                  <M>f(β) = sup&#123;f(α<sub>n</sub>)&#125; = sup&#123;α<sub>n+1</sub>&#125; = β</M>。故 <M>β</M> 必是不动点。
                </p>
              ),
            }}
          />
        </div>
      </article>

      <CodexDivider />

      {/* ==================== CHAPTER 2 ==================== */}
      <article id="ch2" className="mx-auto max-w-[66rem] px-5 py-8 sm:px-8 sm:py-12">
        <div className="mx-auto max-w-[44rem]">
          <ChapterBanner
            seal="贰"
            kicker="第二折 · 自吞之盘"
            title="外环追上自己的圆心"
            subtitle="自吻碑是「内环排队号」追上碑身；闭环碑是连「换第几种墨」的外环自己也追上了碑身。"
            gist="把双环铜盘的内环归零，每次把盘心刚吐出来的石碑原封不动抄回「外环（第几种墨）」，一轮接一轮往里喂。无穷多次回灌的汇聚处就是「闭环碑」——整只双环铜盘再也拼不出比它更高的名字。"
          />

          <div className="story-prose">
            <p>
              阿迟盯着手里这只双环铜盘，忽然看穿了昨夜与今晨的差别：
            </p>
            <p>
              昨夜立出<strong>自吻碑</strong>，靠的是<strong>内环追上自己</strong>——外环死死停在「朱砂」这一种墨上，只让内环的排队号去追碑身。如今手里有了外环，<strong>如果干脆拿碑身去填外环呢？</strong>
            </p>
            <p>
              他把内环拨回零按死，每轮只取那种墨色的头一座碑：
            </p>
            <p>
              起手外环填「零」，盘心吐出<strong>一块实石（一）</strong>。
            </p>
            <p>
              他把刚吐出的「一」抄进外环——盘心立刻跳过所有有限叠塔，吐出<strong>初定碑</strong>。
            </p>
            <p>
              下一手，他直接把<strong>整座初定碑的身高</strong>当作墨色编号塞进外环！铜盘嗡地一震，玄墨、青金、百墨不侵碑转瞬全成了脚底微尘，盘心立出一座高得令人眩晕的巨碑——凡编号排在初定碑之前的无穷多种墨，泼上来全数无效。
            </p>
            <p>
              阿迟没有停手。他把<strong>刚刚吐出的这座巨碑</strong>，反手又塞回了外环。
            </p>
            <p>
              吐出来的碑，立刻变成下一轮的墨色号；新吐出来的碑，再变成下一轮的墨色号……外环像一条自己吞食自己尾巴的黄铜蛇，一圈比一圈急，向着盘心收拢。
            </p>
            <p>
              走完这一整串无穷回灌，阿迟在汇聚处停下脚步。他试着把眼前这块温润浑圆的灰石碑再抄进外环、内环归零——铜盘「咔哒」一声轻响，内外两环严丝合缝咬平，<strong>吐出来的正是这块灰碑自己</strong>。
            </p>
            <p>
              「立稳了，这块叫
              <Term
                label={<>闭环碑 · <GammaOrd sub="0" /></>}
                note="费弗曼–许特序数（Feferman–Schütte ordinal, 1964），是 α ↦ φ(α, 0) 的最小不动点，也是从 0 出发仅用加法与二元维布伦 φ 在有限步内写不出来的最小序数。"
              >
                闭环碑
              </Term>
              。」石翁抚过平滑的碑额，「从现在起，哪怕把『零』、『前后拼接（加法）』和『整只双环铜盘』全交给你，只要你手里拿的是比闭环碑矮的零件，任你套上一万层，也永远拼不出闭环碑的高度。」
            </p>
            <p>
              老人顺口提起一桩行内旧闻：有一派极讲究稳妥的匠人（数学上叫<strong>直谓主义</strong>），立过一条类似编字典的规矩——<strong>解释新词时，只准用前面已经编好的旧词，绝不准偷看整本还没编完的未来大字典</strong>。守着这条干干净净的洁癖，他们能把可靠的路铺到哪儿？
            </p>
            <p>
              不偏不倚，正好停在这座闭环碑脚下。
            </p>
          </div>
        </div>

        {/* Interactive Instrument 1 */}
        <VeblenDial />

        <div className="mx-auto max-w-[44rem]">
          <ScaleDrawer
            title={<>第二折尺注 · 费弗曼–许特序数 <GammaOrd sub="0" /></>}
            subtitle="强临界序数、直谓数学的经典界碑，以及为何绝不能把它说成「二阶算术的上限」"
            intuition={
              <>
                双环铜盘左槽填墨号、右槽填碑号；如果从 <M>0</M> 出发反复做「左槽 = 上一步吐出的碑、右槽 = <M>0</M>」，收束到的第一个连左槽都追平自己的点就是 <GammaOrd sub="0" />——它是两只环能表达的绝对天花板。
              </>
            }
            mappings={[
              {
                story: "闭环碑（外环自吞的圆心）",
                mathName: <>费弗曼–许特序数 <GammaOrd sub="0" /></>,
                detail: (
                  <>
                    函数 <M>α ↦ <Phi args="α, 0" /></M> 的最小不动点，由序列{" "}
                    <M>1, <Eps sub="0" />, <Phi args={<><Eps sub="0" />, 0</>} />, <Phi args={<><Phi args={<><Eps sub="0" />, 0</>} />, 0</>} />, …</M> 逼近。等价定义：从 <M>0</M> 出发，仅靠序数加法和二元 <Phi args="α, β" /> 无法在有限步内从下方拼出的最小序数（最小「强临界序数」）。
                  </>
                ),
              },
              {
                story: "稳妥匠人的编字典界线",
                mathName: <>ATR<sub>0</sub> 与经典直谓分析（1964）</>,
                detail: (
                  <>
                    费弗曼（1964）与许特（1964/1965）独立证明，<GammaOrd sub="0" /> 是「给定自然数整体后的直谓分析」以及二阶算术子系统 ATR<sub>0</sub>（算术超限递归）的证明论序数。注：学界对「<GammaOrd sub="0" /> 是否是直谓数学不可逾越的绝对边界」仍有讨论（如 Weaver 2005）。
                  </>
                ),
              },
            ]}
            theorem={{
              name: "闭环碑的下方封闭定理",
              statement: (
                <>
                  任意 <M>β &lt; <GammaOrd sub="0" /></M> 都能由 <M>0</M>、有限次加法与二元 <Phi args="·, ·" /> 写成有限长式子；反之，只要零件 <M>α, β &lt; <GammaOrd sub="0" /></M>，必有 <M>α + β &lt; <GammaOrd sub="0" /></M> 且 <M><Phi args="α, β" /> &lt; <GammaOrd sub="0" /></M>。
                </>
              ),
              conditions: [
                {
                  condition: "只准用严格小于它的零件",
                  removed: (
                    <>
                      若允许把 <GammaOrd sub="0" /> 本身塞进外环、内环填 <M>1</M>，立刻得到严格更大的 <Phi args={<><GammaOrd sub="0" />, 1</>} />，再把外环自吞下去就会追出第二座闭环碑 <GammaOrd sub="1" />。
                    </>
                  ),
                },
                {
                  condition: "限制在两只铜环（二元 φ）",
                  removed: (
                    <>
                      只要左边多焊一只环变成三元 <Phi args="α, β, γ" />，仅用 <M>0</M> 和 <M>1</M> 一步就能写出 <M><Phi args="1, 0, 0" /> = <GammaOrd sub="0" /></M>，当场越过封印。
                    </>
                  ),
                },
              ],
            }}
            pitfall={{
              wrong: (
                <>
                  把 <GammaOrd sub="0" /> 说成「二阶算术的证明论序数」。
                </>
              ),
              right: (
                <>
                  错。<GammaOrd sub="0" /> 只是二阶算术子系统 <strong>ATR<sub>0</sub></strong> 的证明论序数；二阶算术里往后还有强得多的 <M><Pi11 />-CA<sub>0</sub></M>（第五折）、<M><Pi12 />-CA<sub>0</sub></M> 乃至完整二阶算术，远在 <GammaOrd sub="0" /> 之上。
                </>
              ),
            }}
          />
        </div>
      </article>

      <CodexDivider />

      {/* ==================== CHAPTER 3 ==================== */}
      <article id="ch3" className="mx-auto max-w-[66rem] px-5 py-8 sm:px-8 sm:py-14">
        <div className="mx-auto max-w-[44rem]">
          <ChapterBanner
            seal="叁"
            kicker="第三折 · 长匣万枝"
            title="长匣与山茱萸枯枝"
            subtitle="往左加环看似只是匠人的机巧，却不料一把冬日枯枝，早把这座高碑埋在了常理底下。"
            gist="两环不够就焊三环、四环（阿克曼序数）、直到任意有限多环的尽头（小维布伦序数——连日常排有限树枝的赌局都要靠它撑腰）；再把槽位本身排成超限长队但死守「每次只拨有限颗算珠」，便抵达这套地上加槽术的总终点：万槽碑（大维布伦序数）。"
          />

          <div className="story-prose">
            <p>
              两只环咬死了，最顺理成章的破法就是<strong>往左边再焊第三只环</strong>。
            </p>
            <p>
              第三只环拨到「一」、右边两环归零，立出来的恰好就是刚才那座闭环碑；随着三只环彼此追赶直到连最左一环也吞下自己，便再焊<strong>第四只环</strong>——四环初响落下的头一座碑，唤作
              <Term
                label={<>阿克曼序数 · <Phi args="1, 0, 0, 0" /></>}
                note="威廉·阿克曼（Ackermann, 1951）构造的四元维布伦首项 φ(1,0,0,0)。注：部分读物也会把更大的「小维布伦序数」混称为阿克曼序数，本卷严格区分两者。"
              >
                四轮孤碑
              </Term>
              。
            </p>
            <p>
              再往后是五环、六环、十环、一百环……把二环、三环、四环直到<strong>任意有限多只环</strong>能拼出的石碑全收进同一个汇聚处，便到了
              <Term
                label={<>小维布伦序数 · <PsiM arg={<><OmegaOrd /><sup><OmegaOrd /><sup>ω</sup></sup></>} /></>}
                note="有限多元维布伦函数的总极限：sup{φ(1,0), φ(1,0,0), φ(1,0,0,0), …}。只要每次只用有限多个槽位，无论开多少槽都停在它下面。"
              >
                有限匣尽头
              </Term>
              。
            </p>
            <p>
              听到这儿，阿迟心里犯起了嘀咕：三环套四环、百环套千环，这该不会只是刻碑匠关起门来自娱自乐的数字游戏吧？现实里哪有什么简单问题，非得搬出这么吓人的高碑不可？
            </p>
            <p>
              石翁笑而不答，随手折了一把干枯的山茱萸细枝，一字排开摆在青石板上。
            </p>
          </div>
        </div>

        {/* Full-width archival botanical plate for Kruskal's Tree Theorem */}
        <figure className="plate-frame my-10">
          <img
            src="./images/ch3-branching-trees.jpg"
            alt="米黄宣纸上从左至右渐次繁复的七株枯枝标本，右侧较繁枯枝内以极淡朱砂细线隐映出左侧较简枯枝的骨架结构"
            className="block h-auto w-full object-cover"
            loading="lazy"
          />
          <figcaption className="px-3 pt-2.5 pb-1 text-center text-[0.84rem] tracking-[0.04em] text-[#5a5245]">
            不管你把有限分叉的枯枝摆得多么千奇百怪，摆着摆着，前面某一枝的完整分叉骨架一定会原样浮现在后面某一枝体内。
          </figcaption>
        </figure>

        <div className="story-prose mx-auto max-w-[44rem]">
          <p>
            「来赌一局最笨的摆树枝。」石翁指着石板，「你一枝接一枝往下摆，每枝只准有<strong>有限个分叉</strong>。唯一一条禁令：<strong>后面摆上去的新枝里，不许藏着前面任何一枝的分叉骨架</strong>（把树枝拉长、添几根旁杈不算破坏骨架，只要原来的分叉上下辈分还在就算撞车）。你说，你能一辈子不撞车地摆下去吗？」
          </p>
          <p>
            阿迟比划了两下就乐了，随即又僵住了：要是第一枝图省事摆根光秃秃的直棍，那第二枝只要有半截树干就自带直棍，当场认输！就算第一枝聪明点，先摆个「三叉戟」，那从第二枝起全天下所有带三叉的树全被禁掉了，你只能小心翼翼摆细长的双叉；第二枝再摆个双叉，第三枝连双叉都受限……看似树枝越画越繁茂，其实每放下一枝，都在给往后的所有树枝张开大网。
          </p>
          <p>
            「<strong>这局赌，你必输无疑——不管怎么耍花招，一定会在有限步之内撞车。</strong>」石翁拍净手上的树皮屑，「这叫
            <Term
              label="克鲁斯卡尔树定理（1960）"
              note={<>任意由有限树（无标号或有限种标号）排成的无穷序列里，必有前面某棵树可保最近公共祖先关系地同胚嵌入后面某棵树。要严格证出这句大白话，闭环碑 <GammaOrd sub="0" /> 级别的直谓算力根本够不着，它的天然标尺正好落在「小维布伦序数」。</>}
            >
              枯枝必重之约
            </Term>
            。你看，题面里半个铜环也没提，三岁孩童都听得懂输赢；可要是想铁板钉钉<strong>证明</strong>『绝不存在永远不撞车的摆法』，哪怕搬来刚才那座闭环碑也撑不住腰，非得一直爬到这处<strong>有限匣尽头</strong>不可。」
          </p>
          <p>
            阿迟怔怔望着石板上隐隐重叠的枯枝，头一回真切摸到了这些巨碑的重量。
          </p>
          <p>
            既已跨过一切有限多只环，阿迟顺理成章想出了地上加槽术的终极一招：干脆铸一条望不见头的<strong>超限青铜长槽</strong>，直接拿古道上的石碑号去给槽位排座次——第零槽、第一槽、第天门槽、第初定碑槽……
          </p>
          <p>
            「准你铺无穷多个槽，但必须锁死一条铁规矩：」石翁一掌按住匣盖，「<strong>每一次定数，只准拨起有限几颗算珠，其余无穷多个槽位必须统统归零！</strong>」
          </p>
          <p>
            这道理一戳就透：我们平时比两个多位数谁大，全靠<strong>从最左边最高那一位比起</strong>。要是准你拨起无穷多颗算珠，要么往左一望没完没了，压根找不着最高位在哪儿；要么像写小数<strong>「零点一、零点零一、零点零零一……」</strong>一样，把一颗珠子往低位一格格无穷挪下去——每挪一格都变小，却一辈子踩不到底石，整条古道当场塌成流沙！
          </p>
        </div>

        {/* Connected Woodblock Progression Ledger (Replaces generic 4-card SaaS grid) */}
        <div className="workbench-paper my-11 p-5 sm:p-7">
          <WorkbenchCorners />
          <p className="mb-4 text-[0.78rem] font-bold tracking-[0.22em] text-[#7a5820]">
            【地上加槽四步尽头 · 步进谱】
          </p>
          <ol className="m-0 grid list-none grid-cols-1 divide-y divide-[#cfc2aa] border border-[#c6b79c] bg-[#faf6ed] p-0 lg:grid-cols-4 lg:divide-x lg:divide-y-0">
            {[
              {
                tag: "第壹步 · 四环初响",
                name: "四轮孤碑",
                plain: "在闭环碑的三环匣左边再添第四环，第一次拨动「一」。",
                footPlain: "四环铜匣的起点",
                footMath: <>阿克曼序数 <Phi args="1, 0, 0, 0" /></>,
              },
              {
                tag: "第贰步 · 穷尽有限环",
                name: "有限匣尽头",
                plain: "二环、三环、百环、万环……所有有限槽铜匣收束的总汇聚处，刚好撑住枯枝赌局。",
                footPlain: "有限槽位天花板",
                footMath: <>小维布伦序数 <PsiM arg={<><OmegaOrd /><sup><OmegaOrd /><sup>ω</sup></sup></>} /></>,
              },
              {
                tag: "第叁步 · 序数编槽位",
                name: "万槽碑",
                plain: "用序数给无穷长槽编号（死守每次只拨有限颗珠），直到连槽位编号也追平匣身。",
                footPlain: "地上加槽术总终点",
                footMath: <>大维布伦序数 <PsiM arg={<><OmegaOrd /><sup><OmegaOrd /><sup><OmegaOrd /></sup></sup></>} /></>,
              },
              {
                tag: "反例 · 破禁令塌陷",
                name: "无穷拨珠失底",
                plain: "一旦放开「只拨有限颗」的禁令，要么找不到最高位，要么像一串退位小数一样无限下坠。",
                footPlain: "良序当场瓦解",
                footMath: "缺「有限支集」即非良序",
                warn: true,
              },
            ].map((item) => (
              <li
                key={item.name}
                className={`flex flex-col justify-between p-4 sm:p-5 ${
                  item.warn ? "bg-[#f6eae5]" : ""
                }`}
              >
                <div>
                  <span
                    className={`text-[0.76rem] font-bold tracking-[0.14em] ${
                      item.warn ? "text-[#922e1e]" : "text-[#7a5820]"
                    }`}
                  >
                    {item.tag}
                  </span>
                  <h3 className="mt-1.5 text-[1.06rem] font-bold text-[#1d1b17]">
                    {item.name}
                  </h3>
                  <p className="mt-2 mb-0 text-[0.88rem] leading-[1.76] text-[#3b372f]">
                    {item.plain}
                  </p>
                </div>
                <p
                  className={`mt-3.5 mb-0 border-t pt-2 text-[0.8rem] ${
                    item.warn
                      ? "border-[#dec2b9] font-bold text-[#8c2b1c]"
                      : "border-[#e4dac6] text-[#285360]"
                  }`}
                >
                  {showMath ? item.footMath : item.footPlain}
                </p>
              </li>
            ))}
          </ol>
        </div>

        <div className="story-prose mx-auto max-w-[44rem]">
          <p>
            守住「每次只拨有限颗珠」的铁律，这条超限长槽一路收束到连槽位编号也彻底追平自己，化作巍峨的
            <Term
              label={<>大维布伦序数 · <PsiM arg={<><OmegaOrd /><sup><OmegaOrd /><sup><OmegaOrd /></sup></sup></>} /></>}
              note="超限多元维布伦函数的极限（允许序数编号的变元槽位，但要求有限支集，即每次只有有限个槽位非零）。它依然是可数序数。"
            >
              万槽碑
            </Term>
            。
          </p>
          <p>
            阿迟刚想开口问要不要再造一只「给长槽本身排座次」的巨匣，石翁却「哗啦」一声把满桌铜环、长匣全扫进麻布袋，系了个死结。
          </p>
          <p>
            「不加槽了。」老人推开吱呀作响的木门，第一次不再低头看脚下的路，而是抬手指向门外墨黑的夜云，「在地上拿旧梯子焊新梯子，焊到头也就是这一招。今晚换个活法——<strong>向天上借影子</strong>。」
          </p>

          <ScaleDrawer
            title="第三折尺注 · 多元维布伦、克鲁斯卡尔树定理与有限支集"
            subtitle="三元/四元记法、小/大维布伦之别，以及为何超限长槽绝不允许填无穷多个非零项"
            intuition="往左每多加一个槽位，就能把前一套系统的死胡同变成新起点；有限多槽走到底叫「小维布伦」，用序数给槽位排号（但每次只填有限个非零数）走到底叫「大维布伦」。"
            mappings={[
              {
                story: "三环与四轮孤碑",
                mathName: <><Phi args="1, 0, β" /> 与 <Phi args="1, 0, 0, 0" /></>,
                detail: (
                  <>
                    三元首项 <M><Phi args="1, 0, 0" /> = <GammaOrd sub="0" /></M>，一般地 <M><Phi args="1, 0, β" /> = <GammaOrd sub="β" /></M>；<M><Phi args="1, 1, 0" /></M> 是 <M>Γ</M> 下标追上自己的首个不动点。四元首项 <Phi args="1, 0, 0, 0" /> 即<strong>阿克曼序数</strong>（Ackermann, 1951）。
                  </>
                ),
              },
              {
                story: "有限匣尽头（小维布伦序数 SVO）",
                mathName: <>有限元维布伦总极限 / <PsiM arg={<><OmegaOrd /><sup><OmegaOrd /><sup>ω</sup></sup></>} /></>,
                detail: (
                  <>
                    即 <M>sup&#123;<Phi args="1, 0" />, <Phi args="1, 0, 0" />, <Phi args="1, 0, 0, 0" />, …&#125;</M>（在 Weiermann 的 <M>ϑ</M> 记法下写作 <M>ϑ(Ω<sup>ω</sup>)</M>）。
                  </>
                ),
              },
              {
                story: "万槽碑（大维布伦序数 LVO）",
                mathName: <>有限支集超限维布伦上限 / <PsiM arg={<><OmegaOrd /><sup><OmegaOrd /><sup><OmegaOrd /></sup></sup></>} /></>,
                detail: (
                  <>
                    允许用序数给槽位编号，但每次只准填有限个非零值（有限支集函数），在 <M>0</M>、加法与超限 <M>φ</M> 下封闭的最小非零序数。它依旧是<strong>可数、可计算</strong>的。
                  </>
                ),
              },
            ]}
            theorem={{
              name: "克鲁斯卡尔树定理（Kruskal, 1960；证明论分析 Rathjen–Weiermann, 1993）",
              statement:
                "对任意由有限树（无标号或取自有限种标号）组成的无限序列，必存在前面某棵树可以保最近公共祖先关系地同胚嵌入后面某棵树中。",
              conditions: [
                {
                  condition: "每棵树必须是「有限」的",
                  removed:
                    "若允许每棵树本身就有无穷多个分叉与节点，初等形式的克鲁斯卡尔定理不再直接适用（无穷树需要更苛刻的 Nash-Williams 良拟序条件）。",
                },
                {
                  condition: "超限维布伦中的「有限支集（仅有限位非零）」",
                  removed: (
                    <>
                      若准许无穷多个槽位同时非零：按高位优先比大小时，像「第 <M>0, 1, 2, …</M> 位全填 <M>1</M>」的串根本<strong>没有最高非零位</strong>；若倒过来令第 <M>0</M> 位最高、第 <M>1</M> 位次之……则立即造出{" "}
                      <M>(0,1,0,0,…) &gt; (0,0,1,0,…) &gt; (0,0,0,1,…) &gt; …</M> 的无穷下坠链，<strong>良序彻底崩溃</strong>。
                    </>
                  ),
                },
              ],
            }}
            pitfall={{
              wrong: (
                <>
                  简写成「ACA<sub>0</sub> + 克鲁斯卡尔树定理的证明论序数等于小维布伦序数」。
                </>
              ),
              right: (
                <>
                  不够严谨。ACA<sub>0</sub> 加上克鲁斯卡尔树定理后，已经能在系统内部<strong>证明</strong>小维布伦序数是良序，故其证明论序数严格高于小维布伦序数；准确表述是：小维布伦序数是无标号有限树克鲁斯卡尔定理对应的序数复杂度标尺（远强于 ATR<sub>0</sub> 的 <GammaOrd sub="0" />）。
                </>
              ),
            }}
          />
        </div>
      </article>
    </div>
  );
};
