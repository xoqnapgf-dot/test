import React, { useState, useEffect, useRef } from 'react';
import { Lock, Unlock, RotateCcw, ArrowDown, Maximize2, Sparkles } from 'lucide-react';
import { SECRET_LU_XUN_NOTE } from '../data/novel';
import { audioEngine } from '../utils/audioEngine';

interface BunkerKeypadSectionProps {
  onOpenLightbox: (img: { src: string; alt: string; plateNo: string; caption: string }) => void;
}

const KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '*', '0', '#'];

const WEN_EASTER_EGG = {
  title: '隐藏彩蛋 · 友三哥血压复查单（编号 #0509）',
  date: '民国八年五月七日 · 防空洞后舱',
  lines: [
    '受检人：闻家骅（字友三 / 臭嘴王）｜押送人：巴金（扛运方式：肩扛大米式）',
    '主诉：阅览黑框官报后扬言众筹“火箭筒式大字报发射器”，嗓门震落清代砖灰约二两。',
    '诊断：血压偏高（约 188/112 mmHg），韵脚亢奋综合征，楚辞体骂街冲动极强。',
    '医嘱：急服夏枯草凉茶两大碗；没收督军署留言板账号密码（注：5月14日证实没收失败）。',
  ],
};

export const BunkerKeypadSection: React.FC<BunkerKeypadSectionProps> = ({ onOpenLightbox }) => {
  const [input, setInput] = useState('');
  const [status, setStatus] = useState<'locked' | 'descending' | 'unlocked' | 'easter' | 'error'>('locked');
  const [depth, setDepth] = useState(0);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearInterval(timerRef.current);
    };
  }, []);

  const triggerDescent = (target: 'unlocked' | 'easter') => {
    setStatus('descending');
    setDepth(0);
    audioEngine.playElevatorDescent();

    const startTime = Date.now();
    const duration = 1350;
    if (timerRef.current) window.clearInterval(timerRef.current);

    timerRef.current = window.setInterval(() => {
      const elapsed = Date.now() - startTime;
      const ratio = Math.min(1, elapsed / duration);
      // Ease out cubic
      const eased = 1 - Math.pow(1 - ratio, 3);
      setDepth(Math.round(eased * 50));
      if (ratio >= 1) {
        if (timerRef.current) window.clearInterval(timerRef.current);
        timerRef.current = null;
        setStatus(target);
      }
    }, 30);
  };

  const handleKey = (key: string) => {
    if (status === 'descending') return;
    audioEngine.playKeyTone(key);

    if (key === '*') {
      setInput('');
      if (status === 'error') setStatus('locked');
      return;
    }

    const next = (input + key).slice(0, 6);
    setInput(next);

    if (key === '#') {
      if (next === '1912#') {
        triggerDescent('unlocked');
      } else if (next === '0509#') {
        triggerDescent('easter');
      } else {
        audioEngine.playErrorBuzz();
        setStatus('error');
        window.setTimeout(() => {
          setInput('');
          setStatus('locked');
        }, 900);
      }
    } else if (status === 'error') {
      setStatus('locked');
    }
  };

  const handleAutoCode = (code: string) => {
    if (status === 'descending') return;
    setInput(code);
    audioEngine.playKeyTone('#');
    triggerDescent(code === '1912#' ? 'unlocked' : 'easter');
  };

  const handleReset = () => {
    if (timerRef.current) window.clearInterval(timerRef.current);
    setInput('');
    setDepth(0);
    setStatus('locked');
  };

  return (
    <section
      id="bunker-section"
      className="scroll-mt-14 w-full py-14 sm:py-20 border-t-3 border-b-3"
      style={{
        backgroundColor: '#12100E',
        borderColor: '#B5261E',
        color: '#F2EBD9',
      }}
    >
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-10">
        {/* Section header */}
        <div className="flex flex-wrap items-end justify-between gap-4 pb-6 mb-8 border-b border-[#F2EBD9]/20">
          <div>
            <div className="flex items-center gap-2.5 mb-2">
              <span className="font-mono-code text-xs px-2 py-0.5 bg-[#B5261E] text-[#FAF4E8] font-bold tracking-widest">
                互动机关 · BONUS
              </span>
              <span className="font-mono-code text-xs text-[#E6B93D] tracking-wider">
                WUDK-50M · 清代防空洞入口
              </span>
            </div>
            <h2 className="font-serif-display text-2xl sm:text-4xl text-[#FAF4E8]">
              五道口水果店 · 暗门电话亭
            </h2>
            <p className="mt-2 text-sm text-[#C9BDA6] max-w-2xl">
              拨开后窗两筐冻秋梨，在黄铜密码盘输入第叁回暗号，乘英式红漆电话亭直降地下五十米，解锁巴金铁盒里的隐藏密档。
            </p>
          </div>
          <div className="font-mono-code text-xs text-[#E6B93D] px-3 py-1.5 border border-[#E6B93D]/40 bg-[#1C1814]">
            当前深度：{depth === 0 ? '00 m（地表储藏室）' : `-${String(depth).padStart(2, '0')} m（地下砖拱）`}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left: Cutaway illustration + depth gauge */}
          <div className="lg:col-span-7 flex gap-3 sm:gap-4 items-stretch">
            {/* Vertical brass depth gauge */}
            <div className="w-10 sm:w-12 shrink-0 border border-[#F2EBD9]/25 bg-[#0A0908] flex flex-col justify-between py-2.5 px-1 relative">
              <span className="font-mono-code text-xs text-center text-[#C9BDA6]">0</span>
              <div className="relative flex-1 my-2 mx-auto w-1 bg-[#F2EBD9]/15">
                <div
                  className="absolute top-0 left-0 right-0 bg-[#B5261E] transition-all duration-75"
                  style={{ height: `${(depth / 50) * 100}%` }}
                />
                <div
                  className="absolute -left-2 w-5 h-3 border border-[#E6B93D] bg-[#B5261E] transition-all duration-75"
                  style={{ top: `calc(${(depth / 50) * 100}% - 6px)` }}
                />
              </div>
              <span className="font-mono-code text-xs text-center text-[#E6B93D] font-bold">50</span>
            </div>

            <div className="flex-1 min-w-0">
              <button
                type="button"
                onClick={() =>
                  onOpenLightbox({
                    src: './images/bunker-elevator.jpg',
                    alt: '五道口水果店地下五十米剖面图：上方是装满秋白梨的木筐，红漆英式电话亭沿钢索垂直降入清代砖拱防空洞地下音乐基地',
                    plateNo: '图版 08 · 五道口剖面',
                    caption: '水果店后窗 → 红漆电话亭滑轮井 → 地下五十米清代砖拱防空洞。',
                  })
                }
                className="group relative block w-full text-left border-2 border-[#F2EBD9]/30 overflow-hidden bg-[#0A0908]"
                aria-label="放大查看五道口防空洞剖面图"
              >
                <img
                  src="./images/bunker-elevator.jpg"
                  alt="五道口水果店地下五十米剖面图：红漆英式电话亭沿钢索降入清代砖拱防空洞，内置黑胶唱机与绿屏示波器"
                  loading="lazy"
                  className="w-full aspect-[4/3] object-cover transition-transform duration-500 group-hover:scale-[1.02]"
                />
                <span className="absolute bottom-2.5 right-2.5 inline-flex items-center gap-1 px-2.5 py-1 text-xs font-mono-code bg-[#12100E]/85 text-[#F2EBD9] border border-[#F2EBD9]/30">
                  <Maximize2 className="w-3 h-3" />
                  <span>放大剖面图</span>
                </span>
              </button>
              <div className="mt-2 flex items-center justify-between text-xs text-[#B3A790]">
                <span className="font-mono-code">图版 08 · 建筑剖面</span>
                <span>滑轮直降 · 耗时约 4.2 秒（徐志摩严禁）</span>
              </div>
            </div>
          </div>

          {/* Right: Brass keypad & unlocked secret file */}
          <div className="lg:col-span-5">
            {status === 'unlocked' || status === 'easter' ? (
              <div className="border-2 border-[#E6B93D] bg-[#1B1712] p-5 sm:p-6">
                <div className="flex items-center justify-between gap-2 pb-3 mb-4 border-b border-[#E6B93D]/35">
                  <div className="inline-flex items-center gap-2 text-[#47C98B] font-mono-code text-xs font-bold">
                    <Unlock className="w-4 h-4" />
                    <span>DEPTH -50M · 暗门已开启</span>
                  </div>
                  <button
                    type="button"
                    onClick={handleReset}
                    className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-mono-code border border-[#F2EBD9]/30 text-[#F2EBD9] hover:border-[#E6B93D]"
                  >
                    <RotateCcw className="w-3 h-3" />
                    <span>返回地表</span>
                  </button>
                </div>

                {status === 'unlocked' ? (
                  <div>
                    <div className="font-serif-display text-lg sm:text-xl text-[#F7F1E2]">
                      {SECRET_LU_XUN_NOTE.title}
                    </div>
                    <div className="mt-1 font-mono-code text-xs text-[#E6B93D]">
                      {SECRET_LU_XUN_NOTE.date}
                    </div>
                    <p className="mt-1 text-xs text-[#BEB29B]">
                      {SECRET_LU_XUN_NOTE.recoveredBy}
                    </p>
                    <div className="mt-4 p-4 bg-[#F2EBD9] text-[#171411] border-l-4 border-[#B5261E] space-y-2.5 text-sm leading-[1.85]">
                      {SECRET_LU_XUN_NOTE.lines.map((line, i) => (
                        <p key={i} className={i === SECRET_LU_XUN_NOTE.lines.length - 1 ? 'text-right font-bold pt-1' : ''}>
                          {line}
                        </p>
                      ))}
                    </div>
                    <button
                      type="button"
                      onClick={() => handleAutoCode('0509#')}
                      className="mt-4 w-full py-2 text-xs font-mono-code border border-[#E6B93D]/40 text-[#E6B93D] hover:bg-[#E6B93D]/10 inline-flex items-center justify-center gap-1.5"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>再试第二枚暗号：0509#（闻一多体检单）</span>
                    </button>
                  </div>
                ) : (
                  <div>
                    <div className="font-serif-display text-lg sm:text-xl text-[#F7F1E2]">
                      {WEN_EASTER_EGG.title}
                    </div>
                    <div className="mt-1 font-mono-code text-xs text-[#E6B93D]">
                      {WEN_EASTER_EGG.date}
                    </div>
                    <div className="mt-4 p-4 bg-[#F2EBD9] text-[#171411] border-l-4 border-[#2D5875] space-y-2.5 text-sm leading-[1.82]">
                      {WEN_EASTER_EGG.lines.map((line, i) => (
                        <p key={i}>{line}</p>
                      ))}
                    </div>
                    <button
                      type="button"
                      onClick={() => handleAutoCode('1912#')}
                      className="mt-4 w-full py-2 text-xs font-mono-code border border-[#E6B93D]/40 text-[#E6B93D] hover:bg-[#E6B93D]/10"
                    >
                      切换查看主密档：1912#（周树人冰窖残纸）
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="border-2 border-[#E6B93D]/55 bg-[#1B1712] p-5 sm:p-6">
                <div className="flex items-center justify-between mb-4">
                  <div className="inline-flex items-center gap-2 text-xs font-mono-code text-[#E6B93D]">
                    <Lock className="w-4 h-4" />
                    <span>黄铜密码暗锁 · BRASS LOCK</span>
                  </div>
                  <span className="font-mono-code text-xs text-[#A89C85]">* 清除 / # 确认</span>
                </div>

                {/* Nixie / phosphor display */}
                <div
                  className="mb-4 px-4 py-3 border bg-[#0B0E0C] font-mono-code text-center"
                  style={{
                    borderColor:
                      status === 'error'
                        ? '#DF4B41'
                        : status === 'descending'
                        ? '#E6B93D'
                        : '#2F7E5A',
                  }}
                >
                  {status === 'descending' ? (
                    <div className="flex items-center justify-center gap-2 text-[#E6B93D] text-sm font-bold">
                      <ArrowDown className="w-4 h-4 animate-bounce" />
                      <span>滑轮松闸！急坠 -{depth} m …“巴金你大爷慢点！”</span>
                    </div>
                  ) : status === 'error' ? (
                    <div className="text-[#F07167] text-sm font-bold tracking-widest">
                      密码错误 · 警铃未触发
                    </div>
                  ) : (
                    <div className="text-2xl tracking-[0.42em] text-[#47C98B] font-bold min-h-[32px]">
                      {input || '· · · · ·'}
                    </div>
                  )}
                </div>

                {/* 3x4 tactile brass keypad */}
                <div className="grid grid-cols-3 gap-2.5">
                  {KEYS.map((k) => (
                    <button
                      key={k}
                      type="button"
                      onClick={() => handleKey(k)}
                      disabled={status === 'descending'}
                      className="py-3 font-mono-code text-lg font-bold border transition-all active:translate-y-0.5 disabled:opacity-50"
                      style={{
                        borderColor: k === '#' ? '#E6B93D' : 'rgba(242,235,217,0.28)',
                        backgroundColor: k === '#' ? '#B5261E' : '#262019',
                        color: '#FAF4E8',
                      }}
                    >
                      {k}
                    </button>
                  ))}
                </div>

                <div className="mt-4 pt-4 border-t border-[#F2EBD9]/15 space-y-2.5 text-xs text-[#C4B8A1]">
                  <p>
                    <strong className="text-[#E6B93D]">主线暗号提示：</strong>
                    中华民国元年四位年份 + <code className="font-mono-code text-[#FAF4E8]">#</code>（见第叁回正文）；另藏一枚演唱会日期彩蛋暗号（月日四位 + #）。
                  </p>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => handleAutoCode('1912#')}
                      className="px-3 py-1.5 border border-[#E6B93D]/50 text-[#E6B93D] hover:bg-[#E6B93D]/15 font-mono-code text-xs"
                    >
                      一键直降：1912#
                    </button>
                    <button
                      type="button"
                      onClick={() => handleAutoCode('0509#')}
                      className="px-3 py-1.5 border border-[#F2EBD9]/30 text-[#DDD3BE] hover:border-[#E6B93D] font-mono-code text-xs"
                    >
                      彩蛋暗号：0509#
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
