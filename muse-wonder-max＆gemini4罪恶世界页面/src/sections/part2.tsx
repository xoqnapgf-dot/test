import { useState, type ReactNode } from "react";
import { B, Bullets, PersonHead, Reveal, SectionShell, SubHead } from "../components/ui";
import { RelationFig } from "../components/figures";

function PersonCard({ name, tag, children, accent = false }: { name: string; tag?: string; children: ReactNode; accent?: boolean }) {
  return (
    <Reveal className="h-full">
      <article className={`h-full rounded-2xl border bg-card p-6 shadow-[0_14px_40px_-26px_rgba(28,36,52,0.42)] sm:p-7 ${accent ? "border-seal/35 ring-1 ring-seal/15" : "border-line"}`}>
        <PersonHead tag={tag}>{name}</PersonHead>
        <div className="mt-4">{children}</div>
      </article>
    </Reveal>
  );
}

/* ================= 三、人物 ================= */
export function SectionThree() {
  return (
    <SectionShell id="s3" numeral="三" title="人物">
      <nav className="font-sanscn mb-6 flex flex-wrap gap-2" aria-label="人物分组快捷跳转">
        {[
          ["#s3-rel", "人物关系图"],
          ["#s3-leads", "主角"],
          ["#s3-case", "案件人物"],
          ["#s3-adults", "大人们"],
        ].map(([href, label]) => (
          <a key={href} href={href} className="rounded-full border border-line bg-card px-3.5 py-1.5 text-[12.5px] font-semibold text-ink2 transition hover:border-camphor hover:text-camphor">
            {label}
          </a>
        ))}
      </nav>
      <div id="s3-rel" className="scroll-mt-28">
        <RelationFig />
      </div>

      <SubHead id="s3-leads">主角</SubHead>
      <div className="grid gap-5 lg:grid-cols-2">
        <PersonCard name="傅天勤">
          <Bullets
            items={[
              <><B>二〇一六年：</B>十三岁（二〇〇三年一月生），七年级（3）班转学生。高，瘦，脸色苍白，戴一副浅蓝色细框眼镜。</>,
              <><B>过去：</B>母亲沈佩二〇一五年十月从江北家中十一楼阳台坠亡，定性为自杀。十二岁的他不信：母亲高度近视，除了睡觉从不摘眼镜，可她坠楼时，眼镜整整齐齐地叠在书桌上。负责此案的金延辉被他缠了三个月，最后承认“有疑点”，案子却没有下文。父亲是远洋货轮的轮机长，一年有十个月在海上。二〇一六年二月，他转学到城南，一个人住在学校附近的出租屋，姨妈每周来看一次。</>,
              <><B>性格：</B>观察力近乎病态；说话直，不懂也不屑于讨好；讨厌被骗；对数字较真（手表说明书写荧光亮三秒，他掐表只有二点五七秒，打电话投诉——旧稿的小癖好原样保留）；偶尔孩子气地大笑。他读法医病理学和犯罪学的书，同学们说他“爱看血腥图片”。</>,
              <><B>方法：</B>他不猜，他“看见”。更让他自己害怕的是，他能把自己放进凶手的位置里去想。</>,
              <><B>内伤：</B>母亲的案子让他落下一种自我怀疑——我是不是只是“想看见”一个凶手？这份怀疑，是他在第一卷里迟迟不肯说出答案的原因之一。</>,
              <><B>二〇二六年：</B>二十三岁，渡州大学犯罪心理学研究生，金延辉的非正式顾问。</>,
            ]}
          />
        </PersonCard>

        <PersonCard name="洪亦贤（叙述者）">
          <Bullets
            items={[
              <><B>二〇一六年：</B>十三岁（二〇〇二年十月生），傅天勤的同班同学。父母在深圳打工，他跟外婆住在老城区的巷子里。爱看犯罪心理学的书，从市图书馆借，包上数学书皮。班上没什么朋友。嘴上爱钱，一听到钱眼睛就亮——不是贪，是穷惯了的精打细算。善良，忠诚，是读者的眼睛，也是这个故事的良心。</>,
              <>案发时他排在队伍最后一个，手里抓着一瓶有毒的水。是傅天勤攥住了他的手腕。</>,
              <><B>二〇二六年：</B>二十三岁，法医学专业五年级，在渡州市公安局物证鉴定中心实习。第一卷就是他在这一年写下的。</>,
            ]}
          />
        </PersonCard>

        <PersonCard name="金延辉">
          <Bullets
            items={[
              <>三十八岁，渡州市公安局刑侦支队副支队长。武警散打冠军出身，嗓门大，爱吹牛，爱开玩笑，破案靠腿和直觉。办过沈佩的案子，欠傅天勤一个交代——这是他肯听一个十三岁孩子说话的真正原因。</>,
              <><B>二〇二六年：</B>刑侦支队支队长。外界都说他破案如神，只有少数人知道功劳一大半是谁的（旧稿“对外说是他自己破的案”）。</>,
            ]}
          />
        </PersonCard>

        <PersonCard name="金延煦">
          <Bullets
            items={[
              <>金延辉的双胞胎哥哥，市局刑事科学技术研究所副所长。和弟弟长得一模一样，性格截然相反：冷，严谨，只信物证和数据。本案前期“远程入侵”说、后期“邱建国作案”说的主要推动者。</>,
              <>他不是反派，他代表“证据闭环”的逻辑——恰恰因为证据太闭环，他才错了。兄弟俩从小斗到大，旧稿里的吵架戏保留，但更有分量。</>,
              <><B>二〇二六年：</B>实习法医洪亦贤的顶头上司。</>,
            ]}
          />
        </PersonCard>

        <div className="grid gap-5">
          <PersonCard name="李御">
            <Bullets items={[<>二十六岁，金延辉的搭档，警校毕业两年，认真，有点憨，是金延辉和傅天勤之间的传话筒。</>]} />
          </PersonCard>

          <PersonCard name="段叔（段胖子）">
            <Bullets items={[<>“段记牛肉粉丝”的老板，店在洪亦贤家巷口。胖，嗓门大，管洪亦贤叫“小兔崽子”，从他二年级起就骗他“打十折”。粉丝店后厨那张小方桌，是两个少年和金延辉的“贝克街”。</>]} />
          </PersonCard>
        </div>

        <figure className="h-full min-h-[260px] overflow-hidden rounded-2xl border border-line bg-card shadow-[0_14px_40px_-26px_rgba(28,36,52,0.42)]">
          <img src="./images/duan-shop.jpg" alt="老城区巷口夜间暖黄灯下的牛肉粉丝店后厨小方桌，两碗牛肉粉丝与一碗绿豆汤" className="block h-full w-full object-cover" />
        </figure>
      </div>

      <SubHead id="s3-case">案件人物</SubHead>
      <div className="grid gap-5 lg:grid-cols-2">
        <PersonCard name="齐昭" tag="真凶" accent>
          <Bullets
            items={[
              <>十三岁，七年级（3）班班长、生物课代表，二〇〇二年六月一日生——儿童节。七岁以前在渡州西郊青石坳跟着奶奶长大，上学晚了一年，所以是全班年纪最大的孩子。</>,
              <>安静，礼貌，成绩第一，老师最喜欢的学生，考过红十字会的少年急救证。在傅天勤出现以前，他是班上唯一会主动和洪亦贤说话的人。</>,
              <>他是陈小满唯一的朋友。</>,
              <>父亲齐国栋在贺建军的建工集团开车。</>,
            ]}
          />
        </PersonCard>

        <PersonCard name="陈小满" tag="已故" accent>
          <Bullets
            items={[
              <>二〇〇三年五月二十一日生，那天是小满节气，名字由此而来。青石坳人。变声期的嗓子像鸭子，被贺子航他们叫作“鸭子”。他就索性画鸭子：课本空白处、橡皮上、课桌里，全是戴草帽的鸭子。草帽是他父亲的——父亲二〇一三年死在外地的工地上，那顶草帽是他从老家带来的唯一念想。</>,
              <>二〇一五年十二月十一日（星期五）放学后，贺子航把那顶草帽扔到实验楼四楼走廊窗外的雨棚上。陈小满翻出窗去够，掉了下去。孙浩用手机录下了全过程。</>,
              <><B>学校的结论：</B>学生违规攀爬，意外。派出所的结论：意外事件——在场的孩子都不满十四周岁，何况没有人推他。贺建军通过学校给了陈家一笔“人道主义补偿”，王秀兰签了字。</>,
              <>傅天勤转学后，被分到的正是陈小满空出来的那张课桌。桌肚里，全是鸭子。</>,
            ]}
          />
        </PersonCard>

        <PersonCard name="王秀兰">
          <Bullets
            items={[
              <>陈小满的母亲，四十一岁，青石坳人。二〇一四年起在蕴德中学当保洁员，儿子也因此进了这所学校。儿子死后她没有走——她走不起。学校说是“照顾”她，让她接着干，只是把她调去打扫实验楼。她每天要拖的那条走廊，就是儿子翻出去的那一条。那顶草帽挂在她出租屋的墙上。</>,
              <>陈小满生前有个习惯：每周五体育课，花两块钱在售货机上买一瓶最便宜的矿泉水，下课送到保洁间给妈妈——她舍不得给自己买。</>,
            ]}
          />
        </PersonCard>

        <PersonCard name="邱建国">
          <Bullets
            items={[
              <>五十二岁，“饮立方”补货员，每周五中午来学校补货。青石坳人，和王秀兰是老乡，丧妻多年，对她有一份说不出口的心意。常把临期饮料送给孩子们，陈小满和齐昭都喝过他的汽水。陈小满送过他一块鸭子橡皮，他挂在三轮车钥匙上。</>,
              <>陈小满死后，他在校门口当着一群老师的面冲校长吼过：“你们会遭报应的！”——这句话后来成了警方眼里的动机。</>,
            ]}
          />
        </PersonCard>

        <PersonCard name="贺子航、马骁、刘一鸣、孙浩">
          <Bullets
            items={[
              <>七年级（3）班的小团伙，贺子航是头，父亲是贺建军。他们霸占售货机那个角落，向买东西的同学收“过路费”。</>,
              <>陈小满死后，齐昭接着每周五替他买那瓶水。贺子航说：“替鸭子给他妈买水啊？行，老规矩，交过路费。”从此每个星期五，齐昭都用一张十元纸币买两块钱的水，找回的八块钱交给他们。旧稿“投十元、找八元”的细节，就这样长进了动机里。</>,
              <>孙浩是团伙里最胆小的一个。视频是他拍的，他一直做噩梦。</>,
            ]}
          />
        </PersonCard>

        <PersonCard name="林小溪、张帆">
          <Bullets
            items={[
              <><B>林小溪：</B>学习委员，文静，笑之前会先低头。贺子航喜欢她。她没有抢水，是贺子航把一瓶水塞到她手里的。她看了傅天勤一眼，犹豫了一下，还是喝了。</>,
              <><B>张帆：</B>体育委员，刚跑完一千米第一名，顺手从地上抓了一瓶。</>,
            ]}
          />
        </PersonCard>
      </div>

      <Reveal>
        <div id="s3-adults" className="mt-5 scroll-mt-28 rounded-2xl border border-line bg-card p-6 shadow-[0_14px_40px_-26px_rgba(28,36,52,0.4)] sm:p-7">
          <PersonHead>大人们</PersonHead>
          <div className="mt-4">
            <Bullets
              items={[
                <><B>秦守义：</B>校长，五十四岁。二十年前因体罚学生致伤受过处分，但不是刑事前科。收过贺建军的好处：塑胶操场的捐建，售货机的进场。陈小满的事是他压下去的。案发当晚他没在医院，而是在洗浴中心和贺建军“对口径”。他很坏，但不是凶手。</>,
                <><B>贺建军：</B>本地开发商，贺子航的父亲。</>,
                <><B>吴启明：</B>生物老师，四十九岁，早年在已经倒闭的农药厂当过技术员，办公室里摆满蛇和蜥蜴的浸制标本，人人躲着走。生物实验室丢了两支注射器和一管502胶水——实验室钥匙只有两把：他一把，课代表一把。（旧稿“生物老师丢了东西”的新版本。）</>,
                <><B>周蕾：</B>班主任，语文老师，善良但软弱。陈小满的事她知道一些，没敢说。</>,
                <><B>杨卫东：</B>体育老师。许医生：校医。</>,
              ]}
            />
          </div>
        </div>
      </Reveal>
    </SectionShell>
  );
}

/* ================= 四、真相 ================= */
const TIMELINE: { time: string; event: ReactNode; phase: string }[] = [
  { time: "06:50", phase: "清早", event: <>齐昭到校（班长值日），书包沉得往一边坠。洪亦贤在校门口要帮他提，他笑着说是“帮王阿姨带的东西”。书包里是八瓶有毒的水。</> },
  { time: "12:05", phase: "换瓶", event: <>邱建国的三轮车停在东侧小门。齐昭照例没去吃午饭，帮他搬箱子。</> },
  { time: "12:17", phase: "换瓶", event: <>邱建国在后台登记：七号货道补货八瓶（货道原已卖空）。</> },
  { time: "12:29—12:33", phase: "换瓶", event: <>邱建国回三轮车搬空箱。齐昭一个人守着敞开的机器：取出刚装上的八瓶，装进书包；换上自己的八瓶；把橡皮三角卡进开关。</> },
  { time: "12:40", phase: "换瓶", event: <>邱建国锁好机器离开。</> },
  { time: "12:44", phase: "换瓶", event: <>齐昭把八瓶干净的水送到保洁间，对王秀兰说：“邱叔让我拿给你的，说车上多出来的。”——全案唯一的一句谎话，也是整个假答案的拱心石。</> },
  { time: "14:00—14:20", phase: "操场", event: <>体育课：男生一千米，女生八百米。</> },
  { time: "14:20", phase: "操场", event: <>自由活动。贺子航一伙坐在售货机边的栏杆上。</> },
  { time: "14:23", phase: "操场", event: <>齐昭投入十元，按下七号。八枚硬币落下，贺子航照例伸手去拿。电机没有停，八瓶水全部掉出，堵满出货口。齐昭往后退了一步。</> },
  { time: "14:23—14:25", phase: "操场", event: <>争抢。傅天勤喊“别喝”，攥住洪亦贤的手腕。贺子航冲他举瓶，喝了一口。林小溪犹豫了一下，喝了。孙浩没喝。</> },
  { time: "14:25", phase: "操场", event: <>齐昭拿着一瓶没开封的水，说“机器坏了，我去后勤报修”，走向行政楼。后勤主任14:30给运营商打了报修电话。</> },
  { time: "14:36", phase: "发作", event: <>马骁在篮球场倒地抽搐。</> },
  { time: "14:38", phase: "发作", event: <>林小溪坐倒在跑道边呕吐，随即抽搐。体育老师杨卫东拨打120。</> },
  { time: "14:41", phase: "发作", event: <>刘一鸣倒地。齐昭跑回操场，跪在林小溪身边，让她侧躺，托住她的头。</> },
  { time: "14:50—15:05", phase: "发作", event: <>救护车先后到达；贺子航、张帆相继出现症状，一并送医。派出所民警拉起警戒线，刑侦支队随后接手。</> },
  { time: "18:52", phase: "死亡", event: <>马骁在市一院去世。</> },
  { time: "次日03:10", phase: "死亡", event: <>林小溪去世。</> },
  { time: "五月十六日11:20", phase: "死亡", event: <>刘一鸣去世。贺子航、张帆经洗胃、止痉、血液灌流等抢救，脱离危险。</> },
];

const BOTTLES: { n: string; who: string; result: string; kind: "death" | "severe" | "safe" }[] = [
  { n: "一", who: "齐昭（他付了钱的那瓶）", result: "未开封，交给警察", kind: "safe" },
  { n: "二", who: "贺子航", result: "当众喝了一口，重症，脱险", kind: "severe" },
  { n: "三", who: "贺子航塞给林小溪", result: "喝了大半，死亡", kind: "death" },
  { n: "四", who: "马骁", result: "喝了大半，死亡", kind: "death" },
  { n: "五", who: "刘一鸣", result: "喝了半瓶多，死亡", kind: "death" },
  { n: "六", who: "张帆", result: "喝了几口，重症，脱险", kind: "severe" },
  { n: "七", who: "孙浩", result: "未开封", kind: "safe" },
  { n: "八", who: "洪亦贤", result: "未开封（傅天勤阻止）", kind: "safe" },
];

const PHASES = ["全部", "清早", "换瓶", "操场", "发作", "死亡"] as const;

export function SectionFour() {
  const [phase, setPhase] = useState<(typeof PHASES)[number]>("全部");
  return (
    <SectionShell id="s4" numeral="四" title="真相（全卷谜底）" dark
      lead={<>以下为全卷谜底：动机、手法、逐分钟时间线与八瓶水的去向，均按原文完整呈现。只想先读梗概的读者，可先跳至第七部分，再回来对照。</>}>
      <div className="mb-10 flex flex-wrap items-center gap-3">
        <span className="font-sanscn rounded-full bg-seal px-3.5 py-1.5 text-[12px] font-bold tracking-[0.22em] text-white">全卷谜底 · SPOILER</span>
        <span className="font-sanscn text-[12.5px] text-white/55">本部分起揭晓真凶与全部手法</span>
      </div>

      <SubHead dark id="s4-motive">动机是怎么长出来的</SubHead>
      <div className="grid items-stretch gap-7 lg:grid-cols-[1.25fr_0.75fr]">
        <div className="max-w-[46em] space-y-5">
          <p className="prose-body !text-[#e6ebf4]">二〇一五年十二月十一日，陈小满坠亡。那天齐昭在市里参加生物竞赛，不在学校。第二天，他在一个班级群里看到了孙浩的视频，十几分钟后视频被删了，他私下找孙浩要了一份。</p>
          <p className="prose-body !text-[#e6ebf4]">他试过所有“正确”的路：告诉班主任，班主任叫他别乱说；写信投进校长信箱，没有回音；打12345热线，被转回教育局，再转回学校；在本地贴吧发帖，帖子第二天就没了。父亲知道以后打了他一耳光：“你想让我丢工作？”</p>
          <p className="prose-body !text-[#e6ebf4]">二〇一六年一月八日，元旦后的第一个星期五，他开始替陈小满给王秀兰买水。贺子航开始向他收“过路费”。</p>
          <p className="prose-body !text-[#e6ebf4]">四月的一节思想品德课，讲“法不可违”。他举手问：“如果一个十三岁的人杀了人，会怎么样？”老师说：不满十四周岁，不负刑事责任，必要时由政府收容教养。全班哄笑，贺子航说：“那我现在就去杀个人。”齐昭没笑。</p>
          <p className="prose-body !text-[#e6ebf4]">那一刻他想明白了两件事：法律为什么没有惩罚贺子航；以及，法律也不会惩罚他——只要在六月二日之前。</p>
        </div>
        <figure className="min-h-[260px] overflow-hidden rounded-2xl border border-white/12 shadow-[0_24px_60px_-28px_rgba(0,0,0,0.75)]">
          <img src="./images/corridor-rain.jpg" alt="实验楼四楼空旷潮湿的水磨石走廊，墙边靠着拖把和水桶，敞开的铁窗外是雨棚和香樟树" className="block h-full w-full object-cover" />
        </figure>
      </div>
      <Reveal>
        <div className="mt-8 grid gap-3 sm:grid-cols-4">
          {[
            ["2015.12.11", "陈小满坠亡"],
            ["次日", "在班级群看到视频 · 私下要了一份"],
            ["2016.01.08", "开始替小满买水 · 被收「过路费」"],
            ["2016.04 · 思想品德课", "确认「豁免」 · 只要在六月二日之前"],
          ].map(([d, t]) => (
            <div key={d} className="rounded-xl border border-white/12 bg-white/[0.045] px-4 py-4">
              <div className="font-sanscn num-tab text-[12px] font-bold text-glasses">{d}</div>
              <div className="font-serifcn mt-1.5 text-[14px] leading-relaxed text-[#e6ebf4]">{t}</div>
            </div>
          ))}
        </div>
      </Reveal>

      <SubHead dark id="s4-method">手法</SubHead>
      <Reveal>
        <div className="rounded-2xl border border-white/12 bg-white/[0.045] p-6 sm:p-8">
          <ol className="space-y-4">
            {[
              <><strong className="font-bold text-white">毒物：</strong>清明假期（二〇一六年四月二日至四日）回青石坳，在奶奶家柴房里找到上世纪九十年代留下的“三步倒”老鼠药，拿走一包。</>,
              <><strong className="font-bold text-white">瓶子：</strong>在江北一家超市买了八瓶和售货机同款的“澄源”矿泉水。生产批次与邱建国的货不同——警方会查，但查不下去。</>,
              <><strong className="font-bold text-white">工具：</strong>作为生物课代表，他有实验室钥匙，拿走两支注射器和一管502胶水。</>,
              <><strong className="font-bold text-white">准备：</strong>五月十二日夜，在家中从瓶底花瓣状凹槽最薄处扎针注入，再用502封住针孔。</>,
              <><strong className="font-bold text-white">机器：</strong>他帮邱建国搬了半年货，知道货道怎么装、微动开关在哪里，知道邱建国每周五十二点半前后会回校门口的三轮车搬一趟空箱，来回四分钟上下，机器门就那样敞着——邱建国信得过这个孩子。</>,
              <><strong className="font-bold text-white">橡皮：</strong>他从陈小满送他的那块鸭子橡皮上，切下一个小三角，卡进七号货道的凸轮和微动开关之间。</>,
              <><strong className="font-bold text-white">指纹：</strong>在家准备毒水时，和中午换瓶子的那四分钟里，他都戴着班级值日用的橡胶手套。邱建国搬货一向戴劳保手套，所以毒水瓶上没有他的指纹，也不能替他洗脱嫌疑；瓶身上只有抢水的孩子们留下的一片混乱指纹。</>,
              <><strong className="font-bold text-white">为什么选矿泉水：</strong>全校几乎没人在售货机上买矿泉水——谁都有水杯，花钱买白水像是认输。后台记录显示，七号货道几个月来只有每周五下午两点二十分前后卖出一瓶：陈小满死前是他，死后是齐昭。也就是说，这条货道在下一次“仪式”之前，不会有任何人碰。扣动扳机的，只会是他自己。</>,
              <><strong className="font-bold text-white">为什么选那个时刻：</strong>每周五自由活动，贺子航一伙都守在售货机边，等他交“过路费”。他们一定在场，一定站在出货口最近的地方。八瓶水掉出来，他们一定会抢——这是他们的天性，也是他“审判”的依据：谁伸手，谁就该死。</>,
            ].map((t, i) => (
              <li key={i} className="dossier-text flex gap-3.5 text-[#dbe2ef]">
                <span className="font-sanscn num-tab mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-glasses/50 text-[12px] font-bold text-glasses">{i + 1}</span>
                <span>{t}</span>
              </li>
            ))}
          </ol>
        </div>
      </Reveal>

      <SubHead dark id="s4-timeline">二〇一六年五月十三日（星期五）时间线</SubHead>
      <Reveal>
        <div className="mb-5 flex flex-wrap gap-2" role="group" aria-label="按阶段高亮时间线">
          {PHASES.map((p) => (
            <button key={p} onClick={() => setPhase(p)} className={`font-sanscn rounded-full border px-3.5 py-1.5 text-[12.5px] font-semibold transition ${phase === p ? "border-glasses bg-glasses text-night" : "border-white/25 text-white/70 hover:border-glasses hover:text-white"}`}>
              {p === "全部" ? "全部时点" : p}
            </button>
          ))}
          <span className="font-sanscn ml-1 self-center text-[12px] text-white/45">点击阶段仅作高亮，全部时点始终完整列出</span>
        </div>
      </Reveal>
      <Reveal>
        <ol className="relative ml-2 border-l border-white/15 pl-0">
          {TIMELINE.map((row, i) => {
            const dim = phase !== "全部" && row.phase !== phase;
            const hot = phase !== "全部" && row.phase === phase;
            return (
              <li key={i} className={`relative flex gap-4 py-3 pl-8 transition-opacity duration-300 sm:gap-6 ${dim ? "opacity-35" : "opacity-100"}`}>
                <span className={`absolute top-[22px] left-[-5px] h-[9px] w-[9px] rounded-full border-2 border-night ${row.phase === "死亡" ? "bg-seal" : hot ? "bg-glasses" : "bg-white/50"}`} />
                <span className="font-sanscn num-tab w-[118px] shrink-0 pt-0.5 text-[13.5px] font-bold text-glasses sm:w-[132px]">{row.time}</span>
                <span className="font-sanscn mt-0.5 hidden shrink-0 rounded border border-white/20 px-1.5 py-0.5 text-[10.5px] text-white/60 sm:inline">{row.phase}</span>
                <span className="table-text min-w-0 flex-1 !text-[#dde4f0]">{row.event}</span>
              </li>
            );
          })}
        </ol>
        <p className="font-sanscn mt-4 border-t border-white/10 pt-4 text-[13px] leading-relaxed text-white/55">（毒鼠强潜伏期通常为十至六十分钟，这里的发作时间是喝下后十一到十六分钟，符合资料。）</p>
      </Reveal>

      <SubHead dark id="s4-bottles">八瓶水的去向</SubHead>
      <Reveal>
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {BOTTLES.map((b) => (
            <div key={b.n} className={`rounded-2xl border p-4 sm:p-5 ${b.kind === "death" ? "border-seal/60 bg-seal/[0.14]" : b.kind === "severe" ? "border-straw/50 bg-straw/[0.10]" : "border-white/15 bg-white/[0.045]"}`}>
              <div className="flex items-start justify-between gap-2">
                <span className="font-serifcn text-[30px] leading-none font-bold text-white">{b.n}</span>
                <svg viewBox="0 0 16 40" className="h-9 w-[18px] shrink-0" fill="none" aria-hidden="true">
                  <path d="M6 2h4M7 2v5c0 1-.8 1.8-1.6 2.6C4 11.1 3.4 12.6 3.4 15v20a3 3 0 0 0 3 3h3.2a3 3 0 0 0 3-3V15c0-2.4-.6-3.9-2-5.4C9.8 8.8 9 8 9 7V2" stroke={b.kind === "death" ? "#e08a7d" : b.kind === "severe" ? "#d9b77c" : "#7fb3d5"} strokeWidth="1.5" strokeLinecap="round" />
                  {b.kind !== "safe" && <path d="M3.4 24h9.2" stroke={b.kind === "death" ? "#e08a7d" : "#d9b77c"} strokeWidth="1.3" />}
                </svg>
              </div>
              <div className="font-serifcn mt-3 text-[14.5px] leading-snug font-bold text-white">{b.who}</div>
              <div className={`font-sanscn mt-1.5 text-[12.5px] font-semibold ${b.kind === "death" ? "text-[#e8a99f]" : b.kind === "severe" ? "text-[#e3cd9e]" : "text-white/60"}`}>{b.result}</div>
            </div>
          ))}
        </div>
        <div className="font-sanscn mt-4 flex flex-wrap gap-x-5 gap-y-1.5 text-[12px] text-white/55">
          <span><i className="mr-1.5 inline-block h-2.5 w-2.5 rounded-sm bg-seal align-middle" />死亡 3</span>
          <span><i className="mr-1.5 inline-block h-2.5 w-2.5 rounded-sm bg-straw align-middle" />重症脱险 2</span>
          <span><i className="mr-1.5 inline-block h-2.5 w-2.5 rounded-sm bg-glasses align-middle" />未开封 3</span>
          <span className="text-white/40">序号、拿到的人、结果与原表逐格一致</span>
        </div>
      </Reveal>
      <Reveal>
        <div className="mt-6 max-w-[46em] rounded-2xl border border-seal/40 bg-seal/[0.10] px-6 py-6 sm:px-8">
          <p className="prose-body !text-[#f0e9e4]">
            <strong className="font-bold text-white">凶手的四个目标：</strong>死了两个，伤了一个——那个伤而未死的，偏偏是带头的贺子航；还有一个毫发无伤。一个无辜的女孩死了，一个无辜的男孩差点死了。他的“审判”在第一分钟就失败了。这是第一卷全部悲剧的核心。
          </p>
        </div>
      </Reveal>

      <div className="mt-10 grid gap-5 lg:grid-cols-2">
        <Reveal className="h-full">
          <div className="h-full">
            <SubHead dark id="s4-why513">为什么是五月十三日</SubHead>
            <p className="prose-body !text-[#e6ebf4]">不是巧合，也不是迷信。他只需要“六月二日之前的某个星期五”。五月十三日，是他一切准备停当之后的第一个星期五。傅天勤的解释是：“他选了最早的那一个。因为他怕再等下去，自己会改主意。”那天恰好是“黑色星期五”——第一章里有同学随口提到，纯属讽刺，与动机无关。</p>
          </div>
        </Reveal>
        <Reveal className="h-full" delay={90}>
          <div className="h-full rounded-2xl border border-glasses/35 bg-glasses/[0.08] px-6 py-2 sm:px-8">
            <SubHead dark id="s4-eraser">他为什么没有扔掉那块橡皮</SubHead>
            <p className="prose-body !text-[#e6ebf4]">那是陈小满留给他的最后一样东西。他可以毒死四个人，却扔不掉一块橡皮。一个人身上让他成为凶手的东西，和让他被抓住的东西，是同一样东西。</p>
            <div className="pb-6" />
          </div>
        </Reveal>
      </div>
    </SectionShell>
  );
}
