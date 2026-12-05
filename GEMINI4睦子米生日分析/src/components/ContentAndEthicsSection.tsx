import React, { useState } from 'react';
import { Palette, Music, HeartHandshake, Building2 } from 'lucide-react';
import { CurrencyCode } from '../types/project';
import { formatMillionUSD } from '../utils/format';

interface ContentAndEthicsSectionProps {
  currency: CurrencyCode;
}

const LOCALIZED_GALLERY = [
  {
    id: 'jp-kyoto',
    region: '东亚文化圈样张 · 日本京都 / 江南冬晨',
    imgSrc: './images/atelier-kyoto-garden.jpg',
    spec: '3,180 幅国家与城市母版之 #014 · 晨霜苔庭（06:00–11:00 播控池）',
    desc: '针对东亚传统街区与静谧商圈：冬日竹林薄雾与微霜石灯笼旁，身着森绿羊毛大衣的若叶睦静坐廊下，黑色七弦电吉他斜倚木栏，契合1月中旬节气温度。',
    culturalRule: '搭配尺八与原声木吉他清音编曲；神社寺院周边500m自动隐藏一切文字仅留画境。',
  },
  {
    id: 'eu-vienna',
    region: '欧陆古典文化圈样张 · 维也纳 / 巴黎 / 米兰',
    imgSrc: './images/atelier-vienna-hall.jpg',
    spec: '3,180 幅国家与城市母版之 #412 · 巴洛克金色交响厅（12:00–18:00 播控池）',
    desc: '针对欧洲历史文化名城（规避现代霓虹突兀感）：墨绿丝绒暗金刺绣室内乐礼服与穹顶丁达尔暖光交融，消解二次元与欧洲古典建筑立面的审美隔阂。',
    culturalRule: '由伦敦 Abbey Road 弦乐团实录巴赫无伴奏大提琴组曲改编之七弦吉他独奏版。',
  },
  {
    id: 'nordic-aurora',
    region: '高纬极夜文化圈样张 · 雷克雅未克 / 奥斯陆 / 赫尔辛基',
    imgSrc: './images/atelier-nordic-aurora.jpg',
    spec: '3,180 幅国家与城市母版之 #689 · 极夜峡湾观测站（极夜全天候播控池）',
    desc: '针对1月日照仅4小时的北欧与寒带城市：原木玻璃暖屋与窗外翡翠色北极光遥相呼应，身披北欧雪花织纹斗篷的睦凝望冰川，为漫长冬夜注入宁静暖意。',
    culturalRule: '另有中东海湾端庄长礼服星夜版、拉美海岸暖阳木吉他版等共195国独立监修母版。',
  },
];

export const ContentAndEthicsSection: React.FC<
  ContentAndEthicsSectionProps
> = ({ currency }) => {
  const [galleryIdx, setGalleryIdx] = useState(0);
  const activeArt = LOCALIZED_GALLERY[galleryIdx];

  return (
    <section
      id="sec-content"
      className="scroll-mt-16 border-t py-14 sm:py-20"
      style={{ borderColor: 'var(--border-strong)' }}
    >
      <div className="mb-8">
        <div
          className="font-mono-ledger text-xs font-bold uppercase tracking-widest"
          style={{ color: 'var(--accent-gold)' }}
        >
          第二弦 B3 (246.94 Hz) · 195-NATION ATELIER, BUSHIROAD & ETHICS REVIEW
        </div>
        <h2 className="mt-1 text-2xl font-bold sm:text-3xl">
          195 国属地文化高定、武士道官方 6 首新歌 MV 与公益动画伦理边界
        </h2>
        <p
          className="mt-2 max-w-4xl text-sm leading-relaxed sm:text-base"
          style={{ color: 'var(--ink-secondary)' }}
        >
          连续 72 小时霸屏若只循环几支现成切片，不出半天便会沦为视觉噪音。要让全世界不同宗教、气候与审美的路人驻足惊叹，必须启动一场<strong>全球 800 名顶尖画师 + 18 家动画工作室 + 武士道社长特批专班</strong>的艺术总工程。
        </p>
      </div>

      {/* 195国属地化定制视觉画廊（交互切换检视） */}
      <div className="dossier-panel-framed rounded-lg p-5 sm:p-7">
        <div className="flex flex-col gap-3 border-b pb-4 lg:flex-row lg:items-center lg:justify-between" style={{ borderColor: 'var(--border-hairline)' }}>
          <div>
            <h3 className="flex items-center gap-2 text-lg font-bold sm:text-xl">
              <Palette className="h-5 w-5" style={{ color: 'var(--accent-emerald)' }} />
              全球 195 国 × 4 时辰 + 1,200 城在地化美术母版库（共 3,180 幅原画）
            </h3>
            <p className="mt-1 text-xs sm:text-sm" style={{ color: 'var(--ink-secondary)' }}>
              联合 120 名多国宗教民俗学者逐幅把关，并接入当地气象局实时 API（当地落雪则切雪景睦、落雨则切撑伞睦）：
            </p>
          </div>
          <div className="flex flex-wrap gap-1.5 shrink-0">
            {LOCALIZED_GALLERY.map((g, i) => (
              <button
                key={g.id}
                type="button"
                onClick={() => setGalleryIdx(i)}
                className="rounded px-3 py-1.5 text-xs font-bold cursor-pointer transition-colors"
                style={{
                  backgroundColor:
                    galleryIdx === i
                      ? 'var(--accent-emerald)'
                      : 'var(--bg-elevated)',
                  color: galleryIdx === i ? '#faf9f4' : 'var(--ink-secondary)',
                  border: '1px solid var(--border-hairline)',
                }}
              >
                0{i + 1} · {g.region.split('·')[1]?.trim()}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-7">
            <div
              className="overflow-hidden rounded-md border"
              style={{ borderColor: 'var(--border-strong)' }}
            >
              <img
                src={activeArt.imgSrc}
                alt={activeArt.region}
                className="block h-auto w-full object-cover"
                width={960}
                height={720}
              />
            </div>
          </div>

          <div className="space-y-4 lg:col-span-5">
            <div>
              <span
                className="font-mono-ledger text-xs font-bold"
                style={{ color: 'var(--accent-gold)' }}
              >
                {activeArt.spec}
              </span>
              <h4 className="mt-1 text-lg font-bold">{activeArt.region}</h4>
              <p
                className="mt-2 text-xs sm:text-sm leading-relaxed"
                style={{ color: 'var(--ink-secondary)' }}
              >
                {activeArt.desc}
              </p>
            </div>

            <div
              className="rounded-md p-3.5 text-xs leading-relaxed"
              style={{
                backgroundColor: 'var(--bg-elevated)',
                border: '1px solid var(--border-hairline)',
              }}
            >
              <strong style={{ color: 'var(--accent-emerald)' }}>
                属地文化与合规细节：
              </strong>
              <span style={{ color: 'var(--ink-primary)' }}>
                {' '}
                {activeArt.culturalRule}
              </span>
            </div>

            <div
              className="rounded-md p-3.5 text-xs leading-relaxed"
              style={{
                backgroundColor: 'var(--bg-elevated)',
                border: '1px solid var(--border-hairline)',
              }}
            >
              <strong>动画产能硬约束与 120 分钟母带解法：</strong>
              按日本动画协会（AJA）2026 数据，做满 72 小时不重复手绘动画等于 180 集 TV 番剧（将抽干全日本近半数工作室全年档期，9个月物理上绝无可能画完）。因此由 <strong>SANZIGEN（Ave Mujica 原班3DCG社）+ 韩国 d’strict 裸眼3D团队</strong>等 18 家机构并联打造 <strong>120 分钟剧场级母带 + 实时天气光影生成引擎</strong>（{formatMillionUSD(118, currency, { compact: true })}），兼顾顶级精度与 72h 零重复呼吸感。
            </div>
          </div>
        </div>
      </div>

      {/* 下半部分：左为武士道市值对照与新歌MV授权，右为公益动画精神医学与粉圈伦理审查 */}
      <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* 武士道（7803.T）真实财报量级对比 */}
        <div className="dossier-panel rounded-lg p-5 sm:p-6 lg:col-span-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2">
              <Building2 className="h-5 w-5" style={{ color: 'var(--accent-gold)' }} />
              <span
                className="font-mono-ledger text-xs font-bold uppercase"
                style={{ color: 'var(--accent-gold)' }}
              >
                CORPORATE SCALE COMPARISON · TSE: 7803 BUSHIROAD
              </span>
            </div>
            <h3 className="mt-1.5 text-lg font-bold sm:text-xl">
              如何让武士道与 CV 全力配合？看懂这组财报比例就明白了
            </h3>
            <p
              className="mt-2 text-xs sm:text-sm leading-relaxed"
              style={{ color: 'var(--ink-secondary)' }}
            >
              常规日本粉丝应援须走 jeki <code>Cheering AD</code> 窗口，严禁剪辑官方音源、严禁私约声优。但查阅<strong>株式会社ブシロード（7803.T）2026年6月期决算短信</strong>真实数据：
            </p>

            {/* 比例尺直观对比 */}
            <div className="mt-4 space-y-3">
              <div>
                <div className="flex justify-between text-xs font-bold">
                  <span>武士道 2026 财年全社营业利润（47.54 亿日元）</span>
                  <span className="font-mono-ledger">
                    {formatMillionUSD(31.7, currency, { compact: true })}
                  </span>
                </div>
                <div
                  className="mt-1 h-2.5 w-full rounded overflow-hidden"
                  style={{ backgroundColor: 'var(--bg-elevated)' }}
                >
                  <div
                    className="h-full rounded"
                    style={{ width: '3.2%', minWidth: '8px', backgroundColor: 'var(--ink-muted)' }}
                  />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-xs font-bold">
                  <span>本案单独拨给武士道之音乐/MV/IP特许委任金</span>
                  <span className="font-mono-ledger" style={{ color: 'var(--accent-gold)' }}>
                    {formatMillionUSD(165.0, currency, { compact: true })}（相当于 5.2 年全社利润！）
                  </span>
                </div>
                <div
                  className="mt-1 h-2.5 w-full rounded overflow-hidden"
                  style={{ backgroundColor: 'var(--bg-elevated)' }}
                >
                  <div
                    className="h-full rounded"
                    style={{ width: '16.5%', backgroundColor: 'var(--accent-gold)' }}
                  />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-xs font-bold">
                  <span>武士道全公司二级市场总市值（约 630 亿日元）</span>
                  <span className="font-mono-ledger">
                    {formatMillionUSD(420.0, currency, { compact: true })}
                  </span>
                </div>
                <div
                  className="mt-1 h-2.5 w-full rounded overflow-hidden"
                  style={{ backgroundColor: 'var(--bg-elevated)' }}
                >
                  <div
                    className="h-full rounded"
                    style={{ width: '28%', backgroundColor: 'var(--ink-secondary)' }}
                  />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-xs font-bold">
                  <span>2027 若叶睦 72h 全球生贺总预算（可买下 24.5 个武士道）</span>
                  <span className="font-mono-ledger" style={{ color: 'var(--accent-emerald)' }}>
                    {formatMillionUSD(10320.0, currency, { compact: true })}
                  </span>
                </div>
                <div
                  className="mt-1 h-3 w-full rounded overflow-hidden"
                  style={{ backgroundColor: 'var(--bg-elevated)' }}
                >
                  <div
                    className="h-full rounded"
                    style={{ width: '100%', backgroundColor: 'var(--accent-emerald)' }}
                  />
                </div>
              </div>
            </div>
          </div>

          <div
            className="mt-4 rounded p-3.5 text-xs leading-relaxed"
            style={{ backgroundColor: 'var(--bg-elevated)' }}
          >
            <Music className="inline h-3.5 w-3.5 mr-1" style={{ color: 'var(--accent-emerald)' }} />
            <strong>直通木谷高明社长专班成果：</strong>渡濑结月所属事务所「响（HiBiKi）」本就是武士道全资子公司！凭此委任金可合法定制 <strong>6 首全新个人单曲与器乐曲</strong>（含 CRYCHIC 时代清澈原声风、Ave Mujica 哥特交响风、吉他独奏曲），全部免版税向全球免费开放，并设立 $35M 官方奖金池委托全球 1,000 位顶级二创作者产出高质量手书、演奏与趣味梗视频。
          </div>
        </div>

        {/* 公益动画的医学、法务与核心粉丝口碑审查 */}
        <div className="dossier-panel rounded-lg p-5 sm:p-6 lg:col-span-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2">
              <HeartHandshake className="h-5 w-5" style={{ color: 'var(--accent-emerald)' }} />
              <span
                className="font-mono-ledger text-xs font-bold uppercase"
                style={{ color: 'var(--accent-emerald)' }}
              >
                MEDICAL & IP ETHICS AUDIT · PUBLIC WELFARE ANIMATION
              </span>
            </div>
            <h3 className="mt-1.5 text-lg font-bold sm:text-xl">
              关键纠偏：为什么公益动画绝不能直接写「精神分裂 / 多重人格」？
            </h3>
            <p
              className="mt-2 text-xs sm:text-sm leading-relaxed"
              style={{ color: 'var(--ink-secondary)' }}
            >
              以公益动画突破严苛地标（如城市天际线、市政广场屏）是极高明的破局思路！但在现实医学、版权委员会与核心粉圈三重审查下，<strong>直接将若叶睦绑定特定精神疾病名称会触发致命雷区</strong>：
            </p>

            <div className="mt-3 space-y-2.5 text-xs leading-relaxed">
              <div
                className="rounded p-3"
                style={{
                  backgroundColor: 'var(--accent-crimson-soft)',
                  borderLeft: '3px solid var(--accent-crimson)',
                }}
              >
                <strong style={{ color: 'var(--accent-crimson)' }}>
                  雷区一（临床精神医学常识红线）：
                </strong>
                医学上「精神分裂症（Schizophrenia）」与「解离性身份障碍（DID / 俗称多重人格）」及「孤独症谱系（ASD）」是截然不同的神经/精神机制。将三者混谈或将戏剧角色设定等同于临床病症，会遭全球精神医学学会与患者公益组织公开抗议下架。
              </div>

              <div
                className="rounded p-3"
                style={{
                  backgroundColor: 'var(--accent-crimson-soft)',
                  borderLeft: '3px solid var(--accent-crimson)',
                }}
              >
                <strong style={{ color: 'var(--accent-crimson)' }}>
                  雷区二（武士道监修否决与核心睦推反感）：
                </strong>
                官方创作中睦与 Mortis 的二元性承载着演艺世家压力与舞台戏剧隐喻。若在全球大屏上给角色贴上“精神疾病代言人”标签，不仅武士道法务 100% 一票否决，更会让深爱她的核心粉丝痛心觉得角色在全世界面前被“病理化贴标签”。
              </div>

              <div
                className="rounded p-3.5"
                style={{
                  backgroundColor: 'var(--accent-emerald-soft)',
                  borderLeft: '3px solid var(--accent-emerald)',
                }}
              >
                <strong style={{ color: 'var(--accent-emerald)' }}>
                  100% 通关高雅替代方案：《倾听沉默的声音 · 青少年心灵关怀与神经多样性接纳计划》
                </strong>
                <p className="mt-1" style={{ color: 'var(--ink-primary)' }}>
                  联合联合国儿童基金会（UNICEF）及各国心理援助热线，以<strong>「每个人心中都有一座安静的温室 · 看见不善言辞者的温柔」</strong>为主题制作无说教治愈公益短片。既 100% 拿满全球市政公益大屏准入绿灯，又温柔守护了若叶睦的角色尊严，令路人与死忠粉双双动容。
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
