import { useMemo, useState } from "react";
import { B, Bullets, ChapterLink, Prose, Reveal, SectionShell, SubHead } from "../components/ui";
import { LayersFig } from "../components/figures";

/* ================= 五、三层解答 ================= */
export function SectionFive() {
  return (
    <SectionShell id="s5" numeral="五" title="三层解答">
      <Reveal>
        <LayersFig />
      </Reveal>

      <SubHead id="s5-l1">第一层：报复社会，远程入侵（金延煦）</SubHead>
      <Reveal>
        <div className="rounded-2xl border border-line bg-card p-6 shadow-[0_14px_40px_-26px_rgba(28,36,52,0.4)] sm:p-7">
          <Bullets
            items={[
              <><B>依据：</B>后台只有一笔交易和一条“电机超时”；八瓶都有毒，看上去是随机投毒；网上还流传着“售货机被黑客控制”的说法。</>,
              <><B>推翻：</B>五月十五日刑科所拆机，在七号货道的微动开关处发现一个白色小三角。不是入侵，是有人打开过机器。</>,
            ]}
          />
        </div>
      </Reveal>

      <SubHead id="s5-l2">第二层：为陈小满复仇的大人（警方主流）</SubHead>
      <Reveal>
        <div className="rounded-2xl border border-line bg-card p-6 shadow-[0_14px_40px_-26px_rgba(28,36,52,0.4)] sm:p-7">
          <Bullets
            items={[
              <><B>先后被怀疑的：</B>校长秦守义（傅天勤看穿他在隐瞒什么，由此牵出陈小满）；吴启明（农药厂背景，实验室丢了注射器和胶水）。</>,
              <><B>最后锁定邱建国：</B>有钥匙，懂机器；有动机（老乡的孩子，当众诅咒过校长）；有时间（中午补货）；在他青石坳老屋的柴房里搜出九十年代的“三步倒”——那个年代的老屋，家家都有；保洁间里搜出八瓶与他补货批次一致的干净矿泉水；王秀兰说水是齐昭送来的，齐昭说“邱叔让我拿的”，邱建国说没有——大人和孩子各执一词，没有人怀疑那个孩子。五月十九日邱建国被刑事拘留，二十日认罪。</>,
              <><B>他为什么认罪：</B>他知道自己没让齐昭送水；他知道十二点半那四分钟里，机器边上只有那个孩子。他想明白了一切，决定把这件事扛下来——为了陈小满，也为了那个替陈小满买了半年水的孩子。所以认罪时他改了口：五月十六日他作为钥匙持有人第一次接受询问时，曾随口说过“回车上搬空箱，机器开着，昭昭帮我看着”；认罪以后，他坚持说“那天我没让孩子看机器”。</>,
              <><B>推翻：</B>金延辉用从未对外公布的“保留细节”测试他。卡开关的是什么？他说“一截火柴棍”。瓶底的针孔怎么封的？他说“拿胶布贴的”（旧稿里的“胶带”，成了假供词里的错误细节）。两个都错。</>,
            ]}
          />
        </div>
      </Reveal>

      <SubHead id="s5-l3">第三层：齐昭</SubHead>
      <Reveal>
        <div className="max-w-[46em]">
          <Prose>傅天勤的推理链，按他在第十三章里讲出来的顺序：</Prose>
        </div>
      </Reveal>
      <Reveal>
        <ol className="relative mt-7 space-y-0">
          {[
            <>一、那天早上六点五十，齐昭的书包就已经很沉了。那时邱建国还没来，“邱叔让我带给王阿姨的水”还不存在。他早上背进学校的是什么？</>,
            <>二、七号货道的销售记录：每周五下午两点二十分前后一瓶，十二月十一日之后断了三周，一月八日重新开始。这条货道只有一个顾客。凶手知道，扳机只会由自己来扣。</>,
            <>三、十二点半那四分钟，机器边上只有他——这是邱建国认罪之前亲口说的。认罪以后，他反倒改口，把孩子从现场摘了出去。一个认罪的人，为什么要特意替别人撇清？</>,
            <>四、生物实验室的钥匙只有两把：吴老师一把，课代表一把。</>,
            <>五、邱建国的供词里有一句他自己不可能知道真假的话：“是我让孩子送的水。”他在替一句谎话作保。一个大人，愿意替谁的谎话去死？</>,
            <>六、橡皮三角上有半顶圆珠笔画的草帽，是陈小满画的。陈小满送过橡皮的人不多。</>,
            <>七、八瓶水掉出来的时候，全操场只有一个人往后退，也只有他在看人，不看水。</>,
            <>八、他的生日是六月一日。他在思想品德课上问过那个问题。</>,
          ].map((t, i) => (
            <li key={i} className="relative flex gap-4 pb-6 last:pb-0 sm:gap-5">
              {i < 7 && <span className="absolute top-10 left-[17px] h-[calc(100%-40px)] w-px bg-camphor/25" aria-hidden="true" />}
              <span className="font-sanscn num-tab z-10 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-camphor text-[14px] font-bold text-white">{i + 1}</span>
              <p className="dossier-text min-w-0 flex-1 pt-1">{t}</p>
            </li>
          ))}
        </ol>
      </Reveal>
      <Reveal>
        <div className="mt-8 max-w-[52em] rounded-2xl border-2 border-seal/45 bg-[#fdf6ee] px-6 py-6 sm:px-8">
          <div className="font-sanscn text-[12px] font-bold tracking-[0.26em] text-seal">决定性证据</div>
          <p className="dossier-text mt-3">
            <B>决定性证据：</B>傅天勤没有权力搜查一个十三岁“英雄”的文具盒，警方也没有理由。所以他去问了。齐昭自己把那块橡皮放在了桌上——鸭子还在，草帽缺了一个角。刑科所的整体分离痕迹鉴定确认两块断面吻合、圆珠笔墨迹一致。随后，警方在青石坳奶奶家的柴房里找到了那包撕开过的“三步倒”，奶奶说，清明那天“昭昭在柴房里待了很久”。
          </p>
        </div>
      </Reveal>
    </SectionShell>
  );
}

/* ================= 六、线索与误导总表 ================= */
type Clue = { clue: string; first: string; surface: string; truth: string; anchor: string };
const CLUES: Clue[] = [
  { clue: "齐昭往后退了一步，站在树荫下看着人群", first: "第一章", surface: "班长一向谦让", truth: "全操场只有他知道会发生什么", anchor: "#ch1" },
  { clue: "齐昭早上书包很沉，“帮王阿姨带的东西”", first: "第一章", surface: "热心肠", truth: "八瓶毒水；那时邱建国还没来", anchor: "#ch1" },
  { clue: "傅天勤喊“别喝”", first: "第一章", surface: "转校生诡异、可疑", truth: "他看见了第一条", anchor: "#ch1" },
  { clue: "齐昭跪地托住林小溪的头", first: "第一章", surface: "英雄", truth: "凶手抱着他没想杀的人", anchor: "#ch1" },
  { clue: "课桌里的鸭子", first: "第二章", surface: "死者的遗物", truth: "橡皮纹样的比对来源", anchor: "#ch2" },
  { clue: "后台：一笔交易，一条“电机超时”", first: "第三章", surface: "黑客入侵", truth: "有人物理卡住了开关", anchor: "#ch3" },
  { clue: "瓶底针孔用502封住；批次与邱建国的货不同", first: "第三章", surface: "有人在外面备好毒水再换进去", truth: "为真，并指向“换过瓶子”", anchor: "#ch3" },
  { clue: "校长手腕上的洗浴中心手牌印", first: "第四章", surface: "校长可疑", truth: "他在隐瞒陈小满的事，指向动机", anchor: "#ch4" },
  { clue: "幕间“他”在重症监护室外，口袋里攥着一样东西", first: "幕间一", surface: "某个成年凶手", truth: "齐昭，和那块橡皮", anchor: "#inter1" },
  { clue: "橡皮三角，半截蓝色弧线与交叉纹", first: "第五章", surface: "不明杂物", truth: "陈小满画的草帽", anchor: "#ch5" },
  { clue: "七号货道销售记录", first: "第五章", surface: "有人每周替小满买水", truth: "扳机只会由这个人扣动", anchor: "#ch5" },
  { clue: "陈小满送过橡皮给王秀兰、邱建国、洪亦贤、齐昭", first: "第六章", surface: "嫌疑面扩大，连叙述者都可疑", truth: "只有断面比对才能锁定", anchor: "#ch6" },
  { clue: "“实验室钥匙就两把，吴老师一把，班长一把”", first: "第七章（同学的玩笑）", surface: "吴老师可疑", truth: "课代表就是齐昭", anchor: "#ch7" },
  { clue: "思想品德课上的提问", first: "第七章", surface: "为贺子航逍遥法外而愤怒", truth: "在确认自己的“豁免”", anchor: "#ch7" },
  { clue: "班级生日榜：齐昭，六月一日", first: "第七章", surface: "无", truth: "十四岁那条线", anchor: "#ch7" },
  { clue: "“班长第二天问我要过视频”", first: "第八章", surface: "好朋友想知道真相", truth: "动机的起点", anchor: "#ch8" },
  { clue: "邱建国第一次询问时说“机器开着，昭昭帮我看着”", first: "第五章", surface: "无关紧要的补货细节", truth: "那四分钟里，机器边只有齐昭", anchor: "#ch5" },
  { clue: "保洁间的八瓶干净水，“邱叔让我拿的”", first: "第九章", surface: "邱建国作案的铁证", truth: "全案唯一的谎话", anchor: "#ch9" },
  { clue: "邱建国认罪后改口“没让孩子看机器”", first: "第十章", surface: "口供前后矛盾，照常见", truth: "他在把孩子从现场摘出去", anchor: "#ch10" },
  { clue: "幕间“他”拿起美工刀，又放下", first: "幕间二", surface: "凶手犹豫销毁证物", truth: "他舍不得那块橡皮", anchor: "#inter2" },
  { clue: "齐昭问“警察会冤枉好人吗”，又说“那天你没喝，真好”", first: "第九章", surface: "班长替邱叔担心、替同学庆幸", truth: "他没算到邱建国会被抓", anchor: "#ch9" },
  { clue: "奶奶说清明那天他在柴房里“翻弹弓”", first: "第十章", surface: "怀念亡友的孩子", truth: "取走“三步倒”的时间和地点", anchor: "#ch10" },
  { clue: "王秀兰：“今天下午的水，我可能送不过来了”", first: "第十四章", surface: "班长下午有事", truth: "他知道下午那瓶水有毒", anchor: "#ch14" },
  { clue: "邱建国认罪却说错两个保留细节", first: "第十一章", surface: "紧张记错了", truth: "他在替人顶罪", anchor: "#ch11" },
  { clue: "序章快递：寄件人“陈小满”，草帽完整", first: "序章", surface: "悬念", truth: "尾声揭示手机尾号〇六〇一", anchor: "#ch-prologue" },
];

export function SectionSix() {
  const [q, setQ] = useState("");
  const [mode, setMode] = useState<"both" | "truth">("both");
  const rows = useMemo(() => {
    const t = q.trim();
    if (!t) return CLUES;
    return CLUES.filter((c) => c.clue.includes(t) || c.first.includes(t) || c.surface.includes(t) || c.truth.includes(t));
  }, [q]);

  return (
    <SectionShell id="s6" numeral="六" title="线索与误导总表">
      <Reveal>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <p className="prose-body max-w-[40em]">（写作时对照此表检查：傅天勤用到的每一条线索，揭晓前都必须已经在正文里出现过。）</p>
          <span className="font-sanscn num-tab shrink-0 rounded-full bg-camphor px-3.5 py-1.5 text-[12.5px] font-bold text-white">共 {CLUES.length} 条 · 当前 {rows.length} 条</span>
        </div>
      </Reveal>

      <Reveal>
        <div className="mt-6 flex flex-col gap-3 rounded-2xl border border-line bg-card p-4 shadow-[0_14px_40px_-26px_rgba(28,36,52,0.4)] sm:flex-row sm:items-center sm:p-5">
          <label className="min-w-0 flex-1">
            <span className="font-sanscn mb-1.5 block text-[11.5px] font-bold tracking-[0.18em] text-ink2">检索线索（不删减原表，仅过滤显示）</span>
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="输入关键词：橡皮 / 钥匙 / 视频 / 生日……"
              className="font-sanscn w-full rounded-xl border border-line bg-paper px-4 py-2.5 text-[14px] text-ink outline-none placeholder:text-faint focus:border-camphor focus:ring-2 focus:ring-camphor/25"
              type="search"
            />
          </label>
          <div className="flex shrink-0 gap-2" role="group" aria-label="对照方式">
            <button onClick={() => setMode("both")} className={`font-sanscn rounded-full border px-4 py-2.5 text-[13px] font-semibold transition ${mode === "both" ? "border-camphor bg-camphor text-white" : "border-line text-ink2 hover:border-camphor"}`}>表面 ↔ 真实对照</button>
            <button onClick={() => setMode("truth")} className={`font-sanscn rounded-full border px-4 py-2.5 text-[13px] font-semibold transition ${mode === "truth" ? "border-seal bg-seal text-white" : "border-line text-ink2 hover:border-seal"}`}>只看真实含义</button>
          </div>
        </div>
      </Reveal>

      {/* desktop ledger */}
      <Reveal>
        <div className="mt-5 hidden overflow-hidden rounded-2xl border border-line bg-card shadow-[0_14px_40px_-26px_rgba(28,36,52,0.4)] md:block">
          <div className={`grid border-b border-line bg-paper2/80 px-5 py-3 ${mode === "both" ? "grid-cols-[44px_1.5fr_0.85fr_1fr_1fr]" : "grid-cols-[44px_1.7fr_0.9fr_1.3fr]"}`}>
            {["#", "线索", "首次出现", ...(mode === "both" ? ["表面含义", "真实含义"] : ["真实含义"])].map((h) => (
              <span key={h} className="font-sanscn text-[12px] font-bold tracking-[0.16em] text-ink2">{h}</span>
            ))}
          </div>
          {rows.map((c) => {
            const idx = CLUES.indexOf(c);
            return (
              <div key={idx} className={`grid items-start gap-x-4 border-b border-line/70 px-5 py-4 last:border-0 hover:bg-mist/25 ${mode === "both" ? "grid-cols-[44px_1.5fr_0.85fr_1fr_1fr]" : "grid-cols-[44px_1.7fr_0.9fr_1.3fr]"}`}>
                <span className="font-sanscn num-tab pt-0.5 text-[13px] font-bold text-faint">{idx + 1}</span>
                <span className="font-serifcn text-[14.5px] leading-relaxed font-semibold text-ink">{c.clue}</span>
                <span><ChapterLink to={c.anchor}>{c.first}</ChapterLink></span>
                {mode === "both" && <span className="table-text text-ink2">{c.surface}</span>}
                <span className="table-text font-semibold text-seal">{c.truth}</span>
              </div>
            );
          })}
          {rows.length === 0 && <p className="font-sanscn px-5 py-8 text-center text-[14px] text-faint">没有匹配的线索。清空检索词可恢复全表。</p>}
        </div>
      </Reveal>

      {/* mobile cards — no horizontal scroll */}
      <div className="mt-5 space-y-3 md:hidden">
        {rows.map((c) => {
          const idx = CLUES.indexOf(c);
          return (
            <article key={idx} className="animate-fadeslide rounded-2xl border border-line bg-card p-4 shadow-[0_10px_30px_-22px_rgba(28,36,52,0.4)]">
              <div className="flex items-start justify-between gap-3">
                <span className="font-sanscn num-tab text-[12px] font-bold text-faint">线索 {idx + 1} / {CLUES.length}</span>
                <ChapterLink to={c.anchor}>{c.first}</ChapterLink>
              </div>
              <h4 className="font-serifcn mt-2.5 text-[15.5px] leading-relaxed font-bold text-ink">{c.clue}</h4>
              {mode === "both" && (
                <p className="table-text mt-2.5"><span className="font-sanscn mr-1.5 text-[11px] font-bold tracking-[0.14em] text-faint">表面含义</span>{c.surface}</p>
              )}
              <p className="table-text mt-1.5 font-semibold text-seal"><span className="font-sanscn mr-1.5 text-[11px] font-bold tracking-[0.14em]">真实含义</span>{c.truth}</p>
            </article>
          );
        })}
        {rows.length === 0 && <p className="font-sanscn rounded-2xl border border-line bg-card px-4 py-8 text-center text-[14px] text-faint">没有匹配的线索。清空检索词可恢复全表。</p>}
      </div>

      <Reveal>
        <p className="font-sanscn mt-5 text-[12.5px] leading-relaxed text-faint">「首次出现」可直接跳到第七部分对应章节；表面与真实两栏文字与原表逐格一致，检索与切换只改变显示方式。</p>
      </Reveal>
    </SectionShell>
  );
}
