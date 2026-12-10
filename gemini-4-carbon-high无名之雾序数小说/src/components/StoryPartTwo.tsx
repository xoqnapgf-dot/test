import React from "react";
import { ChapterBanner, CodexDivider, WorkbenchCorners } from "./BookOrnaments";
import { CollapsingWorkshop } from "./interactives/CollapsingWorkshop";
import { MistMachineLab } from "./interactives/MistMachineLab";
import { SkyGroundMap } from "./interactives/SkyGroundMap";
import {
  Aleph0,
  Aleph1,
  AlephW,
  Del11,
  Del12,
  Eps,
  Eta,
  GammaOrd,
  KleeneO,
  M,
  OmegaOrd,
  OrdQ,
  Phi,
  Pi11,
  Pi12,
  PsiB,
  PsiM,
  Sig01,
  Sig1,
  Sig11,
  W1,
  W1CK,
  W1Oracle,
  W2CK,
  WwCK,
  Zeta,
} from "./MathGlyph";
import { ScaleDrawer, Term } from "./ReadingHelpers";

export const StoryPartTwo: React.FC = () => {
  return (
    <>
      {/* ==================== CHAPTER 4 (PINE-SOOT RUBBING CLIMAX) ==================== */}
      <section
        id="ch4"
        className="surface-stone book-margin-lines book-margin-lines-dark border-y-2 border-[#6e5835] py-20 text-[#ede5d6] sm:py-28"
      >
        <div className="mx-auto max-w-[44rem] px-5 sm:px-8">
          <ChapterBanner
            dark
            seal="肆"
            kicker="第四折 · 逆转"
            title="借云投影"
            subtitle="从下往上焊梯子的手艺到头了。我们不爬上云去——我们请云投一道影子下来。"
            gist="口袋里预先揣一枚不可数的「悬钟名牌」，让漏斗专门指认「地上第一块还没被点名簿写出来的石头」。因为有限规则永远只能写出可数行名字，地上永远剩着空白；拿悬钟在云端轻轻搭几根梁，就能把刚才在地面爬断气的双环、百环、万槽碑一举折到脚下。"
          />

          <div className="story-prose-dark">
            <p>
              门外夜云低垂。极高极远的云隙深处，隐约悬着一道沉默无字的青铜巨弧。
            </p>
            <p>
              那是
              <Term
                dark
                label={<>第一座悬钟 · <OmegaOrd />（即 <W1 />）</>}
                note={<>第一个不可数序数（基数为 <Aleph1 />）。它装下了全体可数序数；在有可数选择公理时，无论把多少（可数个）可数序数首尾相接，都永远够不到它。</>}
              >
                天外悬钟
              </Term>
              。
            </p>
            <p>
              「别想着往那儿爬，」石翁把风灯搁在湿润的乌青石板上，「就算把地上可数无穷多块石碑全绑成一根长竿，也够不着它的钟沿——它根本装不进你腰间那只可数竹筐。」
            </p>
            <p>
              「爬不上去，抬头看它作甚？」
            </p>
            <p>
              「<strong>借它的名头，回地上找空白。</strong>」
            </p>
          </div>
        </div>

        {/* Dramatic full-measure silk-mounted rubbing plate */}
        <div className="mx-auto my-12 max-w-[70rem] px-4 sm:px-8">
          <figure className="plate-frame-dark m-0 overflow-hidden">
            <img
              src="./images/ch4-hanging-bell.jpg"
              alt="深墨云层高处孤悬一座无字青铜巨钟，一束极纤细清冷的青金垂光直穿虚空，射向湿黑玄石板上的微小黄铜漏斗与一圈微亮朱铜空环"
              className="block h-auto w-full scale-[1.012] object-cover"
              loading="lazy"
            />
          </figure>
        </div>

        <div className="mx-auto max-w-[44rem] px-5 sm:px-8">
          <div className="story-prose-dark">
            <p>
              石翁在黑石板上画了一册<strong>点名簿（工坊）</strong>，往一只粗布口袋里只丢了四粒初始母石：<strong>「空（零）」</strong>、<strong>「一」</strong>、<strong>「天门」</strong>，外加一枚冰凉的青铜片——上面拓着头顶那座<strong>悬钟的名牌</strong>。
            </p>
            <p>
              接着他在石板中央支起一只巴掌大的
              <Term
                dark
                label={<>折影漏斗 · <PsiM arg="α" /></>}
                note="序数折叠函数（本折采用最直观的 Madore 单钟尺，思想源于巴赫曼 1950 年）。无论墙上的准许签 α 挂多高，ψ(α) 永远输出悬钟 Ω 下方头一块没被点名簿 C(α) 写出来的可数序数。"
              >
                折影漏斗
              </Term>
              ，又在墙上钉了一枚可上下推拉的朱漆
              <Term
                dark
                label={<>准许签 · <M>α</M></>}
                note="控制漏斗闸门的门槛序数：只有同时满足「排在准许签 α 前面」且「已经被点名簿自己写出来」的名字，才获准投进漏斗。"
              >
                准许签
              </Term>
              ，定下三条一听就懂的铁律：
            </p>
          </div>

          {/* Crystal-clear 3-rule stone plaque */}
          <div className="relative my-9 border-t-2 border-b-2 border-x border-t-[#8a6d3b] border-b-[#8a6d3b] border-x-[#453b2e] bg-[#211e1a] p-5 sm:p-6">
            <WorkbenchCorners dark />
            <p className="mb-3.5 text-[0.78rem] font-bold tracking-[0.22em] text-[#d4b377]">
              【折影工坊三条铁律 · 先看明白规则再推签】
            </p>
            <ol className="m-0 list-none space-y-3 p-0 text-[0.92rem] leading-[1.82] text-[#e3dbcb]">
              <li className="border-l-2 border-[#9c7a44] pl-3.5">
                <strong className="text-[#f6efe2]">一、自由拼搭：</strong>
                点名簿里已有的名字，随便拿来做<strong>加、乘、叠次方</strong>，有限步反复拼到出不了新花样为止。
              </li>
              <li className="border-l-2 border-[#d4644e] pl-3.5">
                <strong className="text-[#f6efe2]">二、双门禁投料：</strong>
                想把某个数塞进折影漏斗，必须<strong>两关全过</strong>——它既得<strong>排在墙上准许签前面</strong>，又得是<strong>点名簿自己已经写得出来的数</strong>，绝不准从外头硬塞。
              </li>
              <li className="border-l-2 border-[#7eb0be] pl-3.5">
                <strong className="text-[#f6efe2]">三、专找头一处空白：</strong>
                点名簿写满收口后，漏斗往下扫一眼地面古道，把<strong>头一块没被点名簿写出名字的空石头</strong>指出来，立作今日之影。
              </li>
            </ol>
          </div>

          <div className="story-prose-dark">
            <p>
              阿迟先问到了点子上：「万一准许签拉得太高，点名簿把悬钟底下的地面石阶<strong>全写满了</strong>，漏斗岂不是找不到空白了？」
            </p>
            <p>
              「永远写不满。」石翁伸出四根手指，「口袋里只有四粒母石，每一步只做有限次加乘幂和投料。这就好比只给你四个汉字偏旁去造有限长的词——任你造上一万年，<strong>整本点名簿最多也只有可数无穷行</strong>。拿可数张名签去贴悬钟底下不可数级台阶，就像拿一竹筐沙子去填大海，<strong>地上永远空着头一块没贴上名签的石头</strong>。」
            </p>
            <p>
              阿迟放心了，伸手去推墙上的准许签：
            </p>
            <p>
              签在<strong>「空」</strong>：没有谁排在空前面，漏斗紧闭；只靠四粒母石加乘叠塔，最高只能逼近初定碑——漏斗叮一声，指认地上头一处空白是<strong>初定碑</strong>。
            </p>
            <p>
              签推到<strong>「一」</strong>：「空」过关入斗，初定碑变成现成新砖写进点名簿；拿它继续叠塔，空白退到了<strong>二号初定碑</strong>。
            </p>
            <p>
              签一路推过「天门」、推过「初定碑」，势如破竹，直到稳稳推上昨夜那块<strong>自吻碑</strong>——点名簿刚好填满自吻碑下面的每一级台阶，漏斗指出的空白也正好是<strong>自吻碑</strong>。
            </p>
            <p>
              阿迟顺手把签再往上推了一格：<strong>「自吻碑加一」</strong>。
            </p>
            <p>
              奇怪的事发生了。黄铜漏斗像突然被焊死了一样，<strong>纹丝不动</strong>，指着的<strong>还是自吻碑</strong>！
            </p>
            <p>
              「怎么卡壳了？！」阿迟瞪大眼，「准许签明明已经放行『自吻碑』了啊！」
            </p>
            <p>
              「第一关放行了，<strong>第二关没过！</strong>」石翁点着点名簿，「规矩只准投『点名簿自己已经写得出来』的数。你低头看看现在的点名簿：小的一头全比自吻碑矮，大的一头直接从天上的悬钟起跳——<strong>从自吻碑一直到悬钟脚下这整整一大片断层里，簿子里连半颗石子都没有！</strong>你手里根本没有『自吻碑』这块砖，门开得再大，你拿什么往漏斗里投？」
            </p>
            <p>
              阿迟不信邪，咬牙把准许签往高处猛拽——拽过青金碑、拽过双环闭环碑、拽过四轮孤碑、一直拽过万槽碑！可无论怎么拽，只要签还在地面打转，点名簿里那片断层就分毫无解，漏斗翻来覆去只会吐出冷冰冰的三个字：<strong>自吻碑</strong>。
            </p>
            <p>
              直到天快亮时，准许签「铮」地一声，<strong>越过了头顶那座天外悬钟</strong>——停在<strong>「悬钟加一」</strong>。
            </p>
            <p>
              阿迟脑子里轰地一亮：
            </p>
            <p>
              <strong>悬钟根本不需要从地上一点点拼出来——它的青铜名牌，打第一天起就揣在粗布口袋里！</strong>
            </p>
            <p>
              两道门禁头一回同时洞开！云端巨钟垂下一线清冷锐利的石青细光，悬钟名牌径直落入漏斗——「悬钟之影」（正是刚刚卡死亿万步的<strong>自吻碑</strong>！）当场化作一块滚烫的实砖砸进点名簿。横亘天地的断层一朝接通，锈锁应声崩碎！
            </p>
            <p>
              接下来的一幕，让阿迟彻底看呆了。师徒俩没再添一只铜环，只拿口袋里那枚「悬钟名牌」在云端轻轻搭了几根算术横梁：
            </p>
            <p>
              云上把<strong>悬钟乘悬钟</strong>，地上光斑一步跃上<strong>青金碑</strong>；云上把<strong>悬钟叠一次悬钟次方</strong>，地上光斑毫不费力，直接踩在了昔日榨干整只双环铜盘才够得着的<strong>闭环碑</strong>上；云上叠到「悬钟的悬钟的天门次方」，百环千环与枯枝赌局尽归脚底；云上叠成<strong>三层悬钟塔</strong>，连无尽长槽的<strong>万槽碑</strong>也被轻轻收进囊中！
            </p>
            <blockquote className="story-quote-dark">
              <p>
                「在地面上加环添槽、累断脊梁才爬完的千山万水，到了云端不过是多搭两根横梁的工夫。但千万清醒——梁搭在云上，<strong>漏斗照出来的每一块新碑，自始至终都老老实实躺在地面可数竹筐里</strong>。」
              </p>
            </blockquote>
            <p>
              最后，工坊拿悬钟自己当底，一层接一层往深空垒起云塔：一层悬钟、两层悬钟、三层、四层……直到整座云塔也像当年的初定碑一样再也叠不动了。到了这处<strong>云塔尽头</strong>，口袋里再没有比悬钟更大的第二枚名牌救场，单钟漏斗第二次、也是最后一次彻底定格——留在乌青石板上的终点，唤作
              <Term
                dark
                label={<>巴赫曼–霍华德序数 · <PsiM arg={<Eps sub={<><OmegaOrd /> + 1</>} />} /></>}
                note={<>单钟 Madore 式折叠的总极限（即 <M><PsiM arg={<OmegaOrd />} />, <PsiM arg={<><OmegaOrd /><sup><OmegaOrd /></sup></>} />, <PsiM arg={<><OmegaOrd /><sup><OmegaOrd /><sup><OmegaOrd /></sup></sup></>} />, …</M> 的汇聚处）。它是带无穷公理的轻量集合论 KPω（及单层归纳定义 ID<sub>1</sub>）的证明论序数。</>}
              >
                初钟之影
              </Term>
              。
            </p>
          </div>
        </div>

        {/* Interactive Instrument 2 */}
        <div className="mx-auto max-w-[68rem] px-4 sm:px-8">
          <CollapsingWorkshop />
        </div>

        <div className="mx-auto max-w-[44rem] px-5 sm:px-8">
          <ScaleDrawer
            dark
            title="第四折尺注 · 序数折叠函数与巴赫曼–霍华德序数"
            subtitle="Madore 单钟 ψ 的严格定义、为何点名簿恒为可数集、三条铁律逐一拆解反例"
            intuition="不直接从底下硬往上垒，而是往工具袋里预放一个高高在上的不可数符号 Ω，用有限长算式去给它算各种大号组合，然后规定 ψ(α) =「地上头一个还没被当前算式库点到名的可数序数」。"
            mappings={[
              {
                story: "第一座悬钟（名牌）",
                mathName: <><OmegaOrd /> = <W1 />（基数 <Aleph1 />）</>,
                detail: (
                  <>
                    第一个不可数序数。因为 <OmegaOrd /> 本身早已满足 <M>ω<sup><OmegaOrd /></sup> = <OmegaOrd /></M> 乃至 <M><Eps sub={<OmegaOrd />} /> = <OmegaOrd /></M>，所以在它之上拿 <OmegaOrd /> 反复自叠的云塔{" "}
                    <M>sup&#123;<OmegaOrd />, <OmegaOrd /><sup><OmegaOrd /></sup>, <OmegaOrd /><sup><OmegaOrd /><sup><OmegaOrd /></sup></sup>, …&#125;</M> 恰好是下一个 <M>ε</M> 数，记为 <Eps sub={<><OmegaOrd /> + 1</>} />。
                  </>
                ),
              },
              {
                story: "点名簿与折影漏斗",
                mathName: <>Madore 式单钟折叠 <M>C(α)</M> 与 <PsiM arg="α" /></>,
                detail: (
                  <>
                    初始袋 <M>C<sub>0</sub>(α) = &#123;0, 1, ω, <OmegaOrd />&#125;</M>；递推{" "}
                    <M>C<sub>n+1</sub>(α) = C<sub>n</sub>(α) ∪ &#123;γ+δ, γ·δ, γ<sup>δ</sup> : γ,δ ∈ C<sub>n</sub>(α)&#125; ∪ &#123;<PsiM arg="ξ" /> : ξ ∈ C<sub>n</sub>(α) 且 ξ &lt; α&#125;</M>；
                    收口 <M>C(α) = ⋃<sub>n&lt;ω</sub> C<sub>n</sub>(α)</M>；定义{" "}
                    <M><PsiM arg="α" /> = min&#123;β &lt; <OmegaOrd /> : β ∉ C(α)&#125;</M>。
                  </>
                ),
              },
              {
                story: "云梁与地面石碑精确对照",
                mathName: "Madore 标尺核对表",
                detail: (
                  <>
                    <M><PsiM arg="0" /> = <Eps sub="0" /></M>；对一切 <M><Zeta sub="0" /> ≤ α ≤ <OmegaOrd /></M> 恒有 <M><PsiM arg="α" /> = <Zeta sub="0" /></M>（断层冻结）；
                    <M><PsiM arg={<><OmegaOrd /> + 1</>} /> = <Eps sub={<><Zeta sub="0" /> + 1</>} /></M>（破冰）；
                    <M><PsiM arg={<><OmegaOrd /><sup>2</sup></>} /> = <Eta sub="0" /></M>；
                    <M><PsiM arg={<><OmegaOrd /><sup><OmegaOrd /></sup></>} /> = <GammaOrd sub="0" /></M>；
                    <M><PsiM arg={<><OmegaOrd /><sup><OmegaOrd />+1</sup></>} /> = <Phi args="1, 1, 0" /></M>；
                    <M><PsiM arg={<><OmegaOrd /><sup><OmegaOrd /><sup>2</sup></sup></>} /> = <Phi args="1, 0, 0, 0" /></M>（阿克曼）；
                    <M><PsiM arg={<><OmegaOrd /><sup><OmegaOrd /><sup>ω</sup></sup></>} /></M>（小维布伦）；
                    <M><PsiM arg={<><OmegaOrd /><sup><OmegaOrd /><sup><OmegaOrd /></sup></sup></>} /></M>（大维布伦）；
                    <M><PsiM arg={<Eps sub={<><OmegaOrd /> + 1</>} />} /></M>（巴赫曼–霍华德序数 BHO）。
                  </>
                ),
              },
              {
                story: "初钟之影的证明论地位",
                mathName: <>BHO = |KPω| = |ID<sub>1</sub>|</>,
                detail: (
                  <>
                    由巴赫曼（1950）首创不可数折叠思想，霍华德（1972）确立证明论刻度。顺带一提：定义里的不可数 <OmegaOrd /> 其实完全可以替换成第六折的「首个可容许序数 <W1CK />」（Rathjen），借不可数基数只是写起来最省力。
                  </>
                ),
              },
            ]}
            theorem={{
              name: "折影恒有定义且永远落在可数竹筐内",
              statement: (
                <>
                  对任意序数 <M>α</M>，点名簿 <M>C(α)</M> 的元素个数至多为可数无穷 <Aleph0 />，故必漏掉某个小于 <OmegaOrd /> 的可数序数，<M><PsiM arg="α" /> &lt; <OmegaOrd /></M> 永远成立。
                </>
              ),
              conditions: [
                {
                  condition: <><M>ξ ∈ C<sub>n</sub>(α)</M>（投料必须在工坊内已写出）</>,
                  removed: (
                    <>
                      若只看 <M>ξ &lt; α</M> 而不查点名簿，漏斗在 <Zeta sub="0" /> 处就不会冻结，而是退化成普通枚举 <M><PsiM arg="ξ" /> = <Eps sub="ξ" /></M>；到 <M>α = <OmegaOrd /></M> 时一口气塞进不可数多个 <Eps sub="ξ" />，<strong>地面空缺彻底消失，函数崩溃</strong>。
                    </>
                  ),
                },
                {
                  condition: <><M>ξ &lt; α</M>（严格小于准许签）</>,
                  removed: (
                    <>
                      若放宽为 <M>ξ ≤ α</M>，在求 <PsiM arg="α" /> 时就能把 <PsiM arg="α" /> 自己提前塞进 <M>C(α)</M>，造成「不在簿中的最小数却在簿中」的自指悖论。
                    </>
                  ),
                },
                {
                  condition: <>口袋里预置高空名牌 <OmegaOrd /></>,
                  removed: (
                    <>
                      若初始袋只放 <M>&#123;0, 1, ω&#125;</M>，断层永远无法弥合，对一切 <M>α ≥ <Zeta sub="0" /></M> 漏斗永久卡死在 <Zeta sub="0" />。
                    </>
                  ),
                },
              ],
            }}
            proof={{
              label: "为什么从自吻碑一直拉到悬钟，漏斗半步也不会动",
              content: (
                <p className="m-0">
                  在 <M>α = <Zeta sub="0" /></M> 时，点名簿在地面恰好填满 <M>[0, <Zeta sub="0" />)</M>，而由 <OmegaOrd /> 经加乘幂算出的大数全都 <M>≥ <OmegaOrd /></M>——也就是说，<strong>区间 <M>[<Zeta sub="0" />, <OmegaOrd />)</M> 在点名簿里空无一物</strong>！因此只要准许签 <M>α ≤ <OmegaOrd /></M>，任何满足「在簿中且 <M>&lt; α</M>」的投料 <M>ξ</M> 都必然 <M>&lt; <Zeta sub="0" /></M>，能投进去的料与 <M>α = <Zeta sub="0" /></M> 时完全一样，直到 <M>α = <OmegaOrd /> + 1</M> 才首次允许投放口袋里的 <OmegaOrd />。
                </p>
              ),
            }}
          />
        </div>
      </section>

      {/* ==================== CHAPTER 5 (BELL ARCHIPELAGO) ==================== */}
      <div className="surface-paper book-margin-lines">
        <article id="ch5" className="mx-auto max-w-[66rem] px-5 pt-20 pb-10 sm:px-8 sm:pt-26">
          <div className="mx-auto max-w-[44rem]">
            <ChapterBanner
              seal="伍"
              kicker="第五折 · 群钟借山"
              title="列钟倒灌，礁石未飞"
              subtitle="船夫抬头借北极星量海面暗礁的方位；暗礁自己，可没有飞上北斗。"
              gist="一号悬钟在云端卡死了，就请更高的二号悬钟专门往一号钟头顶投光破冻，再请三号钟、四号钟……一路请来不可达绝崖、马洛群峰、弱紧高天当高空参照星。但记住最关键的一句话：借来的参照星再高，折回脚下的每一块石碑依旧全是可数、可计算的！"
            />

            <div className="story-prose">
              <p>
                东方泛起鱼肚白。经历过昨夜破冰的阿迟，这回不等师父开口就抓住了窍门：
              </p>
              <p>
                「一号悬钟之所以在云塔尽头二次冻住，无非是因为云端工坊里少了一枚比它更大的名牌。」少年仰头望向更深的天幕，「要是我们在第一座悬钟头顶，再请来<strong>第二座连一号悬钟都够不着的巨钟</strong>呢？」
              </p>
              <p>
                石翁含笑点头，从袖中取出一把标着层号的<strong>多节折影尺</strong>。二号巨钟干的活非常干净：它不用直接往地面照，<strong>它专门往一号钟所在的云层投光——把一号钟够不着的云塔死胡同当场砸开！</strong>一号钟在云端重新跑起来，它投向地面的光斑自然跟着继续往前狂奔。
              </p>
            </div>
          </div>

          <figure className="plate-frame my-10">
            <img
              src="./images/ch5-bell-archipelago.jpg"
              alt="斜升入淡白云海的一长列古老青铜悬钟，远处淡入青黛陡峭绝崖与连绵群峰，底下浅石桥上老刻碑人与学徒并肩仰望"
              className="block h-auto w-full object-cover"
              loading="lazy"
            />
          </figure>

          <div className="story-prose mx-auto max-w-[44rem]">
            <p>
              二号钟也叠到顶了？请三号钟。三号钟也叠到顶了？请四号钟、五号钟、六号钟……
            </p>
            <p>
              晨雾中，一长列望不见尽头的青铜巨钟斜斜没入苍穹，影子像梯级瀑布一样从九天往下倒灌：百号钟破九十九号钟的冻，九十九号钟破九十八号钟的冻……直到一滴清露顺着一号钟的钟唇落回石桥，把整列群钟的汇聚处刻为
              <Term
                label={<>布赫霍尔茨序数 · <PsiB sub="0" arg={<OmegaOrd sub="ω" />} /></>}
                note={<>在布赫霍尔茨（Buchholz, 1986）多钟折叠尺中，借用 <M><OmegaOrd sub="1" />, <OmegaOrd sub="2" />, <OmegaOrd sub="3" />, …</M> 直至 <M><OmegaOrd sub="ω" /> = <AlephW /></M> 逐层倒灌得到的 <PsiB sub="0" arg={<OmegaOrd sub="ω" />} />。它是二阶算术「五大子系统」中最强者 <M><Pi11 />-CA<sub>0</sub></M>（及 <M>ID<sub>&lt;ω</sub></M>）的证明论序数。</>}
              >
                群钟碑
              </Term>
              ；若把群钟汇聚处之上再垒起的云塔尽头也一并折回地面，则立出更高一截的
              <Term
                label={<>塔凯蒂–费弗曼–布赫霍尔茨序数 · <PsiB sub="0" arg={<Eps sub={<><OmegaOrd sub="ω" /> + 1</>} />} /></>}
                note={<>简称 TFBO，是布赫霍尔茨（1986）<M>ψ<sub>ν</sub></M> 体系本身的封顶极限，严格大于群钟碑 <PsiB sub="0" arg={<OmegaOrd sub="ω" />} />，对应 <M><Pi11 />-CA + BI</M> 与 <M>ID<sub>ω</sub></M> 的证明论序数。</>}
              >
                群钟塔影
              </Term>
              。
            </p>
            <p>
              顺着列钟消散的极高处再往天边望，云海背后竟浮现出比群钟还要巍峨得多的<strong>青黛远山</strong>。
            </p>
            <p>
              「那便是你在另一幅地图上认得的大山了。」石翁抬手遥指，「头一面直插云霄的峭壁，是<strong>拿底下零件怎么拼都够不着的绝崖（不可达）</strong>；绝崖后头连绵的群峰，是<strong>无论铺哪条不跳步的路都躲不开绝崖的地形（马洛）</strong>；再往极高处，还有<strong>怎样两两涂色都必留一整片纯色的高天（弱紧）</strong>。后来的量路人胆子极大，把这些绝崖、群峰、高天的名牌一块接一块请进多级漏斗，借它们的巍峨结构往地面层层折影。」
            </p>
            <p>
              阿迟听得心跳如鼓，赶紧低头看了一眼腰间的竹筐：「师父！连不可达绝崖和马洛群峰都搬出来了，咱们脚下折出来的石碑，总该大得漫出这只竹筐了吧？」
            </p>
            <p>
              石翁哈哈一笑，伸手替他拍平衣襟：
            </p>
            <blockquote className="story-quote">
              <p>
                「半寸也没漫出去！<strong>老船夫抬头借北极星定海面礁石的位置，礁石可没有飞上北斗。</strong>天上借来当参照的是不可数、是绝崖、是群峰；可只要漏斗还是靠有限个符号、有限条规矩往下筛，<strong>落回地面的每一块石碑就统统还是可数的</strong>——甚至只要配好《比大小手册》，连一只木齿轮小算盘都能把它们排得明明白白。」
              </p>
            </blockquote>
            <p>
              话音落下，桥头忽然漫来一缕湿冷无声的白气。前方的石板路，到这儿忽然看不见字了。
            </p>
          </div>

          {/* Interactive Instrument 3 */}
          <SkyGroundMap />

          <div className="mx-auto max-w-[44rem]">
            <ScaleDrawer
              title="第五折尺注 · 布赫霍尔茨多钟尺与大基数辅助折影"
              subtitle="两把折叠尺的起点差异、BO 与 TFBO 的区分，以及「借大基数命名可数序数」的本质"
              intuition={
                <>
                  一把尺子卡住了，就引入更高一阶的折叠函数专门替低一阶函数生产新材料；哪怕高空借用了不可达、马洛、弱紧基数的名字，最终落到第 <M>0</M> 层 <M>ψ<sub>0</sub></M> 吐出来的依然全是可数可计算序数。
                </>
              }
              mappings={[
                {
                  story: "多节折影尺（注意换尺！）",
                  mathName: <>布赫霍尔茨函数族 <PsiB sub="ν" arg="α" />（Buchholz, 1986）</>,
                  detail: (
                    <>
                      设 <M><OmegaOrd sub="0" /> = 1</M>，对 <M>1 ≤ ν ≤ ω</M> 设 <M><OmegaOrd sub="ν" /> = ℵ<sub>ν</sub></M>。
                      <M>C<sub>ν</sub>(α)</M> 是包含一切小于 <OmegaOrd sub="ν" /> 的序数，并对序数加法及部分函数 <M>ξ ↦ <PsiB sub="μ" arg="ξ" /></M>（须同时满足 <M>μ ≤ ω</M>、<M>ξ ∈ C<sub>ν</sub>(α)</M>、<M>ξ &lt; α</M>、<M>ξ ∈ C<sub>μ</sub>(ξ)</M> 四条）封闭的最小集合；定义{" "}
                      <M><PsiB sub="ν" arg="α" /> = min&#123;β : β ∉ C<sub>ν</sub>(α)&#125;</M>。起点比第四折 Madore 尺低一档：<M><PsiB sub="0" arg="0" /> = 1</M>，<M><PsiB sub="0" arg={<OmegaOrd sub="1" />} /> = <Eps sub="0" /></M>，<M><PsiB sub="0" arg={<OmegaOrd sub="2" />} /> = BHO</M>。
                    </>
                  ),
                },
                {
                  story: "群钟碑 vs 群钟塔影",
                  mathName: <>BO（<PsiB sub="0" arg={<OmegaOrd sub="ω" />} />）与 TFBO（<PsiB sub="0" arg={<Eps sub={<><OmegaOrd sub="ω" /> + 1</>} />} />）</>,
                  detail: (
                    <>
                      <strong>布赫霍尔茨序数（BO）</strong> = <M><PsiB sub="0" arg={<OmegaOrd sub="ω" />} /></M> = <M>|<Pi11 />-CA<sub>0</sub>|</M> = <M>|ID<sub>&lt;ω</sub>|</M>；
                      <strong>塔凯蒂–费弗曼–布赫霍尔茨序数（TFBO）</strong> = <M><PsiB sub="0" arg={<Eps sub={<><OmegaOrd sub="ω" /> + 1</>} />} /></M> = <M>|<Pi11 />-CA + BI|</M> = <M>|ID<sub>ω</sub>|</M>，严格更大。
                    </>
                  ),
                },
                {
                  story: "借绝崖、群峰、高天折影",
                  mathName: "大基数辅助序数分析（Jäger / Rathjen / Arai）",
                  detail: (
                    <>
                      借<strong>不可达基数</strong> <M>I</M> 刻画 KPi（与 <M><Del12 />-CA + BI</M> 等强）；借<strong>马洛基数</strong> <M>M</M> 刻画 KPM（Rathjen 1994 与 Arai 独立完成）；借<strong>弱紧基数</strong> <M>K</M> 与稳定序数推进至 <M><Pi12 />-CA<sub>0</sub></M> 层面（Rathjen 1995/2005 与 Arai）。
                    </>
                  ),
                },
              ]}
              theorem={{
                name: "大基数在序数分析中只是可替换的脚手架",
                statement: (
                  <>
                    用来定义这些可数记号系统的不可数基数（<Aleph1 />、不可达 <M>I</M>、马洛 <M>M</M>、弱紧 <M>K</M>），在证明论中均可替换成对应的「递归大序数」（可容许序数 <W1CK />、递归不可达、递归马洛、递归弱紧——全都是可数序数），并不要求真实宇宙中真有大基数存在。
                  </>
                ),
                conditions: [
                  {
                    condition: "配套的语法规范项与可计算比大小算法",
                    removed: (
                      <>
                        仅在集合论里写出函数 <PsiB sub="ν" arg="α" /> 还不算真正的「序数记号系统」；必须再筛出唯一规范字符串集 <M>OT</M> 并给出普通程序可判定的全序 <M>&lt;</M>（如 Buchholz 1986 配套构造的 <M>(OT, &lt;)</M>），才能供有限算盘机械操作。
                      </>
                    ),
                  },
                ],
              }}
              pitfall={{
                wrong: (
                  <>
                    ① 以为借马洛/弱紧基数折出来的序数「个头接近大基数」。② 把 <PsiB sub="0" arg={<OmegaOrd sub="ω" />} /> 与 <PsiB sub="0" arg={<Eps sub={<><OmegaOrd sub="ω" /> + 1</>} />} /> 混作同一个数。
                  </>
                ),
                right: (
                  <>
                    ① 大基数只是<strong>高空借力命名的望远镜</strong>；折出来的礁石全在 <Aleph0 /> 竹筐内，且全部远远小于 <W1CK />。② 前者是 BO（<M><Pi11 />-CA<sub>0</sub></M>），后者是更高一截的 TFBO（<M><Pi11 />-CA + BI</M>）。
                  </>
                ),
              }}
            />
          </div>
        </article>
      </div>

      {/* ==================== CHAPTER 6 (WHITE MIST & HARRISON) ==================== */}
      <section id="ch6" className="surface-mist book-margin-lines border-t border-[#c5d0cc] py-20 sm:py-28">
        <div className="mx-auto max-w-[44rem] px-5 sm:px-8">
          <ChapterBanner
            mist
            seal="陆"
            kicker="第六折 · 白雾伪梯"
            title="有字路标的尽头"
            subtitle="古道尽头没有高墙，也没有深涧——只有一片让世间一切有限图纸集体失明的平雾。"
            gist="凡是能用一台总能停机的有限程序给自然数排出来的真良序，就叫「可计算序数（有字里程石）」。因为程序图纸总共只有可数张，它们的总上限「无名之雾（丘奇–克莱尼序数）」依然是可数的！之所以造不出越过它的总管大盒，是因为图纸堆里混着像「无底回廊」那样连无穷层停机先知都查不出破绽的假良序。"
          />

          <div className="story-prose">
            <p>
              石道走到这里，忽然平平地断在了乳白色的晨雾前。最后一块棱角分明的青石砖上，静静躺着一片被秋霜染红的小枯叶。
            </p>
            <p>
              石翁盘腿坐到石砖边，从包袱最底下摸出一只孩童巴掌大的<strong>木齿轮机关盒</strong>。
            </p>
            <p>
              「走了这么久，咱们把『有字的里程石』彻底摊开讲透吧。」老人掀开盒盖，里头只有几张写着字的小纸条，「什么叫一道超限队形<strong>能用有限规矩写出来</strong>？可不是叫这只小木盒把无穷多级台阶一粒粒数完——谁也数不完。它的活简单极了：你随便从竹筐里抓<strong>两粒自然数石子</strong>丢进去，木齿轮咔哒转上<strong>有限几圈</strong>就敲响铜铃，明确告诉你<strong>谁排在前、谁排在后</strong>。」
            </p>
            <p>
              比方说，只写两行大白话塞进盒里：「<strong>偶数统统排在奇数前头；同偶或同奇，按原本大小排。</strong>」零、二、四、六……无穷偶数排完，后头再接一、三、五、七……石子一颗没添，两行字就排出了<strong>两道相连的天门</strong>。而且不管你从哪粒石子往回倒退着踩，有限几步之内一定踩回「零」停住，绝没有无底流沙。
            </p>
            <p>
              「只要能由这样一只总会停机的机关盒比出先后、而且<strong>绝不暗藏无限下坠阶梯</strong>的队形，」石翁说，「就是一块
              <Term
                label="可计算序数（递归序数）"
                note={<>若存在总能停机的图灵机判定自然数的可计算子集 <M>S ⊆ ℕ</M> 上的二元关系 <M>≺</M>，使 <M>(S, ≺)</M> 构成良序且序型为 <M>α</M>（无穷情形可直接取 <M>S = ℕ</M>），则称 <M>α</M> 为可计算序数。它与克林记号集里的合法记号一一对应。</>}
              >
                有字的里程石
              </Term>
              。咱们一路走过的初定碑、自吻碑、闭环碑、万槽碑、初钟之影、群钟碑，乃至借远山绝崖折下来的高碑，每一块都能写进某只木齿轮盒子里。」
            </p>
          </div>
        </div>

        <div className="mx-auto my-11 max-w-[68rem] px-4 sm:px-8">
          <figure className="plate-frame m-0">
            <img
              src="./images/ch6-white-mist.jpg"
              alt="平直的青石古道在水平乳白浓雾前戛然而止，最后一块实石角上停着一片枯红小叶，雾气深处隐约悬浮着彼此平行、没有底端的破碎石阶幻影"
              className="block h-auto w-full object-cover"
              loading="lazy"
            />
          </figure>
        </div>

        <div className="mx-auto max-w-[44rem] px-5 sm:px-8">
          <div className="story-prose">
            <p>
              阿迟眼睛一亮，脱口而出：「师父，那还不简单！每张程序纸条都只有有限多个字，把天下所有能写出来的纸条按长短字典序排成一队：一号盒、二号盒、三号盒……<strong>统共也才可数无穷只！</strong>咱们再造一只<strong>总管大盒</strong>，把里面所有『真没有无底洞』的好盒子挑出来首尾焊成一条长路——不就一把跨过所有有字路标了吗？」
            </p>
            <p>
              「前半句你算得滴水不漏！」石翁赞许地点点头，「天下图纸确实只有可数张。甚至连平时容易惹是非的『闭眼瞎抓（选择公理）』都用不着——要是同一种队形有很多张图纸都能排出来，咱们干脆规定<strong>只认编号最小的那一张图纸</strong>，一块碑对一个自然数，干净利落。所以，把古往今来全部有字里程石拢到一块儿的汇聚处——眼前这道白雾线——<strong>千真万确还是可数的，依然装在你的旧竹筐里！</strong>」
            </p>
            <p>
              「那为什么焊不成总管大盒？」
            </p>
            <p>
              「因为那堆图纸里，混进了<strong>任何机器都挑不干净的伪造良序</strong>。」
            </p>
            <p>
              老人告诉他：想用机器判断另一台机器「停不停机」，本就已经办不到；而想判断一台机器排出的无穷长队里<strong>「有没有在暗处藏着一条永远踩不到底的流沙链」</strong>，难度比停机问题还要恐怖一整个层级。哪怕前人克莱尼用自然数搭出了一本一个不漏收齐天下所有有字里程石的
              <Term
                label={<>克林总目录 · <KleeneO /></>}
                note={<>克莱尼（Kleene, 1938）给全部可计算序数编的自然数暗码本：<M>0</M> 记零；<M>2<sup>i</sup></M> 记加一；<M>3·5<sup>e</sup></M> 记第 <M>e</M> 号全程序吐出的递增记号串（在记号树偏序 <M>&lt;<sub>O</sub></M> 下严格递增）的汇聚处。它一个不漏，但「判断哪个自然数是真暗码」是 <Pi11 />-完全难题，没有任何算法能筛出来。</>}
              >
                暗码总簿
              </Term>
              ，世上也造不出能把真页码和假页码自动分家的筛子。
            </p>
            <p>
              说着，石翁指了指雾边一只正在咔哒轻响的小木盒：「不信你看它排出来的这条
              <Term
                label={<>哈里森伪良序 · <W1CK /> · (1 + <OrdQ />)</>}
                note={<>哈里森（Harrison, 1968）构造的可计算全序：前半截是完整的真良序 <W1CK />，后半截按有理数序型稠密排列着无穷多份 <W1CK /> 副本。它明明有无限递降链（不是良序），却没有任何可计算乃至超算术（<Del11 />）方法能找出其中任何一条下坠链！</>}
              >
                无底回廊
              </Term>
              。」
            </p>
            <p>
              这只木盒排出的石道分前后两截：前半截实实在在走完了<strong>天下全部有字里程石</strong>；可一过雾线，后半截悄悄碎成了无数段悬在半空的古道幻影——就像任意两个分数中间永远还夹着别的分数一样密密麻麻。只要站在雾外俯瞰，从后半截随便挑一块往左跳，就能踩着幻影永远往下掉，<strong>根本没有底</strong>。
            </p>
            <p>
              可最骇人的是：哪怕你给验伪机器装上能预知停机问题的神谕先知，再叠上初定碑层、闭环碑层、叠遍一切有字路标层的连环先知去搜查这只木盒，<strong>也休想在里面抓出哪怕一根往下掉的细丝！</strong>在所有算法的眼睛里，这条假路和真古道严丝合缝，连真假分界线断在哪一寸都切不出来。
            </p>
            <p>
              阿迟听得后背发凉，忽然想起一事，连忙追问：「等等，师父！咱们今天整座数学大厦所用的那本<strong>现代集合论公理大全（ZFC）</strong>，明明连天外悬钟、连远山绝崖都能谈论、都能证明它们存在——难道连它也被这道小小的白雾挡住了吗？」
            </p>
            <p>
              「<strong>问得好！把这两件事彻底分清，你才算真出师了！</strong>」石翁竖起两根手指，一字一句道：
            </p>
            <blockquote className="story-quote">
              <p>
                「<strong>『站在高空指认远方有座山』，和『在地面给手里的木齿轮图纸一张张盖免检章』，根本是两码事！</strong>
                <br />
                那本现代集合论公理大全站在高处，当然能轻而易举证明『白雾存在，而且可数』！真正连『白雾能收拢成一个现成集合』都证不出来的，是第四折那本只够折出初钟之影的<strong>轻量集合小册（KPω）</strong>——因为它自己恰好就住在白雾围起来的那座最小院落里，白雾就是它的院墙。
                <br />
                可是，一旦让现代集合论公理大全回到地面，去给具体的木齿轮盒子逐只验明正身、发『绝无无底洞免检证』——只要这本公理大全自身不说谎，它一辈子能发出免检证的所有好盒子攒在一起，<strong>照样在半路就被雾前某块有字石碑死死封顶，连雾边都摸不到！</strong>」
              </p>
            </blockquote>
            <p>
              石翁伸出指尖，在乳白雾气前轻轻划了一道无形的线：「到了。这片让一切有限图纸集体失明的雾墙，便是
              <Term
                label={<>丘奇–克莱尼序数 · <W1CK /></>}
                note="全体可计算序数的上确界，即最小的不可计算（非递归）序数。以丘奇（Church）与克莱尼（Kleene）命名。它本身仍是可数的，却没有任何有限程序能把它排成自然数上的良序。"
              >
                无名之雾
              </Term>
              。」
            </p>
          </div>
        </div>

        {/* Interactive Instrument 4 */}
        <div className="mx-auto max-w-[66rem] px-4 sm:px-8">
          <MistMachineLab />
        </div>

        <div className="mx-auto max-w-[44rem] px-5 sm:px-8">
          <ScaleDrawer
            title="第六折尺注 · 可计算序数、哈里森伪良序与斯佩克特封顶"
            subtitle={<>为何 <W1CK /> 可数无需选择公理、克林暗码规则，以及「ZFC 能证它存在」与「|ZFC| &lt; <W1CK />」的严格区分</>}
            intuition={
              <>
                每台程序都是有限长文本，所以程序排得出来的真良序总数可数，它们的天花板 <W1CK /> 自然也可数；但因为「挑出所有真良序程序」超出了算法和任何可枚举公理系统的能力上限，一切机械路标都在 <W1CK /> 前止步。
              </>
            }
            mappings={[
              {
                story: "有字的里程石",
                mathName: "可计算序数（computable / recursive ordinal）",
                detail: (
                  <>
                    存在可计算子集 <M>S ⊆ ℕ</M> 与总能停机的图灵机判定的二元关系 <M>≺</M>，使 <M>(S, ≺)</M> 为良序且序型为 <M>α</M>（无穷序数可直接取 <M>S = ℕ</M>）。它向下封闭：若 <M>α</M> 可计算且 <M>β &lt; α</M>，只截取排在代表 <M>β</M> 那粒数前面的部分，仍是可计算良序。
                  </>
                ),
              },
              {
                story: "无名白雾线",
                mathName: <>丘奇–克莱尼序数 <W1CK /></>,
                detail: (
                  <>
                    全体可计算序数的上确界（最小非递归序数），亦是大于 <M>ω</M> 的最小<strong>可容许序数</strong>（哥德尔可构成宇宙截段 <M>L<sub>α</sub></M> 满足 KPω 的最小高度；<M>L<sub>ω<sub>1</sub><sup>CK</sup></sub></M> 内的自然数子集恰为全体超算术集 <Del11 />）。
                  </>
                ),
              },
              {
                story: "暗码总簿",
                mathName: <>克林的 <KleeneO />（Kleene, 1938）</>,
                detail: (
                  <>
                    三条归纳规则：① <M>0</M> 记 <M>0</M>；② 若 <M>i</M> 记 <M>α</M>，则 <M>2<sup>i</sup></M> 记 <M>α + 1</M>；③ 若第 <M>e</M> 号程序是全函数且吐出在树偏序 <M>&lt;<sub>O</sub></M> 下严格递增的合法记号列 <M>q<sub>0</sub> &lt;<sub>O</sub> q<sub>1</sub> &lt;<sub>O</sub> …</M>，则 <M>3·5<sup>e</sup></M> 记其汇聚处。判断自然数是否属于 <KleeneO /> 是 <strong><Pi11 />-完全</strong>问题（远难于 <Sig01 />-完全的停机问题）。
                  </>
                ),
              },
              {
                story: "无底回廊",
                mathName: <>哈里森线性序（Harrison, 1968）</>,
                detail: (
                  <>
                    存在<strong>可计算的</strong>全序，序型为 <M><W1CK /> · (1 + <OrdQ />)</M>（用 <OrdQ /> 记有理数稠密无端序型，避开与 <Eta sub="0" /> 撞字母；部分构造带可计算尾项 <M>+ γ</M>）。它存在无限递降链，但<strong>没有任何超算术（<Del11 />）方法能找出其中任何一条下坠链</strong>。
                  </>
                ),
              },
            ]}
            theorem={{
              name: "斯佩克特有界性定理（Spector, 1955）与 ZF 下的可数性",
              statement: (
                <>
                  （一）克林 <KleeneO /> 的任意 <Sig11 /> 子集（含任意递归可枚举子集），其序数高度必被某个<strong>严格小于 <W1CK /></strong> 的可计算序数封顶。
                  （二）无需选择公理，仅在 ZF 中即可证明 <M><W1CK /> &lt; <W1 /></M>。
                </>
              ),
              conditions: [
                {
                  condition: "公理系统「可靠且公理可机械列举」",
                  removed: (
                    <>
                      对任何 <Pi11 />-可靠、公理可由程序列举的理论 <M>T</M>（含 PA、ATR<sub>0</sub>、<Pi11 />-CA<sub>0</sub> 乃至 ZFC），集合 <M>&#123;e ∈ <KleeneO /> : T ⊢ WO(e)&#125;</M> 是递归可枚举集（属 <Sig11 />），故证明论序数 <M>|T| &lt; <W1CK /></M>。若去掉「可靠」，矛盾系统能证万物良序；若去掉「可机械列举」（如把全部 <Pi11 /> 真语句塞作公理），上确界即可到达 <W1CK />。
                    </>
                  ),
                },
                {
                  condition: <>对比：证明「一般 <W1 /> 正则」才需要可数选择公理</>,
                  removed: (
                    <>
                      在无选择公理的 <strong>Feferman–Lévy（1964）模型</strong>中，<W1 /> 退化为可数个可数序数的并（<M>cf(<W1 />) = ω</M>）。但哪怕在那个失去选择的模型里，<W1CK /> <strong>依然严格可数</strong>——因为自然数自带良序，对每个 <M>α &lt; <W1CK /></M> 直接取「排出它的最小程序编号」即得明确单射，丝毫不靠选择公理！
                    </>
                  ),
                },
              ],
            }}
            pitfall={{
              wrong: (
                <>
                  看到 <M>|ZFC| &lt; <W1CK /></M>，误写成「ZFC 证不到 <W1CK />（无法证明 <W1CK /> 存在）」。
                </>
              ),
              right: (
                <>
                  <strong>这是必须分清的两件事！</strong>真正证不出 <W1CK /> 作为集合存在的是较弱的 <strong>KPω</strong>（因为 <M>L<sub>ω<sub>1</sub><sup>CK</sup></sub></M> 本身就是 KPω 的最小模型，在里面 <W1CK /> 是全体序数真类）；而 <strong>ZF / ZFC 轻而易举就能定义并证明 <W1CK />（乃至 <W1 />）作为集合存在</strong>！所谓 <M>|ZFC| &lt; <W1CK /></M>，指的仅仅是「ZFC 能给具体程序暗码 <M>e ∈ <KleeneO /></M> 逐个打出良序证明的高度上确界」停在雾前。
                </>
              ),
            }}
            proof={{
              label: <>两句话证完：为什么 <W1CK /> 既不可计算，又在 ZF 里可数</>,
              content: (
                <div className="space-y-2">
                  <p className="m-0">
                    <strong>不可计算：</strong>假如有台程序排出了 <W1CK />，只须在程序末尾添两行「把新元素塞到全队最后」，立刻造出可计算的 <M><W1CK /> + 1</M>——与 <W1CK /> 是全体可计算序数的上界矛盾。
                  </p>
                  <p className="m-0">
                    <strong>可数（不用选择公理）：</strong>把全体图灵机编为自然数 <M>0, 1, 2, …</M>。每个 <M>α &lt; <W1CK /></M> 对应一批能排出它的程序编号，直接挑其中<strong>最小的那一个自然数 <M>e<sub>α</sub></M></strong>。两道不同序数不可能由同一台程序排出，故 <M>α ↦ e<sub>α</sub></M> 是从 <W1CK /> 到 <M>ℕ</M> 的明确单射。
                  </p>
                </div>
              ),
            }}
          />
        </div>
      </section>

      {/* ==================== EPILOGUE ==================== */}
      <div className="surface-paper book-margin-lines">
        <article id="epilogue" className="mx-auto max-w-[44rem] px-5 pt-20 pb-22 sm:px-8 sm:pt-26 sm:pb-28">
          <ChapterBanner
            seal="跋"
            kicker="卷末 · 尾声"
            title="悬崖是一道坡"
            subtitle="算得出有多远，和真实地图上有多高，从来就是两根分开的尺。"
            gist="在只认有限程序的木齿轮眼里，白雾线是一座怎么拼都够不着的「绝崖」；可站在程序之外看真实全图，它依然只是可数多步就能逼近的「缓坡」。哪怕算上雾后无边无际的不可计算荒原，全部加起来也还没跨出第一座天外悬钟的大门。"
          />

          <div className="story-prose">
            <p>
              晨露打湿了鞋尖。阿迟望着眼前静默的白雾，问出了最后一个问题：
            </p>
            <p>
              「师父，按您早先教我的分法——底下怎么拼都够不着的是『崖』，短短一串脚印就能逼到的是『坡』。那眼前这道白雾，到底算崖，还是算坡？」
            </p>
            <p>
              石翁俯身拾起石砖角上那片枯红小叶，轻轻一弹：
            </p>
            <p>
              「<strong>全看你借谁的眼睛看。</strong>」
            </p>
            <p>
              「倘若只借木齿轮机关盒的眼睛——只准走机器报得出来的步子——这道白雾就是一座铁打的绝崖。你在底下换墨、焊环、铺长槽、折群钟、借远山，每一串可算的脚印都被死死按在雾外。」
            </p>
            <p>
              「<strong>可只要你放下手里的木齿轮，退到雾外直接看整张真实地图——它根本不是崖，只是一道平缓得不能再平缓的斜坡。</strong>」
            </p>
            <p>
              因为它终究只是可数的极限。站在程序之外，你只需伸出手指，挑出普普通通的一串脚印：第一脚、第二脚、第三脚……<strong>仅仅天门（可数）那么多步</strong>，就能稳稳踩到白雾门口。唯一的代价是：<strong>天底下没有任何一台有限机器，能替你把这串脚印报全。</strong>
            </p>
            <p>
              「那雾气背后呢？还有路吗？」
            </p>
            <p>
              「宽阔得超乎想象。」石翁拍拍衣袍站起身，「往机关盒里外挂一枚『能回答停机问题的先知铜芯』，眼前这层雾立刻退后一大截，直到撞上连那枚先知也失明的
              <Term
                label={<>相对化丘奇–克莱尼 · <W1Oracle oracle="0′" /></>}
                note={<>给图灵机加上停机问题神谕 <M>0′</M> 后，全体 <M>0′</M>-可计算序数的上确界。Friedman–Jensen–Sacks 定理证明，每个大于 <M>ω</M> 的可数可容许序数都等于某个实数神谕 <M>x</M> 的 <W1Oracle />；但 Sacks 定理同时指出，按概率随机扔硬币得出的「几乎所有」实数 <M>x</M> 对排良序毫无帮助，仍有 <M><W1Oracle /> = <W1CK /></M>！</>}
              >
                新雾墙
              </Term>
              。再往雾海深处走，还有
              <Term
                label={<>高阶雾墙与汇聚处 · <W2CK />，<WwCK /></>}
                note={<>按连续编号习惯，<WwCK /> 指前 <M>ω</M> 道可容许雾墙 <M><W1CK />, <W2CK />, …</M> 的汇聚处。它自己反倒不再可容许（在 <M>L<sub>ω<sub>ω</sub><sup>CK</sup></sub></M> 内可用 <Sig1 /> 公式把这串高度数到顶，正如第 <M>ω</M> 座不可达基数不再正则）；若要本身可容许且是更小可容许序数的极限，还须再往上走到头一座「递归不可达序数」。</>}
              >
                第二道、第三道、乃至第天门道雾墙
              </Term>
              （有趣的是，第天门道雾墙自己反倒关不住门，散成了一道坡）；更深处还会把你熟知的大山缩影重演一遍：只对算术不可达的『雾中崖』、躲不开雾中崖的『雾中群峰』、彼此映照的稳定之境……」
            </p>
            <p>
              阿迟把磨亮的小刻刀平平搁回石台，就放在那只装着几粒湿黑溪石的旧竹筐旁。
            </p>
            <p>
              他最后一次抬头望天。天光大亮，在宣纸般素净的苍穹最顶端，昨夜借过影子的<strong>第一座天外悬钟</strong>，依旧静静悬在云海之上。
            </p>
            <p>
              从第一块实石、天门、初定碑、自吻碑、闭环碑、万槽碑，到初钟之影、群钟碑、借山折影，再到眼前的无名白雾，以及雾后重重叠叠的先知雾墙与无名荒原——
            </p>
            <p>
              <strong>这林林总总的一切加在一起，依然稳稳装在腰间那只可数竹筐里，连头顶那座悬钟的大门门槛，都还不曾迈过半步。</strong>
            </p>
          </div>

          <figure className="plate-frame my-12">
            <img
              src="./images/epilogue-basket.jpg"
              alt="素石台上静放一只盛着几粒湿黑溪石的旧竹筐与歇息的刻刀，一道平缓石阶坡蜿蜒远去，宣纸最上方天际浮现一道极淡的青灰巨弧"
              className="block h-auto w-full object-cover"
              loading="lazy"
            />
          </figure>

          {/* Classical woodblock colophon plaque */}
          <div className="relative mx-auto max-w-[36rem] border-t-2 border-b-2 border-x border-t-[#967843] border-b-[#967843] border-x-[#cabfa9] bg-[#faf6ed] px-6 py-7 text-center">
            <WorkbenchCorners />
            <p className="m-0 text-[1.1rem] font-bold leading-[2] tracking-[0.06em] text-[#1d1b17]">
              算得出有多远，和真实世界里有多高，本就是两把分开的尺。
            </p>
            <p className="mt-2 mb-0 text-[0.96rem] leading-[1.95] tracking-[0.04em] text-[#575043]">
              竹筐还是那只可数的竹筐；只是刻刀上的墨，到这里先干了。
            </p>
          </div>

          <CodexDivider mist />

          <p className="text-center text-[0.9rem] leading-[1.85] text-[#5a5347]">
            下方「考工总刻」按严格递增顺序列出了本卷全部十五座路标与「一字母一义」核对表；
            <br className="hidden sm:inline" />
            若想一口气通览各折定义、反例与证明草图，可点按顶栏<strong>「全尺」</strong>。
          </p>
        </article>
      </div>
    </>
  );
};
