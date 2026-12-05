import React, { useState } from 'react';
import {
  Building2,
  Zap,
  Lock,
  Sparkles,
  X,
  ArrowRight,
  RotateCcw,
  CheckCircle2,
} from 'lucide-react';
import { soundEngine } from '../utils/soundEngine';

export type LabTabId = 'hilbert' | 'zeno' | 'cantor' | 'banach';

interface TransfiniteLabsModalProps {
  isOpen: boolean;
  initialTab?: LabTabId;
  onClose: () => void;
}

const PI_MNEMONIC_WORDS = [
  { word: 'How', digit: 3 },
  { word: 'I', digit: 1 },
  { word: 'need', digit: 4 },
  { word: 'a', digit: 1 },
  { word: 'drink', digit: 5 },
  { word: 'alcoholic', digit: 9 },
  { word: 'of', digit: 2 },
  { word: 'course', digit: 6 },
  { word: 'after', digit: 5 },
  { word: 'the', digit: 3 },
  { word: 'heavy', digit: 5 },
  { word: 'lectures', digit: 8 },
  { word: 'involving', digit: 9 },
  { word: 'quantum', digit: 7 },
  { word: 'mechanics', digit: 9 },
];

export const TransfiniteLabsModal: React.FC<TransfiniteLabsModalProps> = ({
  isOpen,
  initialTab = 'hilbert',
  onClose,
}) => {
  const [activeTab, setActiveTab] = useState<LabTabId>(initialTab);

  // Lab 1: Hilbert's Hotel State
  const [hotelMode, setHotelMode] = useState<'initial' | 'plusOne' | 'infiniteSpheres' | 'primeCoaches'>('initial');
  const [inspectFloor, setInspectFloor] = useState<number>(1);

  // Lab 2: Zeno's 4-Hour Speed-Up State
  const [zenoStep, setZenoStep] = useState<number>(6);

  // Lab 3: Cantor's π-Safe Lock State
  const [dialedCount, setDialedCount] = useState<number>(5);
  const [isSpeedUpUnlocked, setIsSpeedUpUnlocked] = useState<boolean>(false);

  // Lab 4: Banach-Tarski Bloogs State
  const [bloogBalls, setBloogBalls] = useState<number>(1);
  const [btStage, setBtStage] = useState<'condensed' | 'decomposed' | 'tetrahedron'>('condensed');

  React.useEffect(() => {
    if (initialTab) setActiveTab(initialTab);
  }, [initialTab]);

  if (!isOpen) return null;

  // Hilbert's Hotel floor height math: total height = 200 ft, each floor takes 1/20 of remaining height
  const floorHeightFeet = 200 * (1 / 20) * Math.pow(19 / 20, inspectFloor - 1);
  const floorHeightInches = floorHeightFeet * 12;
  const remainingRoofHeight = 200 * Math.pow(19 / 20, inspectFloor);

  // Zeno math
  const elapsedHours = 4 * (1 - Math.pow(0.5, zenoStep));
  const remainingHours = 4 * Math.pow(0.5, zenoStep);
  const velocityMultiplier = Math.pow(2, zenoStep);
  const blueShiftProgress = Math.min(1, zenoStep / 16);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 md:p-6 bg-black/80 backdrop-blur-md animate-fadeIn">
      <div
        className="relative w-full max-w-5xl max-h-[90vh] flex flex-col rounded-2xl border border-amber-400/40 bg-slate-950/95 text-slate-100 shadow-[0_0_70px_rgba(251,191,36,0.22)] overflow-hidden"
        style={{
          backgroundImage: `linear-gradient(to bottom, rgba(7, 10, 20, 0.92), rgba(5, 7, 15, 0.97)), url('./images/parchment-brass-bg.jpg')`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        }}
      >
        {/* Top Brass Header Bar */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-amber-500/30 bg-slate-950/80">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-amber-400/15 border border-amber-300/40 flex items-center justify-center text-amber-300">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <div className="text-[11px] font-mono uppercase tracking-widest text-amber-300/80">
                TRANSFINITE THOUGHT EXPERIMENTS · 超限数学交互实验室
              </div>
              <h2 className="text-lg md:text-xl font-bold tracking-wide text-white">
                《White Light》四大超限物理与集合论模拟器
              </h2>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              soundEngine.playMechanicalClick(620);
              onClose();
            }}
            className="p-2 rounded-lg border border-slate-700 bg-slate-900/80 text-slate-300 hover:text-white hover:border-amber-400 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* 4 Lab Selector Tabs */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-2 p-3 bg-slate-900/70 border-b border-slate-800">
          {[
            {
              id: 'hilbert' as LabTabId,
              icon: Building2,
              title: '希尔伯特无限旅馆',
              sub: 'Ch.9/11 · ℵ₀ + ℵ₀ = ℵ₀',
            },
            {
              id: 'zeno' as LabTabId,
              icon: Zap,
              title: '芝诺四小时超任务',
              sub: 'Ch.8 · v → ∞ 白光频移',
            },
            {
              id: 'cantor' as LabTabId,
              icon: Lock,
              title: 'π 穿界锁与连续统',
              sub: 'Ch.14/15 · 3.14159… 密钥',
            },
            {
              id: 'banach' as LabTabId,
              icon: Sparkles,
              title: '巴拿赫-塔斯基分球',
              sub: 'Ch.25/26 · S² ≅ 2S² 超物质',
            },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  soundEngine.playMechanicalClick(840);
                  setActiveTab(tab.id);
                }}
                className={`flex items-center gap-2.5 p-2.5 rounded-xl border text-left transition-all ${
                  active
                    ? 'bg-amber-500/20 border-amber-300 text-amber-100 shadow-[0_0_20px_rgba(251,191,36,0.25)]'
                    : 'bg-slate-950/60 border-slate-800 text-slate-400 hover:border-slate-600 hover:text-slate-200'
                }`}
              >
                <Icon className={`w-4 h-4 shrink-0 ${active ? 'text-amber-300' : 'text-slate-400'}`} />
                <div className="min-w-0">
                  <div className="text-xs font-semibold truncate">{tab.title}</div>
                  <div className="text-[10px] font-mono opacity-80 truncate">{tab.sub}</div>
                </div>
              </button>
            );
          })}
        </div>

        {/* Lab Body Content */}
        <div className="flex-1 overflow-y-auto p-5 space-y-5">
          {/* =============================================================== */}
          {/* LAB 1: HILBERT'S GRAND HOTEL PARADOX                            */}
          {/* =============================================================== */}
          {activeTab === 'hilbert' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
              <div className="lg:col-span-7 space-y-4">
                <div className="p-4 rounded-xl bg-slate-900/80 border border-amber-500/25">
                  <div className="text-xs font-mono uppercase text-amber-300 mb-1">
                    CHAPTER 9 & 11 · 客房双射调度（BIJECTION SHIFT）
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed mb-3">
                    希尔伯特大旅馆拥有可数无穷（ℵ₀）间已住满的客房。点击下方调度指令，观察前台如何不驱逐任何老住客，为单身抵达的 Felix Rayman 或无穷多个“微笑黄球（Grinning Spheres）”腾出房间：
                  </p>
                  <div className="flex flex-wrap gap-2 mb-4">
                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.playHarmonicChime(440);
                        setHotelMode('initial');
                      }}
                      className={`px-3 py-1.5 rounded-lg text-xs font-mono border transition ${
                        hotelMode === 'initial'
                          ? 'bg-amber-400 text-slate-950 border-amber-300 font-bold'
                          : 'bg-slate-950 border-slate-700 text-slate-300'
                      }`}
                    >
                      初始满房态 (n → n)
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.playHarmonicChime(528);
                        setHotelMode('plusOne');
                      }}
                      className={`px-3 py-1.5 rounded-lg text-xs font-mono border transition ${
                        hotelMode === 'plusOne'
                          ? 'bg-emerald-400 text-slate-950 border-emerald-300 font-bold'
                          : 'bg-slate-950 border-slate-700 text-slate-300'
                      }`}
                    >
                      +1 Felix 入住 (n → n+1)
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.playHarmonicChime(660);
                        setHotelMode('infiniteSpheres');
                      }}
                      className={`px-3 py-1.5 rounded-lg text-xs font-mono border transition ${
                        hotelMode === 'infiniteSpheres'
                          ? 'bg-amber-300 text-slate-950 border-amber-200 font-bold'
                          : 'bg-slate-950 border-slate-700 text-slate-300'
                      }`}
                    >
                      +ℵ₀ 微笑黄球入住 (n → 2n)
                    </button>
                  </div>

                  {/* Visual Room Matrix (Rooms 1 to 10) */}
                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
                    {Array.from({ length: 10 }, (_, idx) => {
                      const roomNum = idx + 1;
                      let occupant = `老住客 #${roomNum}`;
                      let formula = `Room ${roomNum}`;
                      let badgeStyle = 'border-slate-700 bg-slate-950/90 text-slate-200';

                      if (hotelMode === 'plusOne') {
                        if (roomNum === 1) {
                          occupant = '★ Felix Rayman';
                          formula = 'Newcomer → R1';
                          badgeStyle =
                            'border-emerald-400 bg-emerald-950/70 text-emerald-200 shadow-[0_0_15px_rgba(52,211,153,0.3)]';
                        } else {
                          occupant = `老住客 #${roomNum - 1}`;
                          formula = `R${roomNum - 1} → R${roomNum}`;
                        }
                      } else if (hotelMode === 'infiniteSpheres') {
                        if (roomNum % 2 === 1) {
                          const sphereIdx = (roomNum + 1) / 2;
                          occupant = `☻ 微笑黄球 #${sphereIdx}`;
                          formula = `Sphere #${sphereIdx} → 2k-1`;
                          badgeStyle =
                            'border-amber-400 bg-amber-950/60 text-amber-200 shadow-[0_0_12px_rgba(251,191,36,0.25)]';
                        } else {
                          const oldIdx = roomNum / 2;
                          occupant = `老住客 #${oldIdx}`;
                          formula = `R${oldIdx} → R${roomNum} (2n)`;
                        }
                      }

                      return (
                        <div
                          key={roomNum}
                          className={`p-2.5 rounded-lg border transition-all ${badgeStyle}`}
                        >
                          <div className="flex items-center justify-between text-[10px] font-mono opacity-75 mb-1">
                            <span>ROOM {roomNum}</span>
                            <span>{formula}</span>
                          </div>
                          <div className="text-xs font-semibold truncate">{occupant}</div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Right Column: 200-Foot Zeno Floor Compression Inspector */}
              <div className="lg:col-span-5 p-4 rounded-xl bg-slate-900/80 border border-amber-500/25 flex flex-col justify-between space-y-4">
                <div>
                  <div className="text-xs font-mono uppercase text-amber-300 mb-1">
                    ARCHITECTURAL GEOMETRY · 200英尺无屋顶压缩大楼
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed mb-3">
                    原著第9章设定：希尔伯特旅馆总高仅 200 英尺，却容纳了 ℵ₀ 层楼。奥秘在于每一层楼仅占用上方剩余高度的 <code className="text-amber-300">1/20</code>，永远留有 <code className="text-amber-300">19/20</code> 的余量给更高楼层，因此永远不需要屋顶！
                  </p>
                  <label className="block text-xs font-mono text-amber-200 mb-2">
                    拖动虾形电梯检视第 N 层楼 (Floor N = {inspectFloor}):
                  </label>
                  <input
                    type="range"
                    min={1}
                    max={60}
                    value={inspectFloor}
                    onChange={(e) => {
                      soundEngine.playMechanicalClick(400 + Number(e.target.value) * 12);
                      setInspectFloor(Number(e.target.value));
                    }}
                    className="w-full accent-amber-400 cursor-pointer"
                  />
                </div>

                <div className="space-y-2 font-mono text-xs bg-slate-950/90 p-3.5 rounded-lg border border-slate-800">
                  <div className="flex justify-between">
                    <span className="text-slate-400">当前检视楼层:</span>
                    <span className="text-amber-300 font-bold">第 {inspectFloor} 层</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">外部物理层高 h_n:</span>
                    <span className="text-emerald-300">
                      {floorHeightFeet.toFixed(3)} ft ({floorHeightInches.toFixed(2)} in)
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">距离200ft顶端剩余空间:</span>
                    <span className="text-sky-300">{remainingRoofHeight.toFixed(3)} ft</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">爱因斯坦纵向相对论内部层高:</span>
                    <span className="text-white font-semibold">10.00 ft (恒定舒适)</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* =============================================================== */}
          {/* LAB 2: ZENO'S 4-HOUR SPEED-UP RELATIVISTIC TUNNEL               */}
          {/* =============================================================== */}
          {activeTab === 'zeno' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
              <div className="lg:col-span-7 space-y-4 p-4 rounded-xl bg-slate-900/80 border border-sky-400/30">
                <div className="text-xs font-mono uppercase text-sky-300">
                  CHAPTER 8 · 跨越阿列夫零英里的四小时芝诺加速法
                </div>
                <p className="text-xs text-slate-300 leading-relaxed">
                  Cimön 距离地球有 <code className="text-sky-300">ℵ₀ 英里</code>。任何恒定速度都无法在有限时间内抵达。Felix 将 4 小时拆分为无穷个折半区间（2h + 1h + 1/2h + 1/4h + … = 4h），在每一步将星体飞行速度翻倍，从而使每个半区间飞过的距离恒定并累加至无穷大！
                </p>

                <div>
                  <label className="block text-xs font-mono text-sky-200 mb-2">
                    加速迭代阶数 Step k = {zenoStep} (趋向 ℵ₀ 极限):
                  </label>
                  <input
                    type="range"
                    min={1}
                    max={18}
                    value={zenoStep}
                    onChange={(e) => {
                      const val = Number(e.target.value);
                      soundEngine.playMechanicalClick(350 + val * 45);
                      setZenoStep(val);
                    }}
                    className="w-full accent-sky-400 cursor-pointer"
                  />
                </div>

                {/* Relativistic Blue-Shift Spectrum Visualizer Bar */}
                <div className="p-4 rounded-xl border border-slate-700 bg-slate-950 relative overflow-hidden">
                  <div
                    className="h-14 rounded-lg transition-all duration-300 flex items-center justify-center font-mono text-xs font-bold tracking-widest uppercase shadow-inner"
                    style={{
                      background: `linear-gradient(90deg, #10b981 0%, #38bdf8 ${Math.max(
                        20,
                        100 - blueShiftProgress * 70
                      )}%, #ffffff 100%)`,
                      color: blueShiftProgress > 0.6 ? '#020617' : '#ffffff',
                      boxShadow: `0 0 ${12 + blueShiftProgress * 40}px rgba(255,255,255,${
                        0.25 + blueShiftProgress * 0.7
                      })`,
                    }}
                  >
                    {zenoStep < 14
                      ? `RELATIVISTIC DOPPLER BLUE-SHIFT · STEP ${zenoStep}`
                      : '★ WHITE LIGHT SINGULARITY REACHED (v → ∞) ★'}
                  </div>
                </div>
              </div>

              <div className="lg:col-span-5 p-4 rounded-xl bg-slate-900/80 border border-sky-400/30 space-y-3 font-mono text-xs">
                <div className="text-sky-300 uppercase font-semibold">实时运动学遥测 (KINEMATICS)</div>
                <div className="flex justify-between py-1.5 border-b border-slate-800">
                  <span className="text-slate-400">已耗时 T_k:</span>
                  <span className="text-white">{elapsedHours.toFixed(6)} Hours</span>
                </div>
                <div className="flex justify-between py-1.5 border-b border-slate-800">
                  <span className="text-slate-400">距满4小时剩余:</span>
                  <span className="text-amber-300">{remainingHours.toFixed(6)} Hours</span>
                </div>
                <div className="flex justify-between py-1.5 border-b border-slate-800">
                  <span className="text-slate-400">瞬时速度倍率 (2^k):</span>
                  <span className="text-emerald-300">{velocityMultiplier.toLocaleString()} × v₀</span>
                </div>
                <div className="flex justify-between py-1.5 border-b border-slate-800">
                  <span className="text-slate-400">星体形态相变:</span>
                  <span className="text-sky-200">
                    {zenoStep < 6
                      ? '翠绿星体 (Astral Blob)'
                      : zenoStep < 13
                      ? '高频蓝移频闪 (Castled Strobing)'
                      : '纯粹白光 / 蓝松鸦 (White Light)'}
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* =============================================================== */}
          {/* LAB 3: CANTOR'S PI-SAFE LOCK & CONTINUUM HYPOTHESIS             */}
          {/* =============================================================== */}
          {activeTab === 'cantor' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
              <div className="lg:col-span-7 p-4 rounded-xl bg-slate-900/80 border border-purple-400/30 space-y-4">
                <div className="flex items-center justify-between">
                  <div className="text-xs font-mono uppercase text-purple-300">
                    CHAPTER 15 · 康托尔穿界通道圆周率 π 保险门
                  </div>
                  <span className="px-2 py-0.5 text-[10px] font-mono rounded bg-purple-500/20 text-purple-200 border border-purple-400/40">
                    {isSpeedUpUnlocked ? 'UNLOCKED (ℵ₀ DIGITS)' : `${dialedCount} / 15 MNEMONIC`}
                  </span>
                </div>
                <p className="text-xs text-slate-300 leading-relaxed">
                  在贯穿 Cimön 厚度的垂直通道中央，天花板上的圆形保险门需要输入某个实数的全部阿列夫零位小数。Felix 利用经典英文谐音诗（每个单词的字母数对应 π 的各位数字）拨开前15位，再启动无穷加速解锁大门：
                </p>

                {/* Mnemonic Word Buttons */}
                <div className="flex flex-wrap gap-1.5">
                  {PI_MNEMONIC_WORDS.map((item, idx) => {
                    const active = isSpeedUpUnlocked || idx < dialedCount;
                    return (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => {
                          soundEngine.playMechanicalClick(500 + item.digit * 55);
                          setDialedCount(idx + 1);
                        }}
                        className={`px-2.5 py-1.5 rounded-lg border text-xs font-mono transition ${
                          active
                            ? 'bg-purple-500/25 border-purple-300 text-purple-100'
                            : 'bg-slate-950 border-slate-800 text-slate-500'
                        }`}
                      >
                        <span>{item.word}</span>
                        <span className="ml-1.5 px-1 rounded bg-purple-400/30 text-amber-200 font-bold">
                          {item.digit}
                        </span>
                      </button>
                    );
                  })}
                </div>

                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playHarmonicChime(660);
                      setDialedCount(15);
                      setIsSpeedUpUnlocked(true);
                    }}
                    className="flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-purple-500 to-amber-500 text-slate-950 font-bold text-xs shadow-lg hover:brightness-110 transition"
                  >
                    <Zap className="w-4 h-4" />
                    启动 ℵ₀ 加速拨完 π 的无穷位小数并开启庄园大门
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setDialedCount(3);
                      setIsSpeedUpUnlocked(false);
                    }}
                    className="px-3 py-2 rounded-xl border border-slate-700 bg-slate-950 text-xs text-slate-300 hover:border-slate-500"
                  >
                    重置密码锁
                  </button>
                </div>
              </div>

              <div className="lg:col-span-5 p-4 rounded-xl bg-slate-900/80 border border-purple-400/30 flex flex-col justify-between space-y-3">
                <div className="text-xs font-mono uppercase text-purple-300">
                  DIAL TELEMETRY · 穿界保险锁状态
                </div>
                <div className="p-3 rounded-lg bg-slate-950 border border-slate-800 font-mono text-xs break-all text-amber-300">
                  π ={' '}
                  {PI_MNEMONIC_WORDS.slice(0, isSpeedUpUnlocked ? 15 : dialedCount)
                    .map((w, i) => (i === 1 ? `.${w.digit}` : `${w.digit}`))
                    .join('')}
                  {isSpeedUpUnlocked ? '323846264338327950288419716939937510… [ℵ₀ DIGITS MATCHED]' : '_'}
                </div>
                {isSpeedUpUnlocked ? (
                  <div className="p-3 rounded-lg bg-emerald-950/60 border border-emerald-400/50 text-emerald-200 text-xs flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-400" />
                    <div>
                      <strong>穿界通道已开启！</strong> 康托尔庄园的蓝瓷碗与斯卡拉蒂 ℵ₀ 音符二重奏已就绪，向下直通 Cimön 正面（Mainside）。
                    </div>
                  </div>
                ) : (
                  <div className="text-xs text-slate-400">
                    点击上方记忆单词逐位校验锁芯，或直接启动无穷加速完成可数无穷位实数匹配。
                  </div>
                )}
              </div>
            </div>
          )}

          {/* =============================================================== */}
          {/* LAB 4: BANACH-TARSKI HYPER-MATTER DECOMPOSITION                 */}
          {/* =============================================================== */}
          {activeTab === 'banach' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
              <div className="lg:col-span-7 p-4 rounded-xl bg-slate-900/80 border border-rose-400/30 space-y-4">
                <div className="text-xs font-mono uppercase text-rose-300">
                  CHAPTER 25 & 26 · 巴拿赫-塔斯基超物质分球与正四面体悬浮
                </div>
                <p className="text-xs text-slate-300 leading-relaxed">
                  地球上的普通原子物质因离散有限而无法实施巴拿赫-塔斯基分球；但由 ℵ₁（或 c）个以太单子构成的灵界超物质（Bloog Hyper-matter）具有连续统点集密度！在 Nick 的红宝石激光猫摇篮冷凝器中生成原球后，每一次分解旋转都能使实心金球数量翻倍：
                </p>

                <div className="flex flex-wrap gap-2.5">
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playHarmonicChime(587.33);
                      setBloogBalls((prev) => Math.min(7, prev + 1));
                      setBtStage('decomposed');
                    }}
                    className="flex items-center gap-2 px-4 py-2 rounded-xl bg-rose-500 text-white font-semibold text-xs shadow-lg hover:bg-rose-400 transition"
                  >
                    <span>执行 B-T 非测度刚体分球 (A → A₁ ⊔ A₂)</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playHarmonicChime(783.99);
                      setBloogBalls(7);
                      setBtStage('tetrahedron');
                    }}
                    className="px-4 py-2 rounded-xl bg-amber-400 text-slate-950 font-bold text-xs hover:bg-amber-300 transition"
                  >
                    复现第26章 Drop Inn 酒馆 7 球与正四面体悬停
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setBloogBalls(1);
                      setBtStage('condensed');
                    }}
                    className="flex items-center gap-1 px-3 py-2 rounded-xl border border-slate-700 bg-slate-950 text-xs text-slate-300"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    还原单球
                  </button>
                </div>

                {/* Visual Bloog Spheres Display */}
                <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-center gap-4 min-h-[110px] flex-wrap">
                  {Array.from({ length: bloogBalls }, (_, idx) => (
                    <div key={idx} className="flex flex-col items-center gap-1 animate-bounce">
                      <div
                        className="w-10 h-10 rounded-full border border-amber-200 shadow-[0_0_22px_#f59e0b]"
                        style={{
                          background:
                            'radial-gradient(circle at 30% 30%, #ffffff, #fde047 45%, #d97706 85%, #78350f 100%)',
                        }}
                      />
                      <span className="text-[10px] font-mono text-amber-300">
                        {idx < 4 && btStage === 'tetrahedron'
                          ? `Felix 四面体 #${idx + 1}`
                          : idx === 4
                          ? 'Stuart #1'
                          : `Iris #${idx - 4}`}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="lg:col-span-5 p-4 rounded-xl bg-slate-900/80 border border-rose-400/30 space-y-3 font-mono text-xs">
                <div className="text-rose-300 uppercase font-semibold">
                  HYPER-MATTER LAB TELEMETRY
                </div>
                <div className="flex justify-between py-1.5 border-b border-slate-800">
                  <span className="text-slate-400">当前超物质球总数:</span>
                  <span className="text-amber-300 font-bold">{bloogBalls} 颗等质量实心球</span>
                </div>
                <div className="flex justify-between py-1.5 border-b border-slate-800">
                  <span className="text-slate-400">单子基数层级:</span>
                  <span className="text-emerald-300">ℵ₁ / c (Aether Monads)</span>
                </div>
                <div className="flex justify-between py-1.5 border-b border-slate-800">
                  <span className="text-slate-400">数学群作用机制:</span>
                  <span className="text-white">SO(3) 自由群 F₂ 悖论分解</span>
                </div>
                <p className="text-slate-400 text-[11px] leading-relaxed pt-1">
                  注：在原著第26章《Bloody Chiclets》中，Stuart 将冷凝球裂解为 7 颗：自己留 1 颗，给婴儿 Iris 2 颗，给 Felix 4 颗在酒馆桌前悬停成正四面体。
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
