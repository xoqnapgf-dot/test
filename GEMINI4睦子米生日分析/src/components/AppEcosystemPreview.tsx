import React, { useState } from 'react';
import {
  Smartphone,
  Navigation,
  Gift,
  ShieldCheck,
  Volume2,
  Tv,
  Check,
  AlertCircle,
} from 'lucide-react';
import { CurrencyCode, PersonaMode } from '../types/project';
import { APP_ECOSYSTEM_MATRIX, MUTSUMI_VOICE_SAMPLES } from '../data/auditData';
import { formatMillionUSD, pluckSevenString } from '../utils/format';

interface AppEcosystemPreviewProps {
  currency: CurrencyCode;
  persona: PersonaMode;
  soundEnabled: boolean;
}

export const AppEcosystemPreview: React.FC<AppEcosystemPreviewProps> = ({
  currency,
  persona,
  soundEnabled,
}) => {
  const [activeTab, setActiveTab] = useState<'VOICE_PACK' | 'PERK_LOTTERY'>(
    'VOICE_PACK'
  );
  const [voicePersona, setVoicePersona] = useState<'mutsumi' | 'mortis'>(
    'mutsumi'
  );
  const [selectedVoiceIdx, setSelectedVoiceIdx] = useState<number>(0);
  const [lotteryState, setLotteryState] = useState<
    'IDLE' | 'WON_MEAL' | 'WON_VIP'
  >('WON_MEAL');

  const currentSample = MUTSUMI_VOICE_SAMPLES[selectedVoiceIdx];

  const handlePlayCue = (idx: number) => {
    setSelectedVoiceIdx(idx);
    // 播放清亮吉他提示弦音（即便顶部静音，用户主动点试听提示音也尊重全局开关或轻声反馈）
    const freqs = [196.0, 246.94, 329.63, 146.83, 220.0];
    pluckSevenString(
      freqs[idx % freqs.length],
      voicePersona === 'mortis',
      soundEnabled || true
    );
  };

  const triggerSimulatedDraw = () => {
    pluckSevenString(293.66, persona === 'nocturne', soundEnabled);
    setLotteryState((prev) =>
      prev === 'WON_MEAL' ? 'WON_VIP' : 'WON_MEAL'
    );
  };

  return (
    <section
      id="sec-apps"
      className="scroll-mt-16 border-t py-14 sm:py-20"
      style={{ borderColor: 'var(--border-strong)' }}
    >
      <div className="mb-8">
        <div
          className="font-mono-ledger text-xs font-bold uppercase tracking-widest"
          style={{ color: 'var(--accent-gold)' }}
        >
          第三弦 G3 (196.00 Hz) · GLOBAL APP TAKEOVER, CLOUD UI SKINS & GOODWILL POOL
        </div>
        <h2 className="mt-1 text-2xl font-bold sm:text-3xl">
          全球软件霸屏、「砸钱改 UI」的真实技术路径与{' '}
          <span style={{ color: 'var(--accent-emerald)' }}>
            {formatMillionUSD(1119.4, currency, { compact: true })}
          </span>{' '}
          路人免单护城河
        </h2>
        <p
          className="mt-2 max-w-4xl text-sm leading-relaxed sm:text-base"
          style={{ color: 'var(--ink-secondary)' }}
        >
          强制占据全球网民手机屏幕 72 小时是一把双刃剑：若只有铺天盖地的开屏，非二次元用户在第 18 小时就会陷入暴躁投诉。唯有以<strong>「60大App云端克制美学换肤 + 7,500万单真实出行外卖随机免单 + 永久免费渡濑结月真人实录导航包」</strong>组成组合拳，才能让全地球路人真心实意跟着一起过节。
        </p>
      </div>

      {/* 上半部分：左为App技术与政策边界精算，右为交互式导航语音包 & 免单弹窗真机预览台 */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* 左栏：iOS图标限制破局 + 防薅羊毛免单风控四铁律 + 综艺直播合规 */}
        <div className="space-y-4 lg:col-span-6">
          <div className="dossier-panel rounded-lg p-5">
            <h3 className="flex items-center gap-2 text-base font-bold sm:text-lg">
              <Smartphone className="h-5 w-5" style={{ color: 'var(--accent-emerald)' }} />
              “砸钱让 App 改图标和 UI”：苹果审核红线与云端热换肤破局
            </h3>
            <p
              className="mt-2 text-xs sm:text-sm leading-relaxed"
              style={{ color: 'var(--ink-secondary)' }}
            >
              <strong>不可动摇的技术红线：</strong>Apple《App Store 审核指南》第 4.3 与 2.3.8 条规定，第三方 App 更换手机桌面主图标必须重新提交二进制安装包过审（或预埋 Alternate Icon 且每次切换强制弹出系统级确认框），全球大厂绝不可能为 3 天外部生贺冒险重新发版。
            </p>
            <p
              className="mt-2 text-xs sm:text-sm leading-relaxed"
              style={{ color: 'var(--ink-primary)' }}
            >
              <strong>用钱直通的完美方案（{formatMillionUSD(380, currency, { compact: true })} 买断 60 家大厂研发排期）：</strong>
              直接调用淘宝、美团、滴滴、B站、网易云、高德、LINE、Uber 等内置的<strong>「春节/双11云端动态皮肤引擎（Server-Driven UI Skin）」</strong>！无需发版过审，零点准时把 App 内顶栏、底部 Tab 图标、地图骑手/网约车 3D 车标、点赞粒子动效一键热切换为「若叶森绿 × 七弦暗金」限定界面。
            </p>
          </div>

          <div className="dossier-panel rounded-lg p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="flex items-center gap-2 text-base font-bold sm:text-lg">
                <ShieldCheck className="h-5 w-5" style={{ color: 'var(--accent-gold)' }} />
                防黑产、防空跑：7,500 万单免单与 8,000 万 VIP 风控四铁律
              </h3>
              <span
                className="font-mono-ledger text-xs font-bold"
                style={{ color: 'var(--accent-emerald)' }}
              >
                预算池：{formatMillionUSD(1119.4, currency, { compact: true })}
              </span>
            </div>
            <ul
              className="mt-3 space-y-2 text-xs leading-relaxed"
              style={{ color: 'var(--ink-secondary)' }}
            >
              <li>
                <strong style={{ color: 'var(--ink-primary)' }}>1. 完单后置开奖（杜绝恶意下单退单与司机原地刷单）：</strong>
                下单时绝不承诺必免；仅当外卖<strong>骑手拍照送达签收</strong>或网约车<strong>GPS真实轨迹到达终点结账后</strong>，系统以 <strong>10% 黄金惊喜概率</strong>实时返还实付金额。
              </li>
              <li>
                <strong style={{ color: 'var(--ink-primary)' }}>2. 单笔封顶与频次熔断（防止天价代购套现）：</strong>
                外卖单笔最高免单 $15（国内封顶 ¥50），打车单笔最高免单 $20（国内封顶 ¥60）；同一实名身份证/设备指纹+历史活跃满 90 天老号在 72h 内每品类限中 1 次。
              </li>
              <li>
                <strong style={{ color: 'var(--ink-primary)' }}>3. 8,000 万份流媒体月卡盲盒：</strong>
                未抽中现金免单者，额外享有 20% 概率掉落 B站大会员 / 网易云黑胶 / Spotify / YouTube Premium 1个月兑换权（大宗集采均价 $3.2/份）。
              </li>
              <li>
                <strong style={{ color: 'var(--ink-primary)' }}>4. 偶然所得税由出资人兜底代缴：</strong>
                预留 $63.4M 专项清算与代扣税款，确保中奖路人实拿 100% 免单额，零绑卡套路、零关注任务。
              </li>
            </ul>
          </div>

          <div className="dossier-panel rounded-lg p-5">
            <h3 className="flex items-center gap-2 text-base font-bold sm:text-lg">
              <Tv className="h-5 w-5" style={{ color: 'var(--accent-emerald)' }} />
              全球 200 档综艺与 5,000 主播提及：纯庆生也要守「反隐性广告法」
            </h3>
            <p
              className="mt-2 text-xs leading-relaxed"
              style={{ color: 'var(--ink-secondary)' }}
            >
              即便不推销任何周边、不求观众去看《Ave Mujica》，只要主播或综艺收受了经费口播“祝若叶睦生日快乐”，在美国 FTC 指南、日本 2023 年生效之《景品表示法·ステマ规制》及中国《广告法》下均须标注 <code>#特约生贺</code>。大大方方挂出<strong>「个人单推庆生特约 · 无任何商业带货」</strong>角标，反而令全球观众倍感纯粹与震撼（预算 {formatMillionUSD(145, currency, { compact: true })}）。
            </p>
          </div>
        </div>

        {/* 右栏：交互式「渡濑结月双声线导航语音包 & 路人免单收据」模拟器 */}
        <div className="dossier-panel-framed rounded-lg p-5 sm:p-6 lg:col-span-6 flex flex-col justify-between">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 border-b pb-3" style={{ borderColor: 'var(--border-hairline)' }}>
              <div className="flex gap-1.5">
                <button
                  type="button"
                  onClick={() => setActiveTab('VOICE_PACK')}
                  className="flex items-center gap-1.5 rounded px-3 py-1.5 text-xs font-bold cursor-pointer"
                  style={{
                    backgroundColor:
                      activeTab === 'VOICE_PACK'
                        ? 'var(--accent-emerald)'
                        : 'var(--bg-elevated)',
                    color:
                      activeTab === 'VOICE_PACK'
                        ? '#faf9f4'
                        : 'var(--ink-secondary)',
                  }}
                >
                  <Navigation className="h-3.5 w-3.5" />
                  免费CV导航语音包试听台
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('PERK_LOTTERY')}
                  className="flex items-center gap-1.5 rounded px-3 py-1.5 text-xs font-bold cursor-pointer"
                  style={{
                    backgroundColor:
                      activeTab === 'PERK_LOTTERY'
                        ? 'var(--accent-gold)'
                        : 'var(--bg-elevated)',
                    color:
                      activeTab === 'PERK_LOTTERY'
                        ? '#0a100d'
                        : 'var(--ink-secondary)',
                  }}
                >
                  <Gift className="h-3.5 w-3.5" />
                  路人免单弹窗真机预览
                </button>
              </div>
              <span
                className="font-mono-ledger text-xs"
                style={{ color: 'var(--ink-muted)' }}
              >
                CV: 渡濑结月 · 1,800句全真录
              </span>
            </div>

            {activeTab === 'VOICE_PACK' ? (
              <div className="mt-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-xs" style={{ color: 'var(--ink-secondary)' }}>
                    吸取 2025 某热门电影语音包“部分道路词用AI拼接遭差评”教训，斥资{' '}
                    <strong>{formatMillionUSD(42.5, currency, { compact: true })}</strong>{' '}
                    由渡濑结月进棚实录全部 1,800 条路况，买断高德/百度/Waze/MAPLUS 原本 ¥8.8–¥99 收费墙，全人类永久免费领：
                  </p>
                </div>

                {/* 声线切换：寡言睦 vs 剧场 Mortis */}
                <div className="mt-3 flex gap-2">
                  <button
                    type="button"
                    onClick={() => setVoicePersona('mutsumi')}
                    className="flex-1 rounded py-2 px-3 text-xs font-bold cursor-pointer transition-colors"
                    style={{
                      backgroundColor:
                        voicePersona === 'mutsumi'
                          ? 'var(--accent-emerald-soft)'
                          : 'var(--bg-elevated)',
                      color:
                        voicePersona === 'mutsumi'
                          ? 'var(--accent-emerald)'
                          : 'var(--ink-secondary)',
                      border:
                        voicePersona === 'mutsumi'
                          ? '1px solid var(--accent-emerald)'
                          : '1px solid var(--border-hairline)',
                    }}
                  >
                    声线 A：若叶睦（安静寡言 · 日常治愈）
                  </button>
                  <button
                    type="button"
                    onClick={() => setVoicePersona('mortis')}
                    className="flex-1 rounded py-2 px-3 text-xs font-bold cursor-pointer transition-colors"
                    style={{
                      backgroundColor:
                        voicePersona === 'mortis'
                          ? 'var(--accent-gold-soft)'
                          : 'var(--bg-elevated)',
                      color:
                        voicePersona === 'mortis'
                          ? 'var(--accent-gold)'
                          : 'var(--ink-secondary)',
                      border:
                        voicePersona === 'mortis'
                          ? '1px solid var(--accent-gold)'
                          : '1px solid var(--border-hairline)',
                    }}
                  >
                    声线 B：Mortis（古典戏剧 · 优雅护航）
                  </button>
                </div>

                {/* 5大真实驾驶场景选择 */}
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {MUTSUMI_VOICE_SAMPLES.map((s, idx) => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => handlePlayCue(idx)}
                      className="rounded px-2.5 py-1 text-xs font-semibold cursor-pointer"
                      style={{
                        backgroundColor:
                          selectedVoiceIdx === idx
                            ? 'var(--ink-primary)'
                            : 'var(--bg-elevated)',
                        color:
                          selectedVoiceIdx === idx
                            ? 'var(--bg-paper)'
                            : 'var(--ink-secondary)',
                      }}
                    >
                      {s.scenario}
                    </button>
                  ))}
                </div>

                {/* 语音台词展示盒 */}
                <div
                  className="mt-3.5 rounded-md p-4"
                  style={{
                    backgroundColor: 'var(--bg-elevated)',
                    border: '1px solid var(--border-strong)',
                  }}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className="font-mono-ledger text-xs font-bold"
                      style={{ color: 'var(--accent-gold)' }}
                    >
                      触发条件：{currentSample.triggerCondition}
                    </span>
                    <button
                      type="button"
                      onClick={() => handlePlayCue(selectedVoiceIdx)}
                      className="inline-flex items-center gap-1 rounded px-2 py-1 text-xs font-bold cursor-pointer"
                      style={{
                        backgroundColor: 'var(--accent-emerald-soft)',
                        color: 'var(--accent-emerald)',
                      }}
                    >
                      <Volume2 className="h-3.5 w-3.5" />
                      试听前奏泛音
                    </button>
                  </div>

                  <blockquote
                    className="mt-3 border-l-2 pl-3 text-sm font-bold leading-relaxed"
                    style={{ borderColor: 'var(--accent-emerald)' }}
                  >
                    <div>
                      「
                      {voicePersona === 'mutsumi'
                        ? currentSample.mutsumiJP
                        : currentSample.mortisJP}
                      」
                    </div>
                    <div
                      className="mt-1.5 text-sm font-normal"
                      style={{ color: 'var(--ink-secondary)' }}
                    >
                      译：
                      {voicePersona === 'mutsumi'
                        ? currentSample.mutsumiCN
                        : currentSample.mortisCN}
                    </div>
                  </blockquote>

                  <div
                    className="mt-3 pt-2 border-t text-xs"
                    style={{
                      borderColor: 'var(--border-hairline)',
                      color: 'var(--ink-muted)',
                    }}
                  >
                    音响监督备注：{currentSample.acousticNote}
                  </div>
                </div>
              </div>
            ) : (
              /* 路人免单完单收据模拟界面 */
              <div className="mt-4">
                <p className="text-xs leading-relaxed" style={{ color: 'var(--ink-secondary)' }}>
                  以下为非粉丝普通市民在 1 月 13–15 日点完外卖或打车到达目的地后看到的真实免单界面——<strong>零强制跳转、零推销话术，用真金白银把路人烦躁感转化为全网祝福</strong>：
                </p>

                <div
                  className="mx-auto mt-4 max-w-sm rounded-lg p-5"
                  style={{
                    backgroundColor: 'var(--bg-elevated)',
                    border: '1.5px solid var(--accent-gold)',
                  }}
                >
                  <div className="flex items-center justify-between text-xs font-mono-ledger">
                    <span style={{ color: 'var(--accent-emerald)' }}>
                      ● 订单已送达 · 实名GPS风控核验通过
                    </span>
                    <span>01.14 12:18</span>
                  </div>

                  {lotteryState === 'WON_MEAL' ? (
                    <>
                      <div className="mt-3 text-base font-bold">
                        今日这餐，由「若叶睦生日特别礼遇」为您免单
                      </div>
                      <div
                        className="font-mono-ledger my-3 rounded p-3 text-center"
                        style={{ backgroundColor: 'var(--bg-paper)' }}
                      >
                        <div className="text-xs" style={{ color: 'var(--ink-muted)' }}>
                          原路全额退回实付账款（含个税已代缴）
                        </div>
                        <div
                          className="mt-1 text-2xl font-bold"
                          style={{ color: 'var(--accent-emerald)' }}
                        >
                          - ¥ 46.80（已免单）
                        </div>
                      </div>
                      <p
                        className="text-xs leading-relaxed"
                        style={{ color: 'var(--ink-secondary)' }}
                      >
                        “今天是吉他手若叶睦（1月14日）的生日。无需转发或下载任何软件，愿您在冬日里好好吃饭，拥有安静温暖的一天。”
                      </p>
                    </>
                  ) : (
                    <>
                      <div className="mt-3 text-base font-bold">
                        行程已结束 · 恭喜抽中「打车免单 + 音乐黑胶月卡」
                      </div>
                      <div
                        className="font-mono-ledger my-3 rounded p-3 text-center"
                        style={{ backgroundColor: 'var(--bg-paper)' }}
                      >
                        <div className="text-xs" style={{ color: 'var(--ink-muted)' }}>
                          行程车费直免 + 1个月流媒体VIP直充到账
                        </div>
                        <div
                          className="mt-1 text-2xl font-bold"
                          style={{ color: 'var(--accent-gold)' }}
                        >
                          - ¥ 52.00 + VIP×1月
                        </div>
                      </div>
                      <p
                        className="text-xs leading-relaxed"
                        style={{ color: 'var(--ink-secondary)' }}
                      >
                        “感谢与若叶睦共度 01.14 庆生时刻。免费导航语音包已在地图端开放永久领取，祝您一路平安。”
                      </p>
                    </>
                  )}

                  <button
                    type="button"
                    onClick={triggerSimulatedDraw}
                    className="mt-4 w-full rounded py-2 text-xs font-bold cursor-pointer transition-opacity hover:opacity-90"
                    style={{
                      backgroundColor: 'var(--accent-emerald)',
                      color: '#faf9f4',
                    }}
                  >
                    切换预览另一类免单盲盒（外卖免单 ⇄ 打车+VIP）
                  </button>
                </div>
              </div>
            )}
          </div>

          <div
            className="mt-4 border-t pt-3 text-xs flex flex-wrap justify-between gap-2"
            style={{
              borderColor: 'var(--border-hairline)',
              color: 'var(--ink-muted)',
            }}
          >
            <span>语音包录制规格：96kHz / 24-bit 棚录母带</span>
            <span>防刷拦截率目标：99.4% 真实自然人触达</span>
          </div>
        </div>
      </div>

      {/* 下半部分：全球超级App矩阵准入与改造全景表 */}
      <div className="dossier-panel mt-8 rounded-lg p-5 sm:p-7">
        <h3 className="text-lg font-bold sm:text-xl">
          全球主流软件生态 72h 买断与定制能力核查表
        </h3>
        <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2">
          {APP_ECOSYSTEM_MATRIX.map((app) => (
            <div
              key={app.platform}
              className="rounded-md p-4"
              style={{
                backgroundColor: 'var(--bg-elevated)',
                border: '1px solid var(--border-hairline)',
              }}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="flex items-center gap-1.5 text-sm font-bold">
                  {app.statusType === 'full' ? (
                    <Check className="h-4 w-4 shrink-0" style={{ color: 'var(--accent-emerald)' }} />
                  ) : (
                    <AlertCircle className="h-4 w-4 shrink-0" style={{ color: 'var(--accent-gold)' }} />
                  )}
                  {app.platform}
                </span>
                <span
                  className="font-mono-ledger text-xs font-bold"
                  style={{ color: 'var(--accent-emerald)' }}
                >
                  {formatMillionUSD(app.cost3DayM, currency, { compact: true })}
                </span>
              </div>
              <div
                className="mt-2 space-y-1 text-xs leading-relaxed"
                style={{ color: 'var(--ink-secondary)' }}
              >
                <div>
                  <strong>开屏与热榜：</strong>
                  {app.splashStatus}
                </div>
                <div>
                  <strong>图标与UI皮肤：</strong>
                  {app.uiSkinStatus}
                </div>
                <div>
                  <strong>路人免单/福利：</strong>
                  {app.perkIntegration}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
