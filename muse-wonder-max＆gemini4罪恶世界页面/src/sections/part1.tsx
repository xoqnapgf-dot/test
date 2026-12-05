import { B, Bullets, Prose, Reveal, SectionShell, SubHead } from "../components/ui";
import { AgeLineFig, DualTrackFig, ForkFig, MechanismFig } from "../components/figures";

/* ================= 零、写在前面 ================= */
export function SectionZero() {
  return (
    <SectionShell id="s0" numeral="零" title="写在前面：这次重制改了什么">
      <Reveal>
        <div className="max-w-[46em]">
          <Prose>
            旧稿里最好的东西，是一个画面：一台自动售货机，一个人只买了一瓶水，却掉出来八瓶。孩子们一拥而上，几分钟后，他们倒下了。这个画面我一个字都没动，整部第一卷都是从它身上长出来的。
          </Prose>
        </div>
      </Reveal>

      <div className="mt-10 grid gap-5 lg:grid-cols-2">
        <Reveal className="h-full">
          <div className="h-full rounded-2xl border border-camphor/25 bg-card p-6 shadow-[0_16px_44px_-26px_rgba(28,36,52,0.4)] sm:p-7">
            <SubHead>保留的</SubHead>
            <Bullets
              items={[
                <><B>人物：</B>傅天勤、洪亦贤、金延辉与金延煦这对双胞胎、李御、段胖子（段叔）。</>,
                <><B>时间与地点：</B>二〇一六年五月十三日（经核对日历，确为星期五，与旧稿“明天星期六”吻合）、蕴德中学、七年级下学期。</>,
                <><B>细节：</B>傅天勤的浅蓝色眼镜和忧郁的眼神、“总盯着别人”、看“血腥图片”；洪亦贤爱看犯罪心理学、一听到钱就两眼放光；买水的同学“只买了一瓶矿泉水”，投十元、找八元；瓶底的针孔；生物老师丢了东西；校长这个人物；金队许诺的“三千六”最后只有两百；段叔的粉丝店和“打十折”；傅天勤为手表荧光只亮二点五七秒而投诉的较真劲儿。</>,
                <><B>意象：</B>旧稿第二卷的“戴草帽的鸭子”，被我提前收编为第一卷的核心符号。</>,
                <>旧稿第四卷“吉苑路十七号地下停车场”的命案与“圆圈里一个十字”的标记，留作第一卷结尾引出第二卷的钩子。</>,
                <>旧稿序言里“天使与恶魔之间，只有一步之遥”，成为第一卷的主题句。</>,
                <>旧稿里洪亦贤把探案故事写出来、傅天勤说“多写细节和人物心理”——这本书本身，就是洪亦贤写下的记录。</>,
              ]}
            />
          </div>
        </Reveal>
        <Reveal className="h-full" delay={90}>
          <div className="h-full rounded-2xl border border-seal/25 bg-[#fdf8f2] p-6 shadow-[0_16px_44px_-26px_rgba(28,36,52,0.4)] sm:p-7">
            <SubHead>改掉的，以及为什么</SubHead>
            <Bullets
              items={[
                <>十三岁少年当警方顾问、五分钟审出凶手，不合理，也浪费了题材。新版中两个少年不是顾问，而是亲历者：案发时他们就在操场上，洪亦贤手里握着一瓶有毒的水。他们能破案，不是因为警察请了他们，而是因为真相藏在“孩子的世界”里——那里的等级、规矩、羞辱和沉默，大人看不见，他们看得见。</>,
                <>黑客远程改程序，改成物理手法：一小块橡皮卡住货道的微动开关。“黑客说”变成警方走错的第一个方向。</>,
                <>“箭毒蛙毒素”“几十秒致死”，改成写实的毒鼠强（民间俗称“三步倒”），潜伏期、症状、救治都按真实资料写。</>,
                <>校长是凶手、动机是“讨厌小孩”，改为校长是重要的误导人物：他确实很坏，但坏在别处。旧稿中“两次前科还当上校长”不符合教师资格制度，一并改掉。</>,
                <><B>叙事视角：</B>改为二〇二六年、二十三岁的洪亦贤回望十三岁的自己。成年人的笔写少年的眼睛，文笔的上限就打开了。</>,
              ]}
            />
          </div>
        </Reveal>
      </div>

      <Reveal>
        <div className="relative mt-10 overflow-hidden rounded-2xl bg-camphor px-6 py-8 text-center sm:px-12 sm:py-10">
          <div className="font-sanscn text-[12px] font-bold tracking-[0.3em] text-white/60">一句话概括第一卷</div>
          <p className="font-serifcn mx-auto mt-4 max-w-[38em] text-[19px] leading-[1.95] font-medium text-[#f2ecdc] sm:text-[22px]">
            二〇一六年五月，一台自动售货机吐出了八瓶有毒的水，三个孩子死去。十三岁的转学生傅天勤是全操场唯一喊出“别喝”的人，也因此成了第一个被怀疑的人。他花了十三天，证明了一件所有大人都不愿相信的事。
          </p>
          <div className="mx-auto mt-6 h-px w-24 bg-white/25" />
          <div className="font-sanscn num-tab mt-4 text-[12px] tracking-[0.2em] text-white/55">十三天 · 八瓶水 · 三个孩子</div>
        </div>
      </Reveal>
    </SectionShell>
  );
}

/* ================= 一、定位与基调 ================= */
export function SectionOne() {
  return (
    <SectionShell id="s1" numeral="一" title="定位与基调" dark>
      <Reveal>
        <div className="grid gap-4 md:grid-cols-3">
          {[
            <><strong className="font-bold text-white">福尔摩斯的骨架：</strong>华生式第一人称；侦探“看见”的招牌场面；揭晓之前，所有线索都已公平地交到读者手里。</>,
            <>《心理罪》的血肉：犯罪心理画像、对凶手内心的深挖、写实的警务与法律背景、不回避黑暗与社会问题。</>,
            <><strong className="font-bold text-white">本格的纪律：</strong>假答案必须足够强，强到读者会信；真答案必须能解释假答案解释不了的每一个细节。</>,
          ].map((t, i) => (
            <div key={i} className="dossier-text rounded-2xl border border-white/12 bg-white/[0.045] p-5 leading-[1.9] text-[#dbe2ef] sm:p-6">
              {t}
            </div>
          ))}
        </div>
      </Reveal>

      <div className="mt-5 grid gap-5 lg:grid-cols-2">
        <Reveal className="h-full">
          <div className="h-full rounded-2xl border border-seal/50 bg-seal/[0.13] p-6 sm:p-8">
            <div className="font-sanscn text-[12px] font-bold tracking-[0.26em] text-[#e8a99f]">第一主题</div>
            <p className="dossier-text mt-4 text-[#eef0f5]">
              <strong className="font-bold text-white">第一主题：</strong>十四岁那条线。法律规定不满十四周岁的人不负刑事责任。这条线保护过欺负人的孩子，也可以保护杀人的孩子。“天使与恶魔之间，只有一步之遥”——这一步，就是一个生日。
            </p>
            <div className="font-serifcn mt-6 border-t border-white/12 pt-5 text-[26px] leading-snug font-bold text-white sm:text-[30px]">
              这一步，就是一个生日。
            </div>
          </div>
        </Reveal>
        <Reveal className="h-full" delay={90}>
          <div className="h-full rounded-2xl border border-glasses/40 bg-glasses/[0.09] p-6 sm:p-8">
            <div className="font-sanscn text-[12px] font-bold tracking-[0.26em] text-glasses">第二主题</div>
            <p className="dossier-text mt-4 text-[#eef0f5]">
              <strong className="font-bold text-white">第二主题：</strong>看见。陈小满是怎么死的，很多人都看见过，没有一个大人做了什么。凶手由此得出结论：既然没人管，我来当法官。傅天勤得出的结论是：我不当法官，我只负责看见。两个十三岁的孩子，从同一个起点，走向了两个方向。
            </p>
            <div className="font-serifcn mt-6 border-t border-white/12 pt-5 text-[26px] leading-snug font-bold text-white sm:text-[30px]">
              我只负责看见。
            </div>
          </div>
        </Reveal>
      </div>

      <Reveal>
        <div className="mt-5">
          <ForkFig />
        </div>
      </Reveal>
    </SectionShell>
  );
}

/* ================= 二、舞台与时间 ================= */
export function SectionTwo() {
  return (
    <SectionShell id="s2" numeral="二" title="舞台与时间">
      <SubHead id="s2-place">城市与学校</SubHead>
      <Reveal>
        <div className="grid gap-4 md:grid-cols-2">
          <div className="rounded-2xl border border-line bg-card p-6 shadow-[0_14px_40px_-26px_rgba(28,36,52,0.4)] sm:p-7">
            <Bullets
              items={[
                <><B>渡州市（虚构）：</B>长江中下游的一座江城，一条江把城市分成江北新区和城南老城区。五月湿热，香樟开花，满城一股微呛的香气（香樟花期在四到五月；五月不写蝉鸣）。</>,
              ]}
            />
            <div className="font-sanscn mt-5 flex flex-wrap gap-2 text-[11.5px] font-semibold text-camphor">
              <span className="rounded-full bg-mist/70 px-2.5 py-1">江北新区</span>
              <span className="rounded-full bg-mist/70 px-2.5 py-1">城南老城区</span>
              <span className="rounded-full bg-mist/70 px-2.5 py-1">五月 · 香樟开花</span>
            </div>
          </div>
          <div className="rounded-2xl border border-line bg-card p-6 shadow-[0_14px_40px_-26px_rgba(28,36,52,0.4)] sm:p-7">
            <Bullets
              items={[
                <><B>渡州市蕴德中学：</B>城南老城区的公办初中。操场是二〇一五年新铺的塑胶跑道，由本地开发商贺建军捐建。操场东北角两棵老香樟下，并排立着两台“饮立方”联网自动售货机，一台饮料，一台零食，运营方是贺建军外甥的公司。这个角落在操场摄像头的视野里，被香樟树冠挡住了大半。</>,
                <>学校自五月起执行夏季作息：午休到十三点五十分，下午第一节十四点整开始。</>,
              ]}
            />
            <div className="font-sanscn num-tab mt-5 flex flex-wrap gap-2 text-[11.5px] font-semibold text-camphor">
              <span className="rounded-full bg-mist/70 px-2.5 py-1">操场东北角 · 两棵老香樟</span>
              <span className="rounded-full bg-mist/70 px-2.5 py-1">摄像头被树冠挡住大半</span>
              <span className="rounded-full bg-mist/70 px-2.5 py-1">午休至 13:50 · 第一节 14:00</span>
            </div>
          </div>
        </div>
      </Reveal>

      <SubHead id="s2-machine">二〇一六年的售货机（手法的物理基础）</SubHead>
      <div className="grid items-start gap-5 lg:grid-cols-[1fr_1.05fr]">
        <Reveal>
          <div className="rounded-2xl border border-line bg-card p-6 shadow-[0_14px_40px_-26px_rgba(28,36,52,0.4)] sm:p-7">
            <Bullets
              items={[
                <>可收纸币硬币，也可手机扫码；联网，运营后台记录每一笔交易、每一次补货、每一个故障代码。二〇一三至二〇一六年间国内已有联网售货机企业提供手机支付、远程出货等功能，写进小说不违和。</>,
                <>饮料机为玻璃门、弹簧货道：每条货道由一个电机带动螺旋弹簧，最前面一件被推出货道落下。电机转满一圈时，凸轮压下一个微动开关，主板据此停机，所以一次只出一件。</>,
                <><B>本案：</B>一小块橡皮卡在凸轮与微动开关簧片之间，开关再也压不下去，主板以为“还没转完”，电机一直转，直到超时保护停机。这条货道里的八瓶水一瓶接一瓶全部掉出，后台只记下一笔交易和一条“七号货道电机超时”。</>,
              ]}
            />
          </div>
        </Reveal>
        <Reveal delay={90}>
          <MechanismFig />
        </Reveal>
      </div>

      <SubHead id="s2-time">时间</SubHead>
      <Reveal>
        <div className="grid gap-5 lg:grid-cols-[1fr_1.35fr]">
          <div className="rounded-2xl border border-line bg-card p-6 shadow-[0_14px_40px_-26px_rgba(28,36,52,0.4)] sm:p-7">
            <Bullets
              items={[
                <><B>主线：</B>二〇一六年五月十三日（星期五）至六月一日（星期三），共二十天。</>,
                <><B>框架：</B>二〇二六年五月十三日（星期三）起。</>,
              ]}
            />
          </div>
          <DualTrackFig />
        </div>
      </Reveal>

      <SubHead id="s2-law">法律与医学背景（均已检索核实，写作时照此执行）</SubHead>
      <Reveal>
        <AgeLineFig />
      </Reveal>
      <div className="mt-5 grid gap-4 lg:grid-cols-2">
        <Reveal className="h-full">
          <div className="h-full rounded-2xl border-l-4 border border-line border-l-seal bg-card p-6 shadow-[0_14px_40px_-26px_rgba(28,36,52,0.4)] sm:p-7">
            <div className="font-sanscn mb-4 text-[12px] font-bold tracking-[0.24em] text-seal">法条 · 照此执行</div>
            <Bullets
              items={[
                <>二〇一六年适用的刑法第十七条：已满十六周岁的人犯罪，应当负刑事责任；已满十四周岁不满十六周岁的人，犯故意杀人、故意伤害致人重伤或者死亡、强奸、抢劫、贩卖毒品、放火、爆炸、投放危险物质罪的，应当负刑事责任；因不满十六周岁不予刑事处罚的，责令家长或者监护人加以管教，在必要的时候也可以由政府收容教养。不满十四周岁者，不负刑事责任。</>,
                <>“周岁”按公历年月日计算，从周岁生日的第二天起算（最高人民法院二〇〇六年相关司法解释第二条）。所以，六月一日出生的人，要到六月二日才“已满十四周岁”。这是傅天勤推理中的一个关键细节。</>,
                <><B>收容教养：</B>实践中由公安机关决定，期限一般为一至三年。</>,
                <>刑事拘留后，公安机关认为需要逮捕的，应在三日内提请检察院审查批准，特殊情况可延长一至四日；检察院应在七日内作出是否批准逮捕的决定。这是第三部的倒计时。</>,
              ]}
            />
          </div>
        </Reveal>
        <div className="space-y-4">
          <Reveal>
            <div className="rounded-2xl border border-line bg-[#f3efe4] p-6 sm:p-7">
              <div className="font-sanscn mb-4 text-[12px] font-bold tracking-[0.24em] text-ink2">十年后的回声</div>
              <Bullets
                items={[
                  <>刑法修正案（十一）二〇二〇年十二月通过，二〇二一年三月一日施行：已满十二周岁不满十四周岁的人，犯故意杀人、故意伤害罪，致人死亡或者以特别残忍手段致人重伤造成严重残疾，情节恶劣，经最高人民检察院核准追诉的，应当负刑事责任；同时“收容教养”改为“专门矫治教育”。二〇二六年的叙述者知道这条线后来挪动过，这是框架故事里的一层回声。至于“同样的事放在今天会怎样”，正文不下定论，只写叙述者的感受。</>,
                ]}
              />
            </div>
          </Reveal>
          <Reveal delay={70}>
            <div className="rounded-2xl border border-line bg-card p-6 shadow-[0_14px_40px_-26px_rgba(28,36,52,0.4)] sm:p-7">
              <div className="font-sanscn mb-4 text-[12px] font-bold tracking-[0.24em] text-seal">毒物与常识 · 照此执行</div>
              <Bullets
                items={[
                  <><B>毒鼠强：</B>白色粉末，无臭无味，毒性极强的中枢神经刺激剂；中毒潜伏期通常十至六十分钟；表现为头痛头晕、恶心呕吐，重者突然昏倒、意识丧失、剧烈抽搐，可因呼吸衰竭死亡；没有特效解毒剂，救治靠洗胃、控制抽搐和血液灌流。一九九一年后被国家禁止生产和使用，民间俗称“三步倒”“一扫光”等，但偏远乡村的老屋里可能仍有残存。二〇〇二年南京汤山投毒案用的就是它。正文只写症状和救治，不写剂量与配制。</>,
                  <>国家学生体质健康测试：初中男生一千米、女生八百米。</>,
                  <>人教版七年级下册《思想品德》第四单元“做知法守法用法的人”，第七课“感受法律的尊严”含“法不可违”一框，讲违法与犯罪、刑事责任；第八课“法律护我成长”讲未成年人的特殊保护。二〇一六年春季学期的七年级仍用这套教材。</>,
                  <>法医学本科学制五年，第五年到公安机关等单位毕业实习。</>,
                ]}
              />
            </div>
          </Reveal>
        </div>
      </div>
    </SectionShell>
  );
}
