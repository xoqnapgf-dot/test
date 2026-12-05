import type { ReactNode } from "react";
import { B, Prose, Reveal, SectionShell } from "../components/ui";
import { ChapterArcFig } from "../components/figures";

function PartDivider({ id, title, tone }: { id: string; title: string; tone: string }) {
  return (
    <div id={id} className="mt-14 flex scroll-mt-28 items-center gap-4 first:mt-8">
      <span className="h-3.5 w-3.5 shrink-0 rotate-45" style={{ background: tone }} aria-hidden="true" />
      <h3 className="font-serifcn text-[22px] font-bold tracking-wide text-ink sm:text-[26px]">{title}</h3>
      <span className="h-px flex-1 bg-line" />
    </div>
  );
}

function Chapter({ id, title, children, interlude = false }: { id: string; title: string; children: ReactNode; interlude?: boolean }) {
  return (
    <Reveal>
      <article id={id} className={`scroll-mt-28 border-l-2 py-1 pl-5 sm:pl-7 ${interlude ? "mt-7 border-dashed border-straw bg-straw/[0.06]" : "mt-7 border-camphor/30"}`}>
        <h4 className={`font-serifcn text-[17.5px] font-bold tracking-wide sm:text-[19px] ${interlude ? "text-[#7c5f27]" : "text-ink"}`}>{title}</h4>
        <div className="mt-2.5 max-w-[46em] space-y-3">{children}</div>
      </article>
    </Reveal>
  );
}

function Syn({ children }: { children: ReactNode }) {
  return <p className="prose-body">{children}</p>;
}

/* ================= 七、分章梗概 ================= */
export function SectionSeven() {
  return (
    <SectionShell id="s7" numeral="七" title="分章梗概（定稿版）">
      <Reveal>
        <div className="max-w-[46em]">
          <Prose>全卷共四部十七章，另有序章、两段幕间和尾声，正文约九万字。下面按定稿正文整理，和初版大纲不同的地方以定稿为准。</Prose>
        </div>
      </Reveal>
      <Reveal>
        <div className="mt-7">
          <ChapterArcFig />
        </div>
      </Reveal>
      <nav className="font-sanscn mt-4 flex flex-wrap gap-2" aria-label="分部快捷跳转">
        {[
          ["#ch-prologue", "序章"],
          ["#part-friday", "第一部 · 星期五"],
          ["#part-adults", "第二部 · 大人们"],
          ["#part-children", "第三部 · 孩子们"],
          ["#part-eighth", "第四部 · 第八瓶水"],
          ["#epilogue", "尾声"],
        ].map(([href, label]) => (
          <a key={href} href={href} className="rounded-full border border-line bg-card px-3.5 py-1.5 text-[12.5px] font-semibold text-ink2 transition hover:border-camphor hover:text-camphor">
            {label}
          </a>
        ))}
      </nav>

      <Chapter id="ch-prologue" title="序章　橡皮（二〇二六年五月十三日，星期三）">
        <Syn>实习法医洪亦贤收到一个快递，寄件人写着“陈小满”，盒里是一块新橡皮，鸭子的草帽是完整的。傅天勤中午也收到了一块。他开始写十年前的事。</Syn>
      </Chapter>

      <PartDivider id="part-friday" title="第一部　星期五" tone="#2e6f9e" />
      <Chapter id="ch1" title="第一章　八瓶水（五月十三日下午）">
        <Syn>一千米测试、“收费站”、周五的矿泉水、清早沉甸甸的书包、八瓶水、“别喝”、三个孩子倒地、齐昭跪地托住林小溪。</Syn>
        <Syn><B>埋线：</B>往后退的一步；像站在河边看水的人；书包；手帕；“黑色星期五”；“被人黑了”。</Syn>
        <Syn><B>钩子：</B>“我花了十三天，才知道答案。”</Syn>
      </Chapter>
      <Chapter id="ch2" title="第二章　转学生（二月回忆；五月十三日傍晚至深夜）">
        <Syn>傅天勤坐进陈小满的空桌，桌肚里全是鸭子。警方在班主任陪同下问话；金延辉登场，“去年那件事”。傅天勤对警察只说“那台机器从来没坏过”。李御送两人回家，傅天勤第一次“看见”洪亦贤：大一码的鞋、手搓的领子、蓝格子手帕、五毛钱、图书馆条形码、筷子套书签。“我喊了所有人，只有你听了。”马骁的死讯。</Syn>
      </Chapter>
      <Chapter id="ch3" title="第三章　三千六百块（五月十四日上午）">
        <Syn>七点多的敲门声，“金队说破了案给三千六”（旧稿原梗）。林小溪凌晨三点十分去世。洪亦贤想问三千六，被傅天勤踩了一脚，改口“三千米”。金延煦登场，“远程入侵、报复社会”；三个没开封的瓶子也有毒。傅天勤摆了四十一个锥桶，在林小溪的位置蹲了很久：“我离她只有十一米。”渡州吧出现指向傅天勤的帖子。</Syn>
      </Chapter>
      <Chapter id="ch4" title="第四章　校长室（五月十四日下午）">
        <Syn>校长要求警方“重点关注”转学生。傅天勤反问“去年十二月呢”，随后读出校长的一夜：洗浴中心手牌勒痕、硫磺皂味、新衬衫的折痕与针眼、口袋里的雪茄环、墙上那张剪彩照片。“我是谁不重要”（旧稿原句）。走廊里：“他很坏，但不是凶手。他怕有人问：为什么偏偏是这几个孩子。”</Syn>
      </Chapter>
      <Chapter id="inter1" title="幕间·一（五月十三日深夜，市一院七楼）" interlude>
        <Syn>“他”站在重症监护室外，看着跪在门前的林小溪的妈妈，口袋里攥着一样东西。护士问他是哪家的，他说走错了。</Syn>
      </Chapter>

      <PartDivider id="part-adults" title="第二部　大人们" tone="#22473a" />
      <Chapter id="ch5" title="第五章　七号货道（五月十五日至十六日）">
        <Syn>金延煦到傅天勤的出租屋问话，书架上的《临床毒理学》，“因为我想知道我妈死之前吃过什么”；中午没有不在场证明；兄弟俩在楼道里对峙，“去年他妈那个案子，你挨了处分”。刘一鸣去世。段记登场，段叔认出“金家老二”。金延辉给出三样东西：卡在微动开关里的橡皮三角（列为保留证据）；七号货道销售记录（二十三瓶，二十一瓶在星期五下午；一月以后每笔都是十元找零八元）；邱建国第一次询问时说的“昭昭帮我看着”。傅天勤的心理画像，“比你想的年轻”。三把钥匙。</Syn>
      </Chapter>
      <Chapter id="ch6" title="第六章　那张桌子（五月十七日，停课）">
        <Syn>二月拍下的课桌照片：草帽的弧线和编织纹，与橡皮三角一致。石灰巷，王秀兰的出租屋：墙上的草帽，窗台上十四瓶没开封的水，“阿姨，小满让我带的”。铁皮饼干盒里十一块鸭子橡皮，没有一块缺角。小满送出去的橡皮：老邱、昭昭，还有那个借他笔的孩子——洪亦贤。洪亦贤回家翻遍，找不到自己那块。</Syn>
      </Chapter>
      <Chapter id="ch7" title="第七章　十四岁（五月十八日，复课）">
        <Syn>外婆在冬季校服口袋里找到洪亦贤的橡皮，完好。三张桌上的白菊。“杀人犯”纸条，齐昭当众撕掉：“他喊了所有人。”洪亦贤向齐昭借橡皮，看见塑封袋里那块鸭子橡皮“比我的小一点”。吴启明被叫去问话，食堂里的玩笑：“难道是班长干的？”“钥匙在我书包里，要不要搜？”四月思想品德课的回忆：齐昭的提问，贺子航“那我现在就去杀个人”，马骁“杀鸭子啊”。班级生日榜：齐昭，六月一日；青石坳。孙浩拦住洪亦贤。</Syn>
      </Chapter>
      <Chapter id="ch8" title="第八章　视频（五月十八日晚）">
        <Syn>段记里，孙浩交出四十七秒的视频：草帽被扔上雨棚，小满爬出窗台，马骁拍窗框大喊，他滑了下去。校长和周蕾都看过，都让它消失了。金延辉一拳砸在桌上。孙浩：“班长第二天私下问我要过。”洪亦贤问凶手是好人还是坏人，傅天勤说：“林小溪没有欺负过任何人。”</Syn>
      </Chapter>
      <Chapter id="ch9" title="第九章　八瓶干净的水（五月十九日）">
        <Syn>警方在保洁间柜子里搜出八瓶与邱建国补货批次一致的水。王秀兰说是昭昭送来的，“邱叔让我拿的”；齐昭说法一致；邱建国否认。青石坳老屋搜出“三步倒”。邱建国当晚刑拘。齐昭在食堂问洪亦贤：“警察会冤枉好人吗？”又说：“那天你没喝，真好。”金延煦说“闭环了”，傅天勤说“太闭环了”：邱建国为什么要把证据送到他最想护着的人手里？</Syn>
      </Chapter>
      <Chapter id="inter2" title="幕间·二（五月十九日深夜）" interlude>
        <Syn>“他”在电视上看见邱建国被押上警车，从书包最里层拿出一样白色的小东西，美工刀悬在上面很久，推回了刀片。</Syn>
      </Chapter>

      <PartDivider id="part-children" title="第三部　孩子们" tone="#b98f4e" />
      <Chapter id="ch10" title="第十章　认罪（五月二十日至二十三日）">
        <Syn>售货机被拉走，跑道上留下两块浅色的长方形。邱建国认罪，并改口“那天没让孩子看机器”。五月二十一日小满生日，一行人去青石坳：老人说九十年代“三步倒”家家都有；小满坟前有一瓶澄源和一把野花；齐昭和奶奶来了，奶奶说清明那天他在柴房里“翻弹弓”；茶田边两个少年对话，“你生日快到了”“六月一号”。回程车上傅天勤说服金延辉用保留细节测试。星期一班级追思会，齐昭的发言让全班落泪，最后提到了陈小满。傅天勤：“都在说谎。”</Syn>
      </Chapter>
      <Chapter id="ch11" title="第十一章　火柴（五月二十三日至二十四日）">
        <Syn>李御递水又缩回手。金延辉讲述提审：卡开关的是“一截火柴棍”，针眼用“胶布”封（旧稿里的胶带成了错误细节），两个都错；邱建国问“那孩子，你们没为难他吧”。金延煦闯进办公室，兄弟俩当着孩子吵翻，“靠的是谁”，最后一句“别把你自己毁了”。二十四日提请批捕，检察院七天。</Syn>
      </Chapter>
      <Chapter id="ch12" title="第十二章　往后退的人（五月二十四日夜，洪亦贤的阁楼）">
        <Syn><B>照片并排：</B>橡皮与课桌鸭子一致。四块橡皮排除了三块，金延辉的短信“整块”。洪亦贤想起右上角是斜的，拒绝相信。傅天勤说出第一章的答案：全操场只有一个人往后退，只有他在看人。以及母亲之死、叠好的眼镜、“我怕我只是想看见一个凶手”。“现在，邱叔要替他去死了。”</Syn>
      </Chapter>
      <Chapter id="ch13" title="第十三章　时间表（五月二十五日夜，段记后厨）">
        <Syn>十三个时间点一分钟一分钟地写出五月十三日：清早的书包、四分钟、唯一的谎话、扳机只有他能扣、六月二日（周岁从生日第二天起算）、为什么是最早的那个星期五（怕自己改主意）、“他在审判，谁伸手谁该死，第一分钟就错了”。洪亦贤与傅天勤的争论：“他是为了小满！”“林小溪呢？她是为了谁？”段叔的绿豆汤：“天塌下来，明天再说。”</Syn>
      </Chapter>
      <Chapter id="ch14" title="第十四章　替罪的人（五月二十六日上午至下午）">
        <Syn>傅天勤约齐昭放学留下。保洁间墙上的月历，每个星期五一个勾，五月十三日是空的。王秀兰想起那天中午齐昭在门口回头说：“阿姨，今天下午的水，我可能送不过来了。”“别逼他，他才十三岁。”“阿姨，小满才十二岁。”金延辉转述邱建国：“那孩子才十三岁，让我去。”——“老邱，这事你没资格替他做决定。他也没有。”</Syn>
      </Chapter>

      <PartDivider id="part-eighth" title="第四部　第八瓶水" tone="#a83226" />
      <Chapter id="ch15" title="第十五章　黄昏（五月二十六日傍晚）">
        <Syn>全卷高潮。齐昭站在林小溪的桌边，从书包最里层拿出那块缺角的橡皮。“我练过的，对着镜子，不退。”“鸭子是我，草帽是你——我切的是草帽。”“我那天晚上去了医院。”“你是想让她别死，还是想让自己别变成杀了她的人？”“有区别吗？”“马骁扶过老奶奶，也拍了那扇窗户，两件事都是真的。”“我查了一个星期刑法。”“看见有什么用？”“没用。但总得有人看见。”“我以为，大人们总能弄清楚的。他们不是一直这么说吗？”得知邱建国的话，他第一次哭了。“你决定了谁该死，我不决定这个，我只负责看见。”他对洪亦贤说对不起，把橡皮留在陈小满的桌上，走向香樟树下的金延辉，没有回头。五点五十八分，十三天三小时三十五分钟。</Syn>
      </Chapter>
      <Chapter id="ch16" title="第十六章　一步之遥（五月二十六日夜至三十一日）">
        <Syn>齐国栋在走廊里反复念“是我那一巴掌”；齐昭交代全部经过，凌晨由父母带回。金延煦做出整体分离鉴定，在校门口说：“这个案子里，凶手是故事讲得最好的那个人。我的结论下得太早了。”邱建国获释，王秀兰在看守所对面递给他一瓶两块钱的水。奶奶家柴房里撕开的“三步倒”。贺建军在大厅咆哮，金延辉：“贺总，去年十二月，您儿子也是十二岁。”全国舆论。秦守义停职，周蕾在讲台前鞠躬。陈小满案重查，结论仍是不负刑事责任，王秀兰提起民事诉讼。林小溪的妈妈：“为什么不能判他？”金延辉答不出来。两百块与“谁跟你说的三千六”（旧稿原梗收尾），傅天勤第一次笑。“你还欠我一件事。”</Syn>
      </Chapter>
      <Chapter id="ch17" title="第十七章　六月一日（二〇一六年六月一日）">
        <Syn>张帆回来了，第一排那张桌子空着，生日榜上的两个名字没人去擦。段叔“打十折”，洪亦贤说破了也还想听。傅天勤讲出母亲之死的三个疑点：叠好的眼镜、夜里被浇过水的吊兰、血里一种她从不吃的安眠药。“我十二岁，没有人问我信不信。”“你以后想干什么？”“看见。”洪亦贤开始写：“最开始见到傅天勤，是七年级下学期开学那天。”“而这本书，就是记录那些故事的。”（旧稿原句）六月二十日，收容教养三年。</Syn>
      </Chapter>
      <Chapter id="epilogue" title="尾声　吉苑路十七号（二〇二六年六月一日）">
        <Syn>稿子写了十九天。傅天勤读完：“文笔还可以。多写细节和人物心理。”（旧稿原句）十年后的众人：邱建国与王秀兰成家，在青石坳村口开小卖部，矿泉水两块钱一瓶，不涨；刑法修正案（十一）让那条线挪动过一次。快递面单的尾号是〇六〇一，今天是齐昭二十四岁生日。金延辉来电：吉苑路十七号地下停车场，贺子航死在自己车旁，头部遭钝器重击；尸体旁立着一瓶没开封的澄源；地上用粉笔画着一个圆，圆里一个十字。“走吧。”</Syn>
        <p className="font-serifcn pt-3 text-center text-[20px] font-bold tracking-[0.4em] text-ink">第一卷完。</p>
      </Chapter>

      <Reveal>
        <figure className="mt-12 overflow-hidden rounded-2xl shadow-[0_24px_60px_-28px_rgba(28,36,52,0.55)]">
          <img src="./images/eraser-duck.jpg" alt="课桌上的白色橡皮：圆珠笔画的戴草帽鸭子，切下的三角放在一旁，草帽缺了一个角" className="block aspect-[16/8] w-full object-cover sm:aspect-[16/6.5]" />
        </figure>
      </Reveal>
    </SectionShell>
  );
}

/* ================= 八、系列伏笔 ================= */
export function SectionEight() {
  const hooks: { head?: ReactNode; body: ReactNode }[] = [
    { head: <B>沈佩之死：</B>, body: <>叠好的眼镜、夜里浇过水的吊兰、一种她从不吃的安眠药；门锁可以从外面用线带上；邻居八点多看见阳台上有人影。傅天勤的终身悬案。</> },
    { head: <B>齐昭：</B>, body: <>二〇一九年十七岁解除收容教养，一家搬离渡州。两块完整的新橡皮是他寄的吗？吉苑路十七号是他干的吗？第二卷可以顺着读者的怀疑走，也可以把它翻过来。</> },
    { body: <>奶奶在车门关上前塞给齐昭的东西（弹弓？）。</> },
    { head: <B>孙浩：</B>, body: <>四人里唯一毫发无伤的，转学后下落不明。</> },
    { head: <B>金家兄弟：</B>, body: <>金延煦是实习法医洪亦贤的顶头上司，“你就是那个写东西的”。</> },
    { body: <>“圆圈里一个十字”：旧稿第四卷的标记，第二卷的核心符号。</> },
    { head: <B>段记粉丝店：</B>, body: <>永远的据点。</> },
  ];
  return (
    <SectionShell id="s8" numeral="八" title="系列伏笔">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {hooks.map((h, i) => (
          <Reveal key={i} className="h-full" delay={(i % 3) * 70}>
            <div className="relative h-full overflow-hidden rounded-2xl border border-line bg-card p-6 shadow-[0_14px_40px_-26px_rgba(28,36,52,0.4)]">
              <span className="font-sanscn num-tab text-[12px] font-bold text-faint">伏笔 {i + 1} / {hooks.length}</span>
              <p className="dossier-text mt-3">
                {h.head}
                {h.body}
              </p>
              <span className="absolute right-0 bottom-0 h-10 w-10 translate-x-5 translate-y-5 rotate-45 bg-paper2" aria-hidden="true" />
            </div>
          </Reveal>
        ))}
        <Reveal className="h-full sm:col-span-2 lg:col-span-2" delay={140}>
          <figure className="h-full min-h-[240px] overflow-hidden rounded-2xl border border-night/20 bg-night shadow-[0_18px_48px_-24px_rgba(20,28,43,0.7)]">
            <img src="./images/garage-cross.jpg" alt="地下停车场水泥柱旁，地上用白色粉笔画着一个圆和圆里的十字，旁边立着一瓶未开封的透明矿泉水" className="block h-full max-h-[340px] w-full object-cover object-[50%_94%]" />
          </figure>
        </Reveal>
      </div>
    </SectionShell>
  );
}

/* ================= 九、文风守则 ================= */
export function SectionNine() {
  const rules: ReactNode[] = [
    <><B>克制：</B>写死亡不堆形容词，写动作、声音、物件和时间。</>,
    <><B>精确：</B>时间精确到分钟，数字精确到个位。</>,
    <><B>双重视角：</B>十三岁的所见，二十三岁的所知，成年叙述者不提前剧透。</>,
    <>幽默是活下去的方式，但不在悲剧的现场开玩笑。</>,
    <><B>人物口吻分明：</B>傅天勤短句；金延辉粗、爱反问；金延煦书面化；段叔带方言味；齐昭永远礼貌、完整、轻。</>,
    <><B>公平：</B>傅天勤用到的每一条线索，揭晓前都已在正文出现过。</>,
  ];
  return (
    <SectionShell id="s9" numeral="九" title="文风守则">
      <Reveal>
        <ol className="overflow-hidden rounded-2xl border border-line bg-card shadow-[0_16px_44px_-26px_rgba(28,36,52,0.42)]">
          {rules.map((r, i) => (
            <li key={i} className="flex gap-5 border-b border-line/70 px-6 py-6 last:border-0 sm:gap-8 sm:px-10 sm:py-7">
              <span className="font-serifcn num-tab text-[30px] leading-none font-bold text-camphor/35 sm:text-[38px]">{String(i + 1).padStart(2, "0")}</span>
              <p className="font-serifcn min-w-0 flex-1 pt-1 text-[17.5px] leading-[1.85] text-ink sm:text-[20px]">{r}</p>
            </li>
          ))}
        </ol>
      </Reveal>
      <Reveal>
        <div className="mt-10 text-center">
          <p className="font-serifcn text-[21px] leading-relaxed font-bold text-ink sm:text-[24px]">天使与恶魔之间，只有一步之遥。</p>
          <p className="font-sanscn mt-2 text-[12.5px] tracking-[0.2em] text-faint">——旧稿《罪恶世界》序言</p>
        </div>
      </Reveal>
    </SectionShell>
  );
}
