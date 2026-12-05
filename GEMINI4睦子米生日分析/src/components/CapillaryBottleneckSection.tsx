import React from 'react';
import { Bus, PackageCheck, CarTaxiFront, Compass, AlertTriangle } from 'lucide-react';
import { CurrencyCode } from '../types/project';
import { formatMillionUSD } from '../utils/format';

interface CapillaryBottleneckSectionProps {
  currency: CurrencyCode;
}

export const CapillaryBottleneckSection: React.FC<
  CapillaryBottleneckSectionProps
> = ({ currency }) => {
  return (
    <section
      id="sec-capillary"
      className="scroll-mt-16 border-t py-14 sm:py-20"
      style={{ borderColor: 'var(--border-strong)' }}
    >
      <div className="mb-8">
        <div
          className="font-mono-ledger text-xs font-bold uppercase tracking-widest"
          style={{ color: 'var(--accent-gold)' }}
        >
          第四弦 D3 (146.83 Hz) · CAPILLARY TRANSIT & INDUSTRIAL CAPACITY DEADLOCK
        </div>
        <h2 className="mt-1 text-2xl font-bold sm:text-3xl">
          街巷毛细血管拉满：快递柜、出租车、热气球与「公交车衣物理死锁」
        </h2>
        <p
          className="mt-2 max-w-4xl text-sm leading-relaxed sm:text-base"
          style={{ color: 'var(--ink-secondary)' }}
        >
          当视线从百米地标降维至居民楼下的快递柜、街头穿梭的出租车与公交车时，决定上限的不再是银行账户余额，而是<strong>地球工业膜材日产量、夜间停保场物理面积与熟练贴膜技师人数</strong>。
        </p>
      </div>

      {/* 重点工程图解：为什么320万辆全球公交全贴车衣撞上了物理死锁？ */}
      <div className="dossier-panel-framed mb-8 rounded-lg p-5 sm:p-7">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b pb-3" style={{ borderColor: 'var(--border-hairline)' }}>
          <h3 className="flex items-center gap-2 text-lg font-bold sm:text-xl">
            <AlertTriangle className="h-5 w-5" style={{ color: 'var(--accent-crimson)' }} />
            硬核产能验算：全球 3.20 × 10<sup>6</sup> 辆公交全贴车衣的工时与保密悖论
          </h3>
          <span
            className="font-mono-ledger rounded px-2.5 py-1 text-xs font-bold"
            style={{
              backgroundColor: 'var(--accent-emerald-soft)',
              color: 'var(--accent-emerald)',
            }}
          >
            核定落地方案：全球 150 城 250,000 辆核心干线（{formatMillionUSD(1200, currency, { compact: true })}）
          </span>
        </div>

        {/* 四步瓶颈漏斗对比（桌面4列，手机单列纵向展开，文字全部 >= 12px） */}
        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div
            className="rounded-md p-4"
            style={{
              backgroundColor: 'var(--bg-elevated)',
              border: '1px solid var(--border-hairline)',
            }}
          >
            <div
              className="font-mono-ledger text-xs font-bold"
              style={{ color: 'var(--accent-crimson)' }}
            >
              STEP 01 · 膜材产能极限
            </div>
            <div className="font-mono-ledger mt-1.5 text-xl font-bold">
              1.76 × 10<sup>8</sup> m<sup>2</sup>
            </div>
            <p
              className="mt-2 text-xs leading-relaxed"
              style={{ color: 'var(--ink-secondary)' }}
            >
              全球约 320 万辆城市公交（仅中国约 68 万辆），单车需 55 m<sup>2</sup> 车规导气膜与车窗单透膜，全贴将瞬间抽干 3M / 艾利丹尼森全球近 6 个月总产能。
            </p>
          </div>

          <div
            className="rounded-md p-4"
            style={{
              backgroundColor: 'var(--bg-elevated)',
              border: '1px solid var(--border-hairline)',
            }}
          >
            <div
              className="font-mono-ledger text-xs font-bold"
              style={{ color: 'var(--accent-crimson)' }}
            >
              STEP 02 · 夜间窗口死锁
            </div>
            <div className="font-mono-ledger mt-1.5 text-xl font-bold">
              00:00 – 05:00
            </div>
            <p
              className="mt-2 text-xs leading-relaxed"
              style={{ color: 'var(--ink-secondary)' }}
            >
              城市公交白昼必须排班运营，仅能在夜间回场后的 5 小时窗口施工；单车精细覆膜需 2 名熟练技师耗时 7 小时（合计 14 工时/辆）。
            </p>
          </div>

          <div
            className="rounded-md p-4"
            style={{
              backgroundColor: 'var(--bg-elevated)',
              border: '1px solid var(--border-hairline)',
            }}
          >
            <div
              className="font-mono-ledger text-xs font-bold"
              style={{ color: 'var(--accent-crimson)' }}
            >
              STEP 03 · 全球技师缺口
            </div>
            <div className="font-mono-ledger mt-1.5 text-xl font-bold">
              缺口 11.8 倍
            </div>
            <p
              className="mt-2 text-xs leading-relaxed"
              style={{ color: 'var(--ink-secondary)' }}
            >
              若想在生日前 48h 突击贴完防泄密，需同时上岗 448 万名熟练贴膜工——但全球职业汽车贴膜技师总数不足 38 万人，砸再多钱也无法凭空变出熟练工。
            </p>
          </div>

          <div
            className="rounded-md p-4"
            style={{
              backgroundColor: 'var(--accent-emerald-soft)',
              border: '1px solid var(--accent-emerald)',
            }}
          >
            <div
              className="font-mono-ledger text-xs font-bold"
              style={{ color: 'var(--accent-emerald)' }}
            >
              STEP 04 · 双层叠贴破局法
            </div>
            <div
              className="font-mono-ledger mt-1.5 text-xl font-bold"
              style={{ color: 'var(--accent-emerald)' }}
            >
              250,000 辆干线
            </div>
            <p
              className="mt-2 text-xs leading-relaxed"
              style={{ color: 'var(--ink-primary)' }}
            >
              包断全球 150 大都市全部核心线路（伦敦红巴、香港叮叮车、北上广深/东京主干线）：提前14晚预贴无文字「翡翠藤蔓底膜」，零点前1晚快贴角色主幅！
            </p>
          </div>
        </div>
      </div>

      {/* 三大街头终端 + 中日热门圣地实体奇观（热气球与立幅） */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-7">
          {/* 快递柜 */}
          <div className="dossier-panel rounded-lg p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="flex items-center gap-2 text-base font-bold sm:text-lg">
                <PackageCheck className="h-5 w-5" style={{ color: 'var(--accent-emerald)' }} />
                全球 62 万组智能快递柜：社区最后一百米 100% 必看触点
              </h3>
              <span
                className="font-mono-ledger text-sm font-bold"
                style={{ color: 'var(--accent-emerald)' }}
              >
                {formatMillionUSD(246.3, currency, { compact: true })}
              </span>
            </div>
            <p
              className="mt-2 text-xs sm:text-sm leading-relaxed"
              style={{ color: 'var(--ink-secondary)' }}
            >
              据丰巢招股书披露，仅丰巢在中国即拥有 <strong>33.02 万组智能柜（覆盖 20.9 万个社区）</strong>；叠加快递驿站屏、欧洲 InPost（4.3万+组）、Amazon Hub 与日本 PUDO，全球共约 62 万块快递柜触控屏。买断全部待机画面、输入取件码交互页及 1.2 亿条微信/短信取件通知，并对一二线 15 万组核心柜体包贴整月「若叶温室柜衣」（按北上广深 ¥7,000–¥9,000/组/4周含撕膜清洁费精算）。
            </p>
          </div>

          {/* 出租车与网约车 */}
          <div className="dossier-panel rounded-lg p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="flex items-center gap-2 text-base font-bold sm:text-lg">
                <CarTaxiFront className="h-5 w-5" style={{ color: 'var(--accent-gold)' }} />
                全球 185 万辆出租车/网约车流动屏网 + 5,000 辆免费巡游痛车
              </h3>
              <span
                className="font-mono-ledger text-sm font-bold"
                style={{ color: 'var(--accent-emerald)' }}
              >
                {formatMillionUSD(198.3, currency, { compact: true })}
              </span>
            </div>
            <p
              className="mt-2 text-xs sm:text-sm leading-relaxed"
              style={{ color: 'var(--ink-secondary)' }}
            >
              买断中国 95 万辆出租车顶灯/后窗透明屏与 30 万块后排屏、纽约/芝加哥 Curb &amp; Firefly 高清车顶屏、东南亚 Grab 车载屏。<strong>关键属地合规适配：</strong>日本《道路交通法》严禁车顶安装高亮度动态视频屏防分散驾驶注意力，故在东京与大阪改为全包 <strong>70,000 辆皇冠/JPN TAXI 后排 Tokyo Prime 高清平板</strong>，并组建 5,000 辆伦敦黑车与东京痛出租免费接送打卡路人。
            </p>
          </div>

          {/* 公交车衣与痛电车 */}
          <div className="dossier-panel rounded-lg p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="flex items-center gap-2 text-base font-bold sm:text-lg">
                <Bus className="h-5 w-5" style={{ color: 'var(--accent-emerald)' }} />
                中日核心圣地：50 列全包痛地铁专列 + 30 座整栋商场痛楼
              </h3>
              <span
                className="font-mono-ledger text-sm font-bold"
                style={{ color: 'var(--accent-emerald)' }}
              >
                {formatMillionUSD(173.4, currency, { compact: true })}（含热气球）
              </span>
            </div>
            <p
              className="mt-2 text-xs sm:text-sm leading-relaxed"
              style={{ color: 'var(--ink-secondary)' }}
            >
              在 BanG Dream! 浓度最高的东京（JR山手线 AD Train 整列包车、池袋 PARCO、秋叶原 Radio 会馆巨幅、新宿地下通）与中国一二线（上海百联 ZX 造趣场、静安大悦城、美罗城球幕、广州北京路、成都天府红、深圳湾等）包下 30 座整栋「若叶睦温室与古典剧场双层痛楼」及 300 幅百米大厦防风网格立幅海报。
            </p>
          </div>
        </div>

        {/* 右侧：热气球与巨幅立幅视觉样张 + 空域说明 */}
        <div className="lg:col-span-5">
          <div className="dossier-panel h-full overflow-hidden rounded-lg flex flex-col justify-between">
            <div>
              <img
                src="./images/street-balloon-plaza.jpg"
                alt="冬日滨水文化广场升起定制翠绿暗金纹样热气球与建筑巨幅立幅示意图"
                className="block h-auto w-full object-cover"
                width={1100}
                height={733}
              />
              <div className="p-5">
                <div className="flex items-center gap-1.5">
                  <Compass className="h-4 w-4" style={{ color: 'var(--accent-gold)' }} />
                  <span
                    className="font-mono-ledger text-xs font-bold uppercase"
                    style={{ color: 'var(--accent-gold)' }}
                  >
                    120 TETHERED HOT-AIR BALLOONS · AIRSPACE COMPLIANCE
                  </span>
                </div>
                <h4 className="mt-1.5 text-base font-bold">
                  120 颗 28 米定制系留热气球的空域落地法
                </h4>
                <p
                  className="mt-2 text-xs leading-relaxed"
                  style={{ color: 'var(--ink-secondary)' }}
                >
                  热气球无法在东京皇居周边、北京五环内或上海陆家嘴航道直接自由飘飞（触犯航空防空管制）。合规且震撼的做法是定制 <strong>120 颗钢缆系留式（离地 30–50 米悬停）翠绿暗金刺绣纹热气球</strong>，部署于千叶幕张海滨、台场特批广场、横滨红砖仓库、苏州湾、武汉江滩、成都麓湖等合法低空景区，夜间内置燃烧器点亮如巨型翡翠灯笼。
                </p>
              </div>
            </div>
            <div
              className="border-t px-5 py-3 text-xs font-mono-ledger flex justify-between"
              style={{
                borderColor: 'var(--border-hairline)',
                backgroundColor: 'var(--bg-elevated)',
                color: 'var(--ink-muted)',
              }}
            >
              <span>单颗球皮定制+3天持证机组：$70,000</span>
              <span>120颗合计：$8.4M</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
