import React, { useState } from 'react';
import {
  BookOpen,
  ScrollText,
  Sparkles,
  CheckCircle,
  Wrench,
  Eye,
  Compass
} from 'lucide-react';
import {
  SIX_VOLUMES_BLUEPRINT,
  ABANDONED_CHAPTERS_DIAGNOSIS
} from '../data/worldbuildingData';
import { RelativeArtwork } from './RelativeArtwork';

interface VolumesAndManuscriptSectionProps {
  onPreviewStageOnGlobe: (stageIdx: number) => void;
}

const MANUSCRIPT_TABS = [
  {
    id: 'prologue',
    label: '序章 · 断桥红伞与落霞末仙（定稿）',
    badge: '核心母题源头',
    annotations: [
      '【伞面八卦黑圈】“伞面上八卦的变化似慢实快，若是离得较远，会有种它们连成一条黑圈的错觉”——既是视觉奇观，也是第五卷泰山阵眼红伞疾转锁死阴阳的伏笔。',
      '【两处“画卷”题眼】“芸芸众生被忽略，好像只是红色画卷中不起眼的一隅”、“抬起头，视野中只余下大片空地，一幅空旷且荒凉的画卷”——序章早已埋下《群仙救世图》与《末笔落，画卷成》的终极隐喻！',
      '【落霞天手环】所有亭台楼阁化作彩虹长河压缩成腕上手环——第二卷《擎四极》在零灵气时代铸造南北东西四极神柱的唯一仙材来源。',
      '【宗门名“落霞天”与师弟名“无继”】血雾洗净即为漫天“落霞”；仙路虽“无继”，人间薪火却“有继”。'
    ],
    paragraphs: [
      '红伞悠悠转动，伞面上八卦的变化似慢实快，若是离得较远，会有种它们连成一条黑圈的错觉。晏辰伫立在断桥上，目光淡然，静静平视前方。黑红雾气在身前翻腾，像是一片从天而降的海潮，将一切重重包围。它们无边无际，望不穿，更看不见尽头。',
      '云雾之中，高楼鳞次栉比，如蛛网一般的街道上，行人与车辆络绎不绝。人们行色匆匆，四肢麻木而僵硬，每一个都面色呆滞，未瞧见到百米高空的断桥，更不可能注意到桥上一高一矮两道白衣身影。“师兄，这就是地狱吗？”晏辰侧头，视线朝下，看向自己左手牵着的小男孩。小男孩眼眸纯净，明镜般的眼中倒映着漫天血红。“这是人间。”',
      '酝酿几秒，脚下布鞋往前微微一伸，脱离红伞的庇护范围。灼烧感袭来，从脚趾尖急速朝上蔓延，布鞋冒出几缕黑烟，浓郁的焦味弥漫而出。“时间不多了，”收回脚，晏辰自语道。他牵着小男孩转身下桥，右手动作一顿，红伞骤然停住，而后反向旋转。以断桥为分界线，身后云雾渐渐消散，连同下方的人间一起隐去，仿佛积压的柔雪被一只手抹匀后又逐步拭去。',
      '混杂着湿土味的花香传来，收起伞的晏辰当即感到一道温暖的光束打在身上……片刻后，所有变化停止，两人面前已是一座巍峨的千米高山。山脚下，一块两人高的石碑屹立，碑面刻着“落霞天”三字，一横一竖饱含坚毅，一撇一捺透尽洒脱。',
      '那是一位头发雪白的老头，他坐在一张蒲团上，面容平静祥和……只是自始至终，他鼻下的胡须从未飘动，胸前衣衫也无任何起伏。晏辰伸手对空气招了招，成百上千株药草连根拔起，没入他如同无底洞的袖口里。再一招，所有建筑开始震动，而后化作漫天飞尘，像被打碎的彩虹……压缩凝实，成了腕上一只平平无奇的手环。',
      '“师父，无论人还是世，我都会尽力去救的。”背对着漫天微光，晏辰轻闭双眼。他知道，只剩下他一个了，有些事情，也只能他去做。他是云山真人最后的亲传弟子，他是最后一届英才榜状元，他是落霞天最后一任宗主，或许……他还是这世上最后一个仙。'
    ]
  },
  {
    id: 'ch2',
    label: '废弃第二章 · 灵气干涸与地狱高压锅',
    badge: '宇宙法则基石',
    annotations: [
      '【第一铁律：灵气不可逆】“灵气无法被逆向制作，没了就是没了”——直接决定后文四极五行大阵绝不能建成“耗灵大阵”，必须借行星自转重力与自然表层循环运转！',
      '【仙界干枯成小水洼】第四卷《群仙救世图》的核心地图库：散落全球的干涸仙界碎域与坐化古仙遗志。',
      '【两千年前百仙造地狱 & 红雾诡物】明确地狱是叠加于凡间吸纳怨念的人造空间层，且红雾深处有“形状诡异的生物翻滚蠕动”（第三卷需东非地幔真火焚毁之物）。',
      '【全书道心金句】“救世救世，救的自然是世，而不是仙。”“入世而非乱世，救世而非治世。”'
    ],
    paragraphs: [
      '“……就是这样，成仙的人越多，灵气就越少，而如今已彻底枯竭，仙路亦断裂，即使凡人中具有灵根的天才，也无法踏上这条路分毫。且由于灵气缺乏，原本众仙构筑的仙界也在崩塌，从一个覆盖地球的大海干枯成一块块小水洼。”包间中，晏辰边啃着羊排，边朝汤佳明娓娓道来。另一边儿，无继已经打起饱嗝，面前的盘子堆成一座小山。',
      '“不，”晏辰放下骨头，用纸巾擦了擦嘴，“灵气无法被逆向制作，没了就是没了，即便是蕴含灵力的物品，也充其量是消耗品，正常情况下无法被吸收入体……救世救世，救的自然是世，而不是仙。”',
      '随着晏辰的话语，包间内浮现出幻景，汤佳明看到了众生——各色各样的男女老少，以及一片又一片现代都市。他们都被无边红色雾气笼罩，而在这血红一般的云雾深处，似乎有一些形状诡异的生物翻滚蠕动。“这些东西对人和仙都具有杀伤力，所以在两千年前，有上百位修为强大的仙人联手，制造出一个叠加于凡间的世界，用以吸纳这些有害物质。这个世界，后来被称为地狱。”',
      '“一方面仙也是人修成的，自然有七情六欲，没有几个愿意牺牲自己净化凡间；另一方面，灵气是有限的，但凡界众生无穷无尽、衍衍不息。尤其是步入现代，人的念愈发混杂，积攒的速度越来越快……事实上，的确有人尝试化身修罗，屠戮人间。但结果显而易见，凡人的念太过庞大，哪怕是仙也无法与之抗衡。”',
      '晏辰拍拍无继的脑袋，白衫身影背过去，只留下轻飘飘一句话：“入世而非乱世，救世而非治世。”……随后金铺换钱、买手机刷视频寻仙无果，偶遇电影制片人贾文旭邀请参演古装仙侠剧赴昆城。'
    ]
  },
  {
    id: 'ch3',
    label: '废弃第三章 · 昆华影视城与算人心',
    badge: '人物性格高光',
    annotations: [
      '【温和寻仙的伏笔回收】拍戏曝光虽未引来活仙（印证“世上已无仙”），却可在第四卷引来世代看守干涸仙界碎域的凡人守墓一脉！',
      '【师兄弟反差鲜活感】无继两岁认字四舍五入二十岁、偷刷辣舞被设青少年模式、反手抓包师兄点赞——极佳的冲淡末世压抑的烟火气，务必保留。',
      '【算命不会，算人倒挺准】昆华影视城门口给懒乞丐换真金：“命数玄妙而晦涩，谁又能看透。可人心人性却是简单许多，无论从现在往未来推演，又或反推溯源，皆有迹可循。”这正是晏辰能驾驭“众生执念大阵”、在波托西银山与青木原树海勘破怨毒根源的核心本领！'
    ],
    paragraphs: [
      '“虽然可以用更简单的办法寻觅仙界碎域和残余仙者，但太过张扬，会打破凡间的安宁，一系列连锁反应更是无可预料。除非万不得已，否则不应如此。”翌日，在广陵城逛了一晚的两人坐上贾文旭的汽车踏上前去昆城的路途……身侧的晏辰一阵恍惚，心里的失落愈发深沉：“倒是有一个更合理也更糟糕的猜测：世上已无仙。”',
      '两个多小时后抵达“昆华影视城”。在入门后的街道拐角处，撞见了一个躺在地上的灰白发老头……晏辰伸手在空中一招，一小块金灿灿的东西出现在手心。老头却嫌换钱太麻烦：“我就要钱！”晏辰凝视老头许久，目光从对方的面容移到手掌纹路，又聚焦在印堂上，忽唤无继去把金块换成现金交给老头。',
      '路上贾文旭忍不住问道：“说起来，你为什么觉得那老家伙会悔悟？你可别告诉我你会算命啊。”走在一个身位前的晏辰放缓脚步，侧头答道：“算命不会，算人倒挺准。命数玄妙而晦涩，谁又能看透。可人心人性却是简单许多，无论从现在往未来推演，又或反推溯源，皆有迹可循，不似命数一般飘渺无从。”',
      '“对了，”晏辰话锋一转，脚下也一停，“你没发现是我在领着你往前走吗？”贾文旭精神一震，身前赫然出现一道棕色防盗门，门牌旁挂着一块牌子：荣源工作室。'
    ]
  }
];

export const VolumesAndManuscriptSection: React.FC<VolumesAndManuscriptSectionProps> = ({
  onPreviewStageOnGlobe
}) => {
  const [selectedVolIdx, setSelectedVolIdx] = useState<number>(0);
  const [activeMsTab, setActiveMsTab] = useState<string>('prologue');

  const activeVol = SIX_VOLUMES_BLUEPRINT[selectedVolIdx];
  const activeMs = MANUSCRIPT_TABS.find((t) => t.id === activeMsTab) || MANUSCRIPT_TABS[0];

  return (
    <div className="space-y-20">
      {/* ==================== SECTION 05: 六卷完整架构 ==================== */}
      <section id="section-volumes" className="scroll-mt-24">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full seal-stamp text-xs font-mono-tech mb-3">
              <span>考据专题肆 · 六卷章回总纲</span>
            </div>
            <h2 className="font-serif-cn text-2xl sm:text-3xl lg:text-4xl font-bold text-[#f7e7c5]">
              六卷长卷架构：从《入世》至《末笔落·画卷成》
            </h2>
          </div>
          <p className="text-sm text-[#bfb29c] max-w-xl leading-relaxed">
            将四极正八面体、全球五行极地与序章“断桥红伞·落霞天·无继”严丝合缝织入六卷递进叙事，每卷皆可一键联动上方三维地球预演阵态。
          </p>
        </div>

        {/* Transparent Six-Volume Naming Analysis Banner */}
        <div className="rounded-2xl bg-[#191418] border border-[#d4a853]/30 p-4 mb-7 text-xs text-[#d6cab6] leading-relaxed">
          {ABANDONED_CHAPTERS_DIAGNOSIS.volumeCountNote}
        </div>

        {/* 6-Volume Interactive Scroll Selector + Detail Stage */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5 mb-6">
          {SIX_VOLUMES_BLUEPRINT.map((vol, idx) => {
            const active = idx === selectedVolIdx;
            return (
              <button
                key={vol.volNumber}
                type="button"
                onClick={() => setSelectedVolIdx(idx)}
                className={`text-left p-3.5 rounded-2xl border transition-all cursor-pointer ${
                  active
                    ? 'card-scroll-warm border-[#e6b450] shadow-[0_0_22px_rgba(212,168,83,0.2)]'
                    : 'card-lacquer border-white/10 hover:border-[#d4a853]/45'
                }`}
              >
                <div className="text-[11px] font-mono-tech text-[#d4a853] mb-1">
                  {vol.volNumber}
                </div>
                <div className="font-serif-cn text-base sm:text-lg font-bold text-[#fff2d4]">
                  《{vol.title}》
                </div>
                <div className="text-[11px] text-[#a79983] mt-1 line-clamp-1">
                  {vol.subtitle.split(' · ')[0]}
                </div>
              </button>
            );
          })}
        </div>

        {/* Active Volume Expanded Blueprint */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mb-10">
          <div className="lg:col-span-8 rounded-2xl card-scroll-warm p-6 space-y-5">
            <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-[#d4a853]/25">
              <div>
                <div className="text-xs font-mono-tech text-[#e6b450] mb-1">
                  {activeVol.volNumber} · 剧情推进与阵法阶段
                </div>
                <h3 className="font-serif-cn text-2xl sm:text-3xl font-bold text-[#fff3d6]">
                  《{activeVol.title}》—— {activeVol.subtitle}
                </h3>
              </div>

              <button
                type="button"
                onClick={() => onPreviewStageOnGlobe(activeVol.arrayStageIndex)}
                className="px-3.5 py-2 rounded-xl bg-[#7e1c21] hover:bg-[#992228] border border-[#f0c978]/50 text-xs font-medium text-[#fff4d8] flex items-center gap-1.5 transition-all cursor-pointer shrink-0"
              >
                <Compass className="w-3.5 h-3.5 text-[#f0c978]" />
                <span>在三维地球同步预演本卷阵态</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="rounded-xl bg-[#120f16] border border-white/10 p-3.5">
                <div className="text-[#e6b450] font-semibold mb-1">本卷核心矛盾：</div>
                <p className="text-[#d4c8b4] leading-relaxed">{activeVol.coreConflict}</p>
              </div>
              <div className="rounded-xl bg-[#120f16] border border-white/10 p-3.5">
                <div className="text-[#67e8f9] font-semibold mb-1">地理行进路线：</div>
                <p className="text-[#d4c8b4] leading-relaxed mb-2">{activeVol.geographicRoute}</p>
                <div className="text-[#f0c978] font-semibold mb-0.5">法器演化状态：</div>
                <p className="text-[#bfb29c] leading-relaxed">{activeVol.umbrellaAndArtifactState}</p>
              </div>
            </div>

            <div>
              <div className="text-xs font-serif-cn font-bold text-[#f5dfb2] mb-2.5 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-[#e6b450]" />
                <span>核心章回节奏与事件链：</span>
              </div>
              <div className="space-y-2">
                {activeVol.keyPlotBeats.map((beat, i) => (
                  <div
                    key={i}
                    className="rounded-xl bg-[#131018]/90 border border-white/8 px-3.5 py-2.5 text-xs text-[#d6cab7] leading-relaxed"
                  >
                    {beat}
                  </div>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              <div className="rounded-xl bg-gradient-to-br from-[#2b1518] to-[#161015] border border-[#c93b36]/45 p-3.5">
                <div className="text-xs font-serif-cn font-bold text-[#fca5a5] mb-1">
                  卷末大高潮名场面：
                </div>
                <p className="text-xs text-[#e5d8c5] leading-relaxed">{activeVol.climaxScene}</p>
              </div>
              <div className="rounded-xl bg-gradient-to-br from-[#231c14] to-[#141116] border border-[#e6b450]/35 p-3.5">
                <div className="text-xs font-serif-cn font-bold text-[#f3cf82] mb-1">
                  原稿伏笔回收：
                </div>
                <p className="text-xs text-[#dcd0bd] leading-relaxed">
                  {activeVol.foreshadowingPayoff}
                </p>
              </div>
            </div>
          </div>

          {/* Right: Scroll Finale Visual Artwork & Symbolism Card */}
          <div className="lg:col-span-4 rounded-2xl overflow-hidden card-lacquer flex flex-col justify-between">
            <div className="relative h-64 sm:h-72 overflow-hidden">
              <RelativeArtwork
                relPath="./images/scroll-finale.jpg"
                alt="群仙救世图·末笔落画卷成意境图"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0d0b11] via-[#0d0b11]/25 to-transparent" />
              <div className="absolute bottom-3 left-4 right-4">
                <div className="text-[11px] font-mono-tech text-[#f0c978]">
                  THE GRAND SCROLL · 落霞与无继
                </div>
                <div className="font-serif-cn text-lg font-bold text-[#fff4d6]">
                  血雾洗净成落霞 · 仙路虽断人有继
                </div>
              </div>
            </div>

            <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
              <div className="space-y-2.5 text-xs text-[#d4c8b4] leading-relaxed">
                <p>
                  <strong className="text-[#f3cf82]">1. 宗门“落霞天”的终极扣题：</strong>
                  序章石碑上的“落霞天”绝非闲笔。起初漫天是吞噬众生的“黑红血雾”，当第五卷末笔落下、第六卷画卷终成，血雾被四极五行大阵涤荡成天边温润绚烂的晚霞——原来整颗地球的新生天幕，才是真正的“落霞天”！
                </p>
                <p>
                  <strong className="text-[#67e8f9]">2. 师弟“无继”的姓名反转：</strong>
                  云山真人或晏辰为小师弟取名“无继”，本叹灵气枯竭、仙道无以为继；然而当最后一个仙晏辰化入画心后，爱上人间烟火的无继撑起凡间红纸伞走入众生——<strong>仙道无继，人间有继</strong>。
                </p>
                <p>
                  <strong className="text-[#fca5a5]">3. “入世而非乱世，救世而非治世”：</strong>
                  晏辰从不曾以神明自居统治凡人，亦未逆天重造修仙盛世，只是在离开前替众生把即将炸裂的高压锅改造成生生不息的山河画卷。
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Abandoned Chapters 2 & 3 Editorial Forensics & Restructuring Guide */}
        <div className="rounded-2xl card-lacquer p-5 sm:p-6">
          <div className="flex items-center gap-2 mb-4">
            <Wrench className="w-4 h-4 text-[#e6b450]" />
            <h3 className="font-serif-cn text-lg sm:text-xl font-bold text-[#f7e7c5]">
              原稿创作诊断：为什么第二、三章被废弃？第一卷《入世》重构指南
            </h3>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="space-y-3">
              <div className="text-xs font-mono-tech uppercase text-[#3ccf91] flex items-center gap-1.5">
                <CheckCircle className="w-3.5 h-3.5" />
                <span>原稿中极具神韵、重写时务必保留的黄金锚点</span>
              </div>
              {ABANDONED_CHAPTERS_DIAGNOSIS.keepGems.map((g, i) => (
                <div
                  key={i}
                  className="rounded-xl bg-[#120f18] border border-[#3ccf91]/20 p-3.5 text-xs"
                >
                  <div className="font-serif-cn font-bold text-[#b8f3d8] mb-1">{g.source}</div>
                  <p className="text-[#cbc0ad] leading-relaxed">{g.detail}</p>
                </div>
              ))}
            </div>

            <div className="space-y-3">
              <div className="text-xs font-mono-tech uppercase text-[#f97316] flex items-center gap-1.5">
                <Wrench className="w-3.5 h-3.5" />
                <span>废稿节奏卡壳根源与无缝衔接《擎四极》的改法</span>
              </div>
              {ABANDONED_CHAPTERS_DIAGNOSIS.whyAbandonedAndHowToFix.map((item, i) => (
                <div
                  key={i}
                  className="rounded-xl bg-[#171215] border border-[#f97316]/25 p-3.5 text-xs space-y-1.5"
                >
                  <div className="font-serif-cn font-bold text-[#fdba74]">{item.issue}</div>
                  <p className="text-[#d4c8b4] leading-relaxed">{item.fix}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ==================== SECTION 06: 原稿典藏与阵法伏笔批注 ==================== */}
      <section id="section-manuscript" className="scroll-mt-24">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full seal-stamp text-xs font-mono-tech mb-3">
              <span>原稿对照馆 · 文本细读与伏笔映射</span>
            </div>
            <h2 className="font-serif-cn text-2xl sm:text-3xl font-bold text-[#f7e7c5]">
              序章与废稿二、三章 · 设定钩连批注对照
            </h2>
          </div>

          <div className="flex flex-wrap gap-2">
            {MANUSCRIPT_TABS.map((tab) => {
              const active = activeMsTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveMsTab(tab.id)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-medium flex items-center gap-1.5 transition-all cursor-pointer border ${
                    active
                      ? 'bg-[#2a1b19] border-[#e6b450] text-[#fff2d2]'
                      : 'bg-[#13101a] border-white/10 text-[#b8ab96] hover:border-[#d4a853]/45'
                  }`}
                >
                  <BookOpen className="w-3.5 h-3.5 text-[#e6b450]" />
                  <span>{tab.label.split(' · ')[0]}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Original Text Excerpts */}
          <div className="lg:col-span-7 rounded-2xl card-scroll-warm p-5 sm:p-6">
            <div className="flex items-center justify-between gap-2 pb-3 mb-4 border-b border-[#d4a853]/20">
              <div className="flex items-center gap-2">
                <ScrollText className="w-4 h-4 text-[#e6b450]" />
                <h3 className="font-serif-cn text-base sm:text-lg font-bold text-[#f9e9c8]">
                  {activeMs.label}
                </h3>
              </div>
              <span className="text-[11px] px-2 py-0.5 rounded seal-stamp font-mono-tech">
                {activeMs.badge}
              </span>
            </div>

            <div className="space-y-3.5 text-xs sm:text-sm font-serif-cn text-[#e3d7c3] leading-7">
              {activeMs.paragraphs.map((p, i) => (
                <p key={i} className="indent-7">
                  {p}
                </p>
              ))}
            </div>
          </div>

          {/* Extracted Array & Worldbuilding Annotations */}
          <div className="lg:col-span-5 rounded-2xl card-lacquer p-5 sm:p-6 flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-2 pb-3 mb-4 border-b border-white/10">
                <Eye className="w-4 h-4 text-[#67e8f9]" />
                <h3 className="font-serif-cn text-base sm:text-lg font-bold text-[#f5e4c3]">
                  文本细节 → 四极五行大阵映射批注
                </h3>
              </div>

              <div className="space-y-3">
                {activeMs.annotations.map((note, idx) => (
                  <div
                    key={idx}
                    className="rounded-xl bg-[#13101a] border border-[#d4a853]/20 p-3.5 text-xs text-[#d2c5b0] leading-relaxed"
                  >
                    {note}
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-5 pt-4 border-t border-white/10 text-[11px] text-[#9f927e] leading-relaxed">
              注：以上批注严格依据原稿已确立的设定逻辑反推，确保后五卷宏大的全球四极五行救世大阵与开篇白衣红伞、羊排金豆的细腻质感一脉相承，绝无割裂。
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
