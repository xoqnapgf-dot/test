import React, { useEffect, useRef, useState } from 'react';
import { CHART_SECTIONS, SONG_META } from '../data/chartData';
import { soundEngine } from '../audio/soundEngine';
import {
  DEFAULT_SETTINGS,
  SOUND_PACKS,
  type GameSettings,
  type HitFxId,
  type JudgeLineStyleId,
  type NoteSkinId,
  type ParticleQualityId,
  type StageThemeId,
} from '../types/game';
import { MiniStagePreview } from './MiniStagePreview';

interface SettingsAtelierProps {
  open: boolean;
  settings: GameSettings;
  onChange: (next: GameSettings) => void;
  onClose: () => void;
  initialTab?: 'gameplay' | 'audio' | 'visual' | 'assist';
}

type TabId = 'gameplay' | 'audio' | 'visual' | 'assist';

interface SliderRowProps {
  label: string;
  hint?: string;
  value: number;
  valueLabel: string;
  min: number;
  max: number;
  step: number;
  onChange: (v: number) => void;
  accent?: string;
}

const SliderRow: React.FC<SliderRowProps> = ({
  label, hint, value, valueLabel, min, max, step, onChange, accent = '#2563EB',
}) => {
  const pct = Math.max(0, Math.min(100, ((value - min) / (max - min)) * 100));
  return (
    <div className="py-2">
      <div className="flex items-baseline justify-between gap-2 mb-1.5">
        <div>
          <span className="text-[13px] font-semibold text-[#172033]">{label}</span>
          {hint && <span className="ml-2 text-[11px] text-slate-500">{hint}</span>}
        </div>
        <span className="text-xs font-mono font-bold text-[#172033] tabular-nums px-2 py-0.5 rounded-md bg-slate-100 border border-slate-200/80">
          {valueLabel}
        </span>
      </div>
      <div className="relative flex items-center h-5">
        <div className="w-full h-1.5 rounded-full bg-slate-200/90 overflow-hidden">
          <div className="h-full rounded-full" style={{ width: `${pct}%`, background: accent }} />
        </div>
        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={value}
          onChange={(e) => onChange(parseFloat(e.target.value))}
          className="atelier-range absolute inset-0 w-full h-full opacity-0 cursor-pointer"
        />
        <div
          className="pointer-events-none absolute w-4 h-4 rounded-full bg-white border-2 shadow-sm -translate-x-1/2"
          style={{ left: `${pct}%`, borderColor: accent }}
        />
      </div>
    </div>
  );
};

interface ToggleRowProps {
  label: string;
  desc?: string;
  checked: boolean;
  onToggle: (next: boolean) => void;
}

const ToggleRow: React.FC<ToggleRowProps> = ({ label, desc, checked, onToggle }) => (
  <button
    type="button"
    onClick={() => { soundEngine.playUiTone('click'); onToggle(!checked); }}
    className="w-full flex items-center justify-between gap-3 py-2.5 px-3 rounded-xl bg-white/75 hover:bg-white border border-slate-200/80 text-left transition cursor-pointer"
  >
    <div className="min-w-0">
      <div className="text-[13px] font-semibold text-[#172033]">{label}</div>
      {desc && <div className="text-[11px] text-slate-500 mt-0.5 leading-snug">{desc}</div>}
    </div>
    <div
      className={`shrink-0 w-10 h-5.5 rounded-full p-0.5 transition-colors flex items-center ${
        checked ? 'bg-[#172033] justify-end' : 'bg-slate-300 justify-start'
      }`}
    >
      <span className="w-4.5 h-4.5 rounded-full bg-white shadow-xs" />
    </div>
  </button>
);

export const SettingsAtelier: React.FC<SettingsAtelierProps> = ({
  open,
  settings,
  onChange,
  onClose,
  initialTab = 'gameplay',
}) => {
  const [tab, setTab] = useState<TabId>(initialTab);

  // Interactive audio offset calibration tool (120 BPM crystal metronome)
  const [calibrating, setCalibrating] = useState(false);
  const [calPulse, setCalPulse] = useState(false);
  const [calSamples, setCalSamples] = useState<number[]>([]);
  const calOriginRef = useRef<number>(0);
  const calTimerRef = useRef<number | null>(null);

  // Real-time 60fps Stereo VU Meter state (genuinely reacts to SE pads & 6-finger demo!)
  const [vu, setVu] = useState<{ l: number; r: number; peakL: number; peakR: number }>({
    l: 0, r: 0, peakL: 0, peakR: 0,
  });

  useEffect(() => {
    if (open) setTab(initialTab);
    else {
      setCalibrating(false);
      if (calTimerRef.current) clearInterval(calTimerRef.current);
    }
  }, [open, initialTab]);

  useEffect(() => {
    if (!open || tab !== 'audio') return;
    let raf = 0;
    let pkL = 0;
    let pkR = 0;
    const step = () => {
      raf = requestAnimationFrame(step);
      const [l, r] = soundEngine.sampleStereoLevels();
      pkL = Math.max(l, pkL - 0.008);
      pkR = Math.max(r, pkR - 0.008);
      setVu({ l, r, peakL: pkL, peakR: pkR });
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [open, tab]);

  useEffect(() => {
    if (!calibrating) {
      if (calTimerRef.current) clearInterval(calTimerRef.current);
      return;
    }
    soundEngine.unlock();
    const periodMs = 500; // crisp 120 BPM
    calOriginRef.current = performance.now();
    soundEngine.playUiTone('metronome');
    setCalPulse(true);
    setTimeout(() => setCalPulse(false), 110);

    calTimerRef.current = window.setInterval(() => {
      calOriginRef.current = performance.now();
      soundEngine.playUiTone('metronome');
      setCalPulse(true);
      setTimeout(() => setCalPulse(false), 110);
    }, periodMs);
    return () => {
      if (calTimerRef.current) clearInterval(calTimerRef.current);
    };
  }, [calibrating]);

  const handleCalTap = () => {
    if (!calibrating) return;
    const now = performance.now();
    let diff = now - calOriginRef.current; // 0..500
    if (diff > 250) diff -= 500;           // -250..+250ms
    soundEngine.playSe('tap', 0);
    setCalSamples((prev) => [...prev.slice(-9), Math.round(diff)]);
  };

  if (!open) return null;

  const setG = (patch: Partial<GameSettings['gameplay']>) =>
    onChange({ ...settings, gameplay: { ...settings.gameplay, ...patch } });
  const setA = (patch: Partial<GameSettings['audio']>) => {
    const nextA = { ...settings.audio, ...patch };
    soundEngine.applySettings(nextA);
    onChange({ ...settings, audio: nextA });
  };
  const setV = (patch: Partial<GameSettings['visual']>) =>
    onChange({ ...settings, visual: { ...settings.visual, ...patch } });
  const setAs = (patch: Partial<GameSettings['assist']>) =>
    onChange({ ...settings, assist: { ...settings.assist, ...patch } });

  const calAvg = calSamples.length > 0
    ? Math.round(calSamples.reduce((a, b) => a + b, 0) / calSamples.length)
    : null;

  const tabs: { id: TabId; num: string; label: string }[] = [
    { id: 'gameplay', num: '01', label: '手感与判定' },
    { id: 'audio',    num: '02', label: '音效调音台' },
    { id: 'visual',   num: '03', label: '视觉与皮肤' },
    { id: 'assist',   num: '04', label: '辅助与观赏' },
  ];

  const themes: { id: StageThemeId; name: string; desc: string; img: string }[] = [
    { id: 'daybreak', name: '白昼棱镜', desc: '高空玻璃音乐厅 · 清透靛蓝轨', img: SONG_META.stageBgSrc },
    { id: 'twilight', name: '暮光安可', desc: '暖金黄昏演奏厅 · 温润香槟轨', img: SONG_META.bridgeBgSrc },
    { id: 'midnight', name: '星幕深演', desc: '古典丝绒夜空 · 专注低干扰轨', img: SONG_META.resultBgSrc },
  ];

  const skins: { id: NoteSkinId; name: string; colors: string[] }[] = [
    { id: 'prism',     name: 'Luminous Prism',  colors: ['#38BDF8', '#FBBF24', '#FB7185', '#2DD4BF'] },
    { id: 'sekai',     name: 'SEKAI Vivid',     colors: ['#22D3EE', '#FCD34D', '#F472B6', '#34D399'] },
    { id: 'honeycomb', name: 'Our Notes 蜂巢',   colors: ['#3B82F6', '#FBBF24', '#F43F5E', '#38BDF8'] },
    { id: 'goldleaf',  name: 'Justice 街机金',  colors: ['#1D4ED8', '#D4AF37', '#E11D48', '#60A5FA'] },
    { id: 'crystal',   name: 'Arcaea 净光晶',   colors: ['#7DD3FC', '#FDE68A', '#FDA4AF', '#C4B5FD'] },
  ];

  const hitFxList: { id: HitFxId; name: string; desc: string }[] = [
    { id: 'prism',    name: '棱镜星芒', desc: '十字星耀+折射晶屑' },
    { id: 'symphony', name: '交响音符 ♪', desc: '飞舞八分音符+金环' },
    { id: 'petal',    name: '花舞安可', desc: '樱瓣金箔螺旋飘散' },
    { id: 'ripple',   name: '净光八角环', desc: '几何八角冲击波(AP推荐)' },
    { id: 'minimal',  name: '极简脉冲', desc: '纯净零干扰微闪' },
  ];

  const applyPreset = (preset: 'default' | 'ap_pro' | 'symphony_show' | 'light') => {
    soundEngine.playUiTone('go');
    if (preset === 'default') {
      soundEngine.applySettings(DEFAULT_SETTINGS.audio);
      onChange(DEFAULT_SETTINGS);
    } else if (preset === 'ap_pro') {
      const next: GameSettings = {
        ...settings,
        gameplay: { ...settings.gameplay, noteSpeed: 10.8 },
        audio: { ...settings.audio, pack: 'arcade' },
        visual: {
          ...settings.visual,
          stageTheme: 'midnight',
          noteSkin: 'sekai',
          hitFx: 'ripple',
          particleQuality: 'medium',
          laneCover: 0.14,
          bgBrightness: 0.42,
          laneOpacity: 0.92,
          fxScale: 0.85,
          stageFx: false,
        },
        assist: {
          ...settings.assist,
          fastLateMode: 'all',
          judgePos: 'low',
          showJudgeCounter: true,
          showSyncMeter: true,
        },
      };
      soundEngine.applySettings(next.audio);
      onChange(next);
    } else if (preset === 'symphony_show') {
      const next: GameSettings = {
        ...settings,
        audio: { ...settings.audio, pack: 'prism' },
        visual: {
          ...settings.visual,
          stageTheme: 'daybreak',
          dynamicBridgeBg: true,
          noteSkin: 'prism',
          hitFx: 'symphony',
          particleQuality: 'high',
          laneCover: 0,
          bgBrightness: 0.80,
          laneOpacity: 0.78,
          fxScale: 1.15,
          stageFx: true,
        },
      };
      soundEngine.applySettings(next.audio);
      onChange(next);
    } else {
      const next: GameSettings = {
        ...settings,
        audio: { ...settings.audio, pack: 'velvet' },
        visual: {
          ...settings.visual,
          noteSkin: 'honeycomb',
          hitFx: 'minimal',
          particleQuality: 'low',
          bgBrightness: 0.55,
          stageFx: false,
          screenPulse: false,
        },
      };
      soundEngine.applySettings(next.audio);
      onChange(next);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#0f172a]/45 backdrop-blur-md flex items-end sm:items-center justify-center sm:p-5"
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div className="w-full max-w-3xl max-h-[92vh] sm:max-h-[88vh] flex flex-col rounded-t-[28px] sm:rounded-[28px] bg-[#F7F5F0] text-[#172033] border border-white/90 shadow-[0_32px_90px_rgba(15,23,42,0.36)] overflow-hidden">
        {/* Atelier Header */}
        <div className="shrink-0 px-5 sm:px-7 pt-5 pb-3.5 bg-gradient-to-r from-[#FAF8F3] via-[#F2F6FC] to-[#FAF6EE] border-b border-slate-200/80 flex items-center justify-between gap-3">
          <div>
            <p className="font-serif italic text-[11px] tracking-[0.22em] text-amber-700/90">
              SOUND &amp; STAGE ATELIER
            </p>
            <h2 className="text-lg sm:text-xl font-black tracking-tight text-[#172033]">
              调音台与个性化设置
            </h2>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                soundEngine.playUiTone('click');
                soundEngine.applySettings(DEFAULT_SETTINGS.audio);
                onChange(DEFAULT_SETTINGS);
              }}
              className="px-3 py-1.5 rounded-full text-[11px] font-medium text-slate-600 hover:text-slate-900 bg-white/80 hover:bg-white border border-slate-200 transition cursor-pointer"
            >
              恢复默认
            </button>
            <button
              type="button"
              onClick={() => { soundEngine.playUiTone('click'); onClose(); }}
              aria-label="关闭设置"
              className="w-9 h-9 rounded-full bg-[#172033] hover:bg-[#243250] text-white flex items-center justify-center transition cursor-pointer"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
                <path d="M18 6L6 18M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>

        {/* Quick 1-Click Player Presets Bar (inspired by Our Notes & PJSK!) */}
        <div className="shrink-0 px-4 sm:px-7 py-2 bg-[#F2EFE8] border-b border-slate-200/70 flex items-center gap-1.5 overflow-x-auto no-scrollbar">
          <span className="text-[11px] font-mono font-bold text-slate-500 shrink-0 mr-1">PRESETS:</span>
          {([
            { id: 'default',       label: '标准棱镜（推荐）' },
            { id: 'ap_pro',        label: 'AP 冲刺读谱（上隐+八角环）' },
            { id: 'symphony_show', label: '交响演出（音符♪粒子）' },
            { id: 'light',         label: '护眼轻量（柔木+蜂巢）' },
          ] as const).map((pr) => (
            <button
              key={pr.id}
              type="button"
              onClick={() => applyPreset(pr.id)}
              className="shrink-0 px-2.5 py-1 rounded-full bg-white/85 hover:bg-[#172033] hover:text-white border border-slate-300/80 text-[11px] font-semibold text-slate-700 transition cursor-pointer"
            >
              {pr.label}
            </button>
          ))}
        </div>

        {/* Clean Tab Strip */}
        <div className="shrink-0 px-4 sm:px-7 pt-2.5 pb-2 bg-[#F7F5F0] border-b border-slate-200/60 flex gap-1.5 overflow-x-auto no-scrollbar">
          {tabs.map((t) => {
            const active = tab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => { soundEngine.playUiTone('click'); setTab(t.id); }}
                className={`shrink-0 px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition cursor-pointer ${
                  active
                    ? 'bg-[#172033] text-white shadow-sm'
                    : 'bg-white/65 hover:bg-white text-slate-600 border border-slate-200/70'
                }`}
              >
                <span className={`font-mono text-[10px] ${active ? 'text-amber-300' : 'text-slate-400'}`}>{t.num}</span>
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>

        {/* Scrollable Content Body */}
        <div className="flex-1 overflow-y-auto px-5 sm:px-7 py-5 space-y-5">
          {/* ============ TAB 01: GAMEPLAY ============ */}
          {tab === 'gameplay' && (
            <>
              <MiniStagePreview settings={settings} />

              <div className="rounded-2xl bg-white/80 border border-slate-200/80 p-4 space-y-1">
                <SliderRow
                  label="音符流速 · Hi-Speed"
                  hint="APPEND 31 推荐 9.4 – 10.8"
                  value={settings.gameplay.noteSpeed}
                  valueLabel={settings.gameplay.noteSpeed.toFixed(1)}
                  min={6.0} max={12.0} step={0.1}
                  onChange={(v) => setG({ noteSpeed: Math.round(v * 10) / 10 })}
                  accent="#2563EB"
                />
                <SliderRow
                  label="音画偏移 · Offset"
                  hint="偏 LATE(+)/偏 FAST(−) 微调"
                  value={settings.gameplay.audioOffsetMs}
                  valueLabel={`${settings.gameplay.audioOffsetMs > 0 ? '+' : ''}${settings.gameplay.audioOffsetMs} ms`}
                  min={-200} max={200} step={2}
                  onChange={(v) => setG({ audioOffsetMs: Math.round(v) })}
                  accent="#0D9488"
                />
                <SliderRow
                  label="播放倍速 · Rate"
                  hint="练习 6 指难点可降至 0.75×"
                  value={settings.gameplay.playbackRate}
                  valueLabel={`${settings.gameplay.playbackRate.toFixed(2)}×`}
                  min={0.5} max={1.5} step={0.05}
                  onChange={(v) => setG({ playbackRate: Math.round(v * 20) / 20 })}
                  accent="#D97706"
                />
              </div>

              {/* Interactive Metronome Offset Calibrator */}
              <div className="rounded-2xl bg-gradient-to-br from-[#EEF5FC] to-[#FAF7F0] border border-sky-200/80 p-4">
                <div className="flex items-center justify-between gap-3 flex-wrap">
                  <div>
                    <div className="text-xs font-bold text-[#172033]">节拍器延迟校准 · Offset Calibrator</div>
                    <p className="text-[11px] text-slate-600 mt-0.5">开启后跟随 120 BPM 玻璃滴答声轻敲右侧按钮 6–8 次</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        if (!calibrating) setCalSamples([]);
                        setCalibrating((v) => !v);
                      }}
                      className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                        calibrating ? 'bg-rose-600 text-white' : 'bg-[#172033] text-white'
                      }`}
                    >
                      {calibrating ? '停止节拍' : '开始校准'}
                    </button>
                    {calibrating && (
                      <button
                        type="button"
                        onPointerDown={handleCalTap}
                        className={`px-5 py-1.5 rounded-xl text-xs font-extrabold border-2 transition cursor-pointer select-none ${
                          calPulse
                            ? 'bg-amber-400 border-amber-600 text-slate-950 scale-105'
                            : 'bg-white border-sky-500 text-sky-900 active:scale-95'
                        }`}
                      >
                        TAP 敲击
                      </button>
                    )}
                  </div>
                </div>
                {calAvg !== null && (
                  <div className="mt-3 pt-2.5 border-t border-sky-200/60 flex items-center justify-between gap-2 text-xs">
                    <span className="font-mono text-slate-700">
                      已采 {calSamples.length} 次 · 平均偏差 <strong>{calAvg > 0 ? `+${calAvg}` : calAvg} ms</strong>
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setG({ audioOffsetMs: Math.max(-200, Math.min(200, calAvg)) });
                        setCalibrating(false);
                        soundEngine.playUiTone('go');
                      }}
                      className="px-3 py-1 rounded-lg bg-sky-600 hover:bg-sky-700 text-white font-semibold cursor-pointer"
                    >
                      应用此偏移
                    </button>
                  </div>
                )}
              </div>

              {/* Judge system & Life mode */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="rounded-2xl bg-white/80 border border-slate-200/80 p-3.5">
                  <div className="text-xs font-bold text-slate-700 mb-2">判定窗口体系</div>
                  <div className="grid grid-cols-2 gap-1.5">
                    {([
                      { id: 'pjsk', title: 'PJSK 标准', sub: 'P ±41.7ms' },
                      { id: 'ournotes', title: 'OURNOTES', sub: 'CP ±25 / P ±50' },
                    ] as const).map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => { soundEngine.playUiTone('click'); setG({ judgeSystem: item.id }); }}
                        className={`p-2.5 rounded-xl border text-left transition cursor-pointer ${
                          settings.gameplay.judgeSystem === item.id
                            ? 'bg-[#172033] text-white border-[#172033]'
                            : 'bg-slate-50 hover:bg-white text-slate-700 border-slate-200'
                        }`}
                      >
                        <div className="text-xs font-bold">{item.title}</div>
                        <div className={`text-[10px] font-mono mt-0.5 ${settings.gameplay.judgeSystem === item.id ? 'text-sky-200' : 'text-slate-500'}`}>
                          {item.sub}
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="rounded-2xl bg-white/80 border border-slate-200/80 p-3.5">
                  <div className="text-xs font-bold text-slate-700 mb-2">血条规则 · Life</div>
                  <div className="grid grid-cols-3 gap-1.5">
                    {([
                      { id: 'normal', title: '标准', sub: '1000' },
                      { id: 'hard', title: '困难', sub: '严苛扣血' },
                      { id: 'nofail', title: '练习', sub: '不死模式' },
                    ] as const).map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => { soundEngine.playUiTone('click'); setG({ lifeMode: item.id }); }}
                        className={`p-2 rounded-xl border text-center transition cursor-pointer ${
                          settings.gameplay.lifeMode === item.id
                            ? 'bg-[#172033] text-white border-[#172033]'
                            : 'bg-slate-50 hover:bg-white text-slate-700 border-slate-200'
                        }`}
                      >
                        <div className="text-xs font-bold">{item.title}</div>
                        <div className={`text-[9.5px] mt-0.5 ${settings.gameplay.lifeMode === item.id ? 'text-amber-200' : 'text-slate-500'}`}>
                          {item.sub}
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Start Section & Mirror */}
              <div className="rounded-2xl bg-white/80 border border-slate-200/80 p-4 space-y-3">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <span className="text-xs font-bold text-slate-700">起始段落（直跳练习 / 观赏）</span>
                  <select
                    value={settings.gameplay.startSectionId}
                    onChange={(e) => setG({ startSectionId: e.target.value })}
                    className="text-xs font-mono bg-slate-50 border border-slate-300 rounded-xl px-3 py-1.5 text-[#172033] cursor-pointer"
                  >
                    {CHART_SECTIONS.map((sec) => (
                      <option key={sec.id} value={sec.id}>
                        {sec.num} · {sec.name} ({sec.labelZh} · {sec.nps} NPS · {sec.maxFingers}K)
                      </option>
                    ))}
                  </select>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <ToggleRow
                    label="镜像谱面 · MIRROR"
                    desc="左右 12 轨与 L/R 指法完全翻转"
                    checked={settings.gameplay.mirror}
                    onToggle={(mirror) => setG({ mirror })}
                  />
                  <ToggleRow
                    label="单段循环 · SECTION LOOP"
                    desc="到达所选段落末尾时自动循环重来"
                    checked={settings.gameplay.enableLoop}
                    onToggle={(enableLoop) => setG({ enableLoop })}
                  />
                </div>

                {/* Auto-Retry & Our Notes Assist Mode */}
                <div className="pt-2 border-t border-slate-200/70 grid grid-cols-1 sm:grid-cols-2 gap-3 items-center">
                  <div>
                    <div className="text-xs font-bold text-slate-700 mb-1.5">目标断连即刻重开 · Auto-Retry</div>
                    <div className="grid grid-cols-3 gap-1.5">
                      {([
                        { id: 'off', label: '关闭' },
                        { id: 'fc',  label: '断 FC 重开' },
                        { id: 'ap',  label: '掉 P 重开' },
                      ] as const).map((ar) => (
                        <button
                          key={ar.id}
                          type="button"
                          onClick={() => { soundEngine.playUiTone('click'); setG({ autoRetry: ar.id }); }}
                          className={`py-2 rounded-xl border text-xs font-bold transition cursor-pointer ${
                            settings.gameplay.autoRetry === ar.id
                              ? 'bg-[#172033] text-white border-[#172033]'
                              : 'bg-slate-50 hover:bg-white text-slate-700 border-slate-200'
                          }`}
                        >
                          {ar.label}
                        </button>
                      ))}
                    </div>
                  </div>
                  <ToggleRow
                    label="轻触辅助模式 · Assist Mode"
                    desc="参考 Our Notes：滑键轻触即判，适合 5 点触控设备（分数×0.88）"
                    checked={settings.gameplay.playAssist}
                    onToggle={(playAssist) => setG({ playAssist })}
                  />
                </div>
              </div>
            </>
          )}

          {/* ============ TAB 02: AUDIO MIXER ============ */}
          {tab === 'audio' && (
            <>
              <div>
                <div className="flex items-baseline justify-between mb-2.5">
                  <h3 className="text-xs font-bold tracking-wider text-slate-500 uppercase">选择打击音效包 · 6 Packs</h3>
                  <span className="text-[11px] text-slate-500">点击卡片切换并试响</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {SOUND_PACKS.map((pk) => {
                    const active = settings.audio.pack === pk.id;
                    return (
                      <button
                        key={pk.id}
                        type="button"
                        onClick={() => {
                          setA({ pack: pk.id });
                          soundEngine.playSe('crit', 0, pk.id);
                        }}
                        className={`p-3.5 rounded-2xl border text-left transition flex items-start justify-between gap-2 cursor-pointer ${
                          active
                            ? 'bg-white border-[#172033] ring-1 ring-[#172033] shadow-sm'
                            : 'bg-white/65 hover:bg-white border-slate-200/80'
                        }`}
                      >
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ background: pk.accent }} />
                            <span className="text-[13px] font-extrabold text-[#172033]">{pk.nameZh}</span>
                            <span className="text-[10.5px] font-mono text-slate-400">{pk.name}</span>
                          </div>
                          <p className="text-[11px] text-slate-500 mt-1 leading-snug">{pk.tagline}</p>
                        </div>
                        {active && (
                          <span className="shrink-0 text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-[#172033] text-amber-200">
                            ACTIVE
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Studio Master LED VU Meter & Live Sound Test Pad */}
              <div className="rounded-2xl bg-gradient-to-br from-[#121B30] to-[#1E2C48] text-white p-4 sm:p-5 shadow-lg border border-slate-700/60 space-y-4">
                <div className="flex items-center justify-between gap-3 flex-wrap">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                      <span className="text-xs font-mono font-bold tracking-wider text-sky-200 uppercase">STUDIO MONITOR &amp; SE PAD</span>
                    </div>
                    <div className="text-xs text-slate-300 mt-0.5">实时交互试听键盘 · 即时感受音效音色、分项音量与亮度 EQ</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => soundEngine.playSixFingerDemo()}
                    className="px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-300 hover:to-amber-400 text-slate-950 text-xs font-black shadow-md transition active:scale-95 cursor-pointer flex items-center gap-1.5"
                  >
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor">
                      <polygon points="5,3 19,12 5,21" />
                    </svg>
                    <span>6指连打试听</span>
                  </button>
                </div>

                {/* Genuine 60fps Live Stereo LED VU Meters with Peak-Hold! */}
                <div className="p-2.5 rounded-xl bg-[#0B1222] border border-slate-800 flex items-center gap-3">
                  <div className="text-[10px] font-mono text-slate-400 w-9">METER</div>
                  <div className="flex-1 space-y-1.5">
                    {([
                      { ch: 'L', val: vu.l, pk: vu.peakL },
                      { ch: 'R', val: vu.r, pk: vu.peakR },
                    ]).map((row) => {
                      const lit = Math.round(row.val * 26);
                      const pkIdx = Math.min(27, Math.round(row.pk * 26));
                      return (
                        <div key={row.ch} className="flex items-center gap-2">
                          <span className="text-[10px] font-mono text-slate-400 w-2.5">{row.ch}</span>
                          <div className="flex-1 flex gap-0.5 h-2">
                            {Array.from({ length: 28 }).map((_, idx) => {
                              const active = idx < lit || (pkIdx > 1 && idx === pkIdx);
                              const isYellow = idx >= 18 && idx < 24;
                              const isRed = idx >= 24;
                              const colorCls = isRed ? 'bg-rose-500' : (isYellow ? 'bg-amber-400' : 'bg-emerald-400');
                              return (
                                <div
                                  key={idx}
                                  className={`flex-1 rounded-xs ${colorCls}`}
                                  style={{ opacity: active ? 0.96 : 0.14 }}
                                />
                              );
                            })}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                  <div className="text-[10.5px] font-mono text-emerald-400 tabular-nums w-14 text-right">
                    {Math.max(vu.peakL, vu.peakR) > 0.02
                      ? `${(20 * Math.log10(Math.max(0.05, Math.max(vu.peakL, vu.peakR) * 0.9))).toFixed(1)}dB`
                      : '-∞ dB'}
                  </div>
                </div>

                {/* 6 Keypads */}
                <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                  {([
                    { k: 'tap', label: 'TAP 单键', col: 'from-sky-400 via-sky-500 to-blue-600', ring: '#38BDF8' },
                    { k: 'crit', label: 'CRIT 金键', col: 'from-amber-300 via-amber-400 to-amber-600', ring: '#FBBF24' },
                    { k: 'flick', label: 'FLICK 滑键', col: 'from-rose-400 via-rose-500 to-rose-600', ring: '#FB7185' },
                    { k: 'cflick', label: 'C-FLICK 暴击', col: 'from-yellow-300 via-amber-400 to-orange-500', ring: '#F59E0B' },
                    { k: 'trace', label: 'TRACE 晶格', col: 'from-violet-300 via-violet-400 to-purple-600', ring: '#A78BFA' },
                    { k: 'tick', label: 'HOLD 脉冲', col: 'from-teal-300 via-teal-400 to-emerald-600', ring: '#2DD4BF' },
                  ] as const).map((pad) => (
                    <button
                      key={pad.k}
                      type="button"
                      onPointerDown={() => soundEngine.playSe(pad.k, 0)}
                      className={`group py-3 px-2 rounded-xl bg-gradient-to-b ${pad.col} text-slate-950 font-mono font-black text-xs shadow-md active:scale-95 transition cursor-pointer select-none border border-white/25 flex flex-col items-center justify-center gap-0.5`}
                    >
                      <span>{pad.label}</span>
                      <span className="text-[9px] text-slate-900/70 uppercase">TEST</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Master + Individual Mixer Sliders */}
              <div className="rounded-2xl bg-white/80 border border-slate-200/80 p-4 space-y-1">
                <div className="text-[11px] font-bold tracking-wider text-slate-400 uppercase mb-1">主混音 · Master Bus</div>
                <SliderRow label="总音量 · Master" value={settings.audio.masterVol} valueLabel={`${Math.round(settings.audio.masterVol * 100)}%`} min={0} max={1} step={0.02} onChange={(masterVol) => setA({ masterVol })} accent="#172033" />
                <SliderRow label="歌曲音量 · BGM" value={settings.audio.bgmVol} valueLabel={`${Math.round(settings.audio.bgmVol * 100)}%`} min={0} max={1} step={0.02} onChange={(bgmVol) => setA({ bgmVol })} accent="#2563EB" />
                <SliderRow label="打击音效总量 · SE" value={settings.audio.seVol} valueLabel={`${Math.round(settings.audio.seVol * 100)}%`} min={0} max={1} step={0.02} onChange={(seVol) => setA({ seVol })} accent="#D97706" />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="rounded-2xl bg-white/80 border border-slate-200/80 p-4 space-y-0.5">
                  <div className="text-[11px] font-bold tracking-wider text-slate-400 uppercase mb-1">分键独立音量</div>
                  <SliderRow label="TAP 单键" value={settings.audio.tapVol} valueLabel={`${Math.round(settings.audio.tapVol * 100)}%`} min={0} max={1.3} step={0.05} onChange={(tapVol) => setA({ tapVol })} accent="#0284C7" />
                  <SliderRow label="CRITICAL 金键" value={settings.audio.critVol} valueLabel={`${Math.round(settings.audio.critVol * 100)}%`} min={0} max={1.3} step={0.05} onChange={(critVol) => setA({ critVol })} accent="#D97706" />
                  <SliderRow label="FLICK 滑键" value={settings.audio.flickVol} valueLabel={`${Math.round(settings.audio.flickVol * 100)}%`} min={0} max={1.3} step={0.05} onChange={(flickVol) => setA({ flickVol })} accent="#E11D48" />
                  <SliderRow label="TRACE 晶格" value={settings.audio.traceVol} valueLabel={`${Math.round(settings.audio.traceVol * 100)}%`} min={0} max={1.3} step={0.05} onChange={(traceVol) => setA({ traceVol })} accent="#7C3AED" />
                  <SliderRow label="HOLD 中继 Tick" value={settings.audio.tickVol} valueLabel={`${Math.round(settings.audio.tickVol * 100)}%`} min={0} max={1.3} step={0.05} onChange={(tickVol) => setA({ tickVol })} accent="#0D9488" />
                </div>

                <div className="rounded-2xl bg-white/80 border border-slate-200/80 p-4 flex flex-col justify-between gap-2">
                  <div className="space-y-1">
                    <div className="text-[11px] font-bold tracking-wider text-slate-400 uppercase mb-1">音色塑形 · Tone &amp; Pitch</div>
                    <SliderRow label="高频明亮度 EQ" hint="3.2kHz Shelf" value={settings.audio.brightnessDb} valueLabel={`${settings.audio.brightnessDb > 0 ? '+' : ''}${settings.audio.brightnessDb.toFixed(1)} dB`} min={-6} max={6} step={0.5} onChange={(brightnessDb) => setA({ brightnessDb })} accent="#2563EB" />
                    <SliderRow label="音效音高微调" hint="半音 Semitone" value={settings.audio.pitchSemi} valueLabel={`${settings.audio.pitchSemi > 0 ? '+' : ''}${settings.audio.pitchSemi} st`} min={-4} max={4} step={1} onChange={(pitchSemi) => setA({ pitchSemi })} accent="#7C3AED" />
                    <SliderRow label="界面与倒计时音" value={settings.audio.uiVol} valueLabel={`${Math.round(settings.audio.uiVol * 100)}%`} min={0} max={1} step={0.05} onChange={(uiVol) => setA({ uiVol })} accent="#475569" />
                  </div>
                  <ToggleRow
                    label="长条持续共鸣音 · Hold Sustain"
                    desc="按住滑条时叠加柔暖和声微光尾音"
                    checked={settings.audio.holdLoop}
                    onToggle={(holdLoop) => setA({ holdLoop })}
                  />
                </div>
              </div>
            </>
          )}

          {/* ============ TAB 03: VISUAL & SKINS ============ */}
          {tab === 'visual' && (
            <>
              <MiniStagePreview settings={settings} />

              {/* Stage Theme Thumbnails */}
              <div>
                <h3 className="text-xs font-bold tracking-wider text-slate-500 uppercase mb-2">舞台视觉主题 · Stage Theme</h3>
                <div className="grid grid-cols-3 gap-2.5">
                  {themes.map((th) => {
                    const active = settings.visual.stageTheme === th.id;
                    return (
                      <button
                        key={th.id}
                        type="button"
                        onClick={() => { soundEngine.playUiTone('click'); setV({ stageTheme: th.id }); }}
                        className={`group rounded-2xl overflow-hidden border text-left transition cursor-pointer bg-white ${
                          active ? 'border-[#172033] ring-2 ring-[#172033]/25 shadow-md' : 'border-slate-200 hover:border-slate-400'
                        }`}
                      >
                        <div className="aspect-[16/9] overflow-hidden relative">
                          <img src={th.img} alt={th.name} className="w-full h-full object-cover group-hover:scale-105 transition duration-500" />
                          {active && (
                            <span className="absolute top-1.5 right-1.5 w-5 h-5 rounded-full bg-[#172033] text-amber-300 text-[10px] font-bold flex items-center justify-center">
                              ✓
                            </span>
                          )}
                        </div>
                        <div className="p-2">
                          <div className="text-xs font-bold text-[#172033]">{th.name}</div>
                          <div className="text-[10px] text-slate-500 truncate">{th.desc}</div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Note Skins & Hit FX */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="rounded-2xl bg-white/80 border border-slate-200/80 p-3.5">
                  <div className="text-xs font-bold text-slate-700 mb-2">音符皮肤 · Note Skin</div>
                  <div className="grid grid-cols-2 gap-2">
                    {skins.map((sk) => {
                      const active = settings.visual.noteSkin === sk.id;
                      return (
                        <button
                          key={sk.id}
                          type="button"
                          onClick={() => { soundEngine.playUiTone('click'); setV({ noteSkin: sk.id }); }}
                          className={`p-2.5 rounded-xl border text-left transition cursor-pointer ${
                            active ? 'bg-[#172033] text-white border-[#172033]' : 'bg-slate-50 hover:bg-white border-slate-200'
                          }`}
                        >
                          <div className="flex gap-1 mb-1.5">
                            {sk.colors.map((c, i) => (
                              <span key={i} className="h-2.5 flex-1 rounded-sm" style={{ background: c }} />
                            ))}
                          </div>
                          <div className="text-[11px] font-bold truncate">{sk.name}</div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="rounded-2xl bg-white/80 border border-slate-200/80 p-3.5">
                  <div className="text-xs font-bold text-slate-700 mb-2">打击特效 · Hit Burst</div>
                  <div className="grid grid-cols-2 gap-2">
                    {hitFxList.map((fx) => {
                      const active = settings.visual.hitFx === fx.id;
                      return (
                        <button
                          key={fx.id}
                          type="button"
                          onClick={() => { soundEngine.playUiTone('click'); setV({ hitFx: fx.id }); }}
                          className={`p-2.5 rounded-xl border text-left transition cursor-pointer ${
                            active ? 'bg-[#172033] text-white border-[#172033]' : 'bg-slate-50 hover:bg-white border-slate-200'
                          }`}
                        >
                          <div className="text-[11.5px] font-bold">{fx.name}</div>
                          <div className={`text-[9.5px] mt-0.5 ${active ? 'text-amber-200/90' : 'text-slate-500'}`}>{fx.desc}</div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Judge line & Particle quality */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="rounded-2xl bg-white/80 border border-slate-200/80 p-3.5">
                  <div className="text-xs font-bold text-slate-700 mb-2">判定线样式</div>
                  <div className="grid grid-cols-3 gap-1.5">
                    {([
                      { id: 'prism' as JudgeLineStyleId, label: '棱镜双线' },
                      { id: 'classic' as JudgeLineStyleId, label: '经典单线' },
                      { id: 'gold' as JudgeLineStyleId, label: '暖金乐谱' },
                    ]).map((jl) => (
                      <button
                        key={jl.id}
                        type="button"
                        onClick={() => { soundEngine.playUiTone('click'); setV({ judgeLineStyle: jl.id }); }}
                        className={`py-2 rounded-xl border text-[11px] font-bold cursor-pointer transition ${
                          settings.visual.judgeLineStyle === jl.id
                            ? 'bg-[#172033] text-white border-[#172033]'
                            : 'bg-slate-50 text-slate-700 border-slate-200'
                        }`}
                      >
                        {jl.label}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="rounded-2xl bg-white/80 border border-slate-200/80 p-3.5">
                  <div className="text-xs font-bold text-slate-700 mb-2">粒子密度档位</div>
                  <div className="grid grid-cols-3 gap-1.5">
                    {([
                      { id: 'high' as ParticleQualityId, label: '华丽 · 高' },
                      { id: 'medium' as ParticleQualityId, label: '均衡 · 中' },
                      { id: 'low' as ParticleQualityId, label: '清爽 · 低' },
                    ]).map((pq) => (
                      <button
                        key={pq.id}
                        type="button"
                        onClick={() => { soundEngine.playUiTone('click'); setV({ particleQuality: pq.id }); }}
                        className={`py-2 rounded-xl border text-[11px] font-bold cursor-pointer transition ${
                          settings.visual.particleQuality === pq.id
                            ? 'bg-[#172033] text-white border-[#172033]'
                            : 'bg-slate-50 text-slate-700 border-slate-200'
                        }`}
                      >
                        {pq.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Fine sliders (including Sudden+ Upper Lane Cover!) */}
              <div className="rounded-2xl bg-white/80 border border-slate-200/80 p-4 space-y-0.5">
                <SliderRow
                  label="上隐条遮罩 · Sudden+ Cover"
                  hint="遮挡远端出现区以固定高难视线"
                  value={settings.visual.laneCover}
                  valueLabel={`${Math.round(settings.visual.laneCover * 100)}%`}
                  min={0} max={0.45} step={0.01}
                  onChange={(laneCover) => setV({ laneCover })}
                  accent="#7C3AED"
                />
                <SliderRow label="背景亮度" value={settings.visual.bgBrightness} valueLabel={`${Math.round(settings.visual.bgBrightness * 100)}%`} min={0.2} max={1.0} step={0.02} onChange={(bgBrightness) => setV({ bgBrightness })} />
                <SliderRow label="背景景深模糊" value={settings.visual.bgBlur} valueLabel={`${settings.visual.bgBlur.toFixed(0)} px`} min={0} max={14} step={1} onChange={(bgBlur) => setV({ bgBlur })} />
                <SliderRow label="轨道磨砂不透明度" value={settings.visual.laneOpacity} valueLabel={`${Math.round(settings.visual.laneOpacity * 100)}%`} min={0.45} max={0.96} step={0.02} onChange={(laneOpacity) => setV({ laneOpacity })} />
                <SliderRow label="车道分割线显隐" value={settings.visual.laneDividerAlpha} valueLabel={`${Math.round(settings.visual.laneDividerAlpha * 100)}%`} min={0} max={1} step={0.05} onChange={(laneDividerAlpha) => setV({ laneDividerAlpha })} />
                <SliderRow label="音符厚度缩放" value={settings.visual.noteHeightScale} valueLabel={`${Math.round(settings.visual.noteHeightScale * 100)}%`} min={0.75} max={1.35} step={0.05} onChange={(noteHeightScale) => setV({ noteHeightScale })} />
                <SliderRow label="打击特效缩放" value={settings.visual.fxScale} valueLabel={`${Math.round(settings.visual.fxScale * 100)}%`} min={0.6} max={1.4} step={0.05} onChange={(fxScale) => setV({ fxScale })} />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <ToggleRow label="Bridge 自动暮光转场" desc="136s 桥段平滑淡入黄昏玻璃音乐厅" checked={settings.visual.dynamicBridgeBg} onToggle={(dynamicBridgeBg) => setV({ dynamicBridgeBg })} />
                <ToggleRow label="舞台演出光效与彩屑" desc="副歌外侧安可纸屑 + Crash 穹顶扫光" checked={settings.visual.stageFx} onToggle={(stageFx) => setV({ stageFx })} />
                <ToggleRow label="同时押连接线 · Sim-Line" desc="多指同时押键间绘制白金/金虹连丝" checked={settings.visual.simLines} onToggle={(simLines) => setV({ simLines })} />
                <ToggleRow label="垂直按键光束 · Lane Beams" desc="击中与触控时点亮对应轨道柔光柱" checked={settings.visual.laneBeams} onToggle={(laneBeams) => setV({ laneBeams })} />
                <ToggleRow label="小节拍线 · Bar Lines" desc="每 4 拍及 16 拍乐句绘制水平标尺线" checked={settings.visual.beatLines} onToggle={(beatLines) => setV({ beatLines })} />
                <ToggleRow label="背景呼吸微震 · Crash Pulse" desc="强拍背景轻微景深呼吸（判定线绝对静止）" checked={settings.visual.screenPulse} onToggle={(screenPulse) => setV({ screenPulse })} />
              </div>
            </>
          )}

          {/* ============ TAB 04: ASSIST & VIEW ============ */}
          {tab === 'assist' && (
            <div className="space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <ToggleRow
                  label="6 指指法编号提示"
                  desc="在多押音符与判定线下方显示 L3 L2 L1 / R1 R2 R3"
                  checked={settings.assist.showFingerHints}
                  onToggle={(showFingerHints) => setAs({ showFingerHints })}
                />
                <ToggleRow
                  label="左右手色标辅助线"
                  desc="3–6 指和弦底部标记冰蓝(左) / 暖金(右)细条"
                  checked={settings.assist.fingerColorRing}
                  onToggle={(fingerColorRing) => setAs({ fingerColorRing })}
                />
                <ToggleRow
                  label="AUTO 虚拟 6 指光环"
                  desc="自动演示时呈现真实 6 指落点、滑动与 Flick 轨迹"
                  checked={settings.assist.showAutoFingers}
                  onToggle={(showAutoFingers) => setAs({ showAutoFingers })}
                />
                <ToggleRow
                  label="同步双语歌词字幕"
                  desc="于远端消失线上方优雅显示日文原词与中文译文"
                  checked={settings.assist.showLyrics}
                  onToggle={(showLyrics) => setAs({ showLyrics })}
                />
                <ToggleRow
                  label="侧边实时判定细分面板"
                  desc="左侧实时统计 JUST / PERFECT / GREAT / MISS 与平均毫秒偏差"
                  checked={settings.assist.showJudgeCounter}
                  onToggle={(showJudgeCounter) => setAs({ showJudgeCounter })}
                />
                <ToggleRow
                  label="实时同步率误差条"
                  desc="于判定线下方绘制近 26 颗音符的 ±125ms 刻度"
                  checked={settings.assist.showSyncMeter}
                  onToggle={(showSyncMeter) => setAs({ showSyncMeter })}
                />
                <ToggleRow
                  label="实时 BPM / NPS 遥测"
                  desc="左上角显示当前动态曲速与每秒击打密度"
                  checked={settings.assist.showLiveNps}
                  onToggle={(showLiveNps) => setAs({ showLiveNps })}
                />
              </div>

              {/* Detailed Judgment Position, Combo Position & FAST/SLOW Mode (Our Notes & PJSK Pro Options!) */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="rounded-2xl bg-white/80 border border-slate-200/80 p-3.5">
                  <div className="text-xs font-bold text-slate-700 mb-2">判定文字位置</div>
                  <div className="grid grid-cols-4 gap-1">
                    {([
                      { id: 'low',  label: '低' },
                      { id: 'mid',  label: '中' },
                      { id: 'high', label: '高' },
                      { id: 'off',  label: '关' },
                    ] as const).map((jp) => (
                      <button
                        key={jp.id}
                        type="button"
                        onClick={() => { soundEngine.playUiTone('click'); setAs({ judgePos: jp.id }); }}
                        className={`py-2 rounded-lg border text-xs font-bold cursor-pointer transition ${
                          settings.assist.judgePos === jp.id ? 'bg-[#172033] text-white border-[#172033]' : 'bg-slate-50 text-slate-700 border-slate-200'
                        }`}
                      >
                        {jp.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="rounded-2xl bg-white/80 border border-slate-200/80 p-3.5">
                  <div className="text-xs font-bold text-slate-700 mb-2">COMBO 显示位置</div>
                  <div className="grid grid-cols-3 gap-1">
                    {([
                      { id: 'center', label: '轨道中央' },
                      { id: 'top',    label: '右上角' },
                      { id: 'off',    label: '隐藏' },
                    ] as const).map((cp) => (
                      <button
                        key={cp.id}
                        type="button"
                        onClick={() => { soundEngine.playUiTone('click'); setAs({ comboPos: cp.id }); }}
                        className={`py-2 rounded-lg border text-xs font-bold cursor-pointer transition ${
                          settings.assist.comboPos === cp.id ? 'bg-[#172033] text-white border-[#172033]' : 'bg-slate-50 text-slate-700 border-slate-200'
                        }`}
                      >
                        {cp.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="rounded-2xl bg-white/80 border border-slate-200/80 p-3.5">
                  <div className="text-xs font-bold text-slate-700 mb-2">FAST / SLOW 详细度</div>
                  <div className="grid grid-cols-3 gap-1">
                    {([
                      { id: 'off',        label: '关闭' },
                      { id: 'nonperfect', label: '非P显示' },
                      { id: 'all',        label: '含P全显' },
                    ] as const).map((fm) => (
                      <button
                        key={fm.id}
                        type="button"
                        onClick={() => { soundEngine.playUiTone('click'); setAs({ fastLateMode: fm.id }); }}
                        className={`py-2 rounded-lg border text-xs font-bold cursor-pointer transition ${
                          settings.assist.fastLateMode === fm.id ? 'bg-[#172033] text-white border-[#172033]' : 'bg-slate-50 text-slate-700 border-slate-200'
                        }`}
                      >
                        {fm.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="rounded-2xl bg-white/80 border border-slate-200/80 p-4">
                <div className="text-xs font-bold text-slate-700 mb-2">电脑端观赏画框模式</div>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => { soundEngine.playUiTone('click'); setAs({ viewportFrame: 'full' }); }}
                    className={`p-3 rounded-xl border text-left transition cursor-pointer ${
                      settings.assist.viewportFrame !== 'phone'
                        ? 'bg-[#172033] text-white border-[#172033]'
                        : 'bg-slate-50 text-slate-700 border-slate-200'
                    }`}
                  >
                    <div className="text-xs font-bold">全屏剧场视野（默认）</div>
                    <div className={`text-[10.5px] mt-0.5 ${settings.assist.viewportFrame !== 'phone' ? 'text-sky-200' : 'text-slate-500'}`}>
                      铺满整个屏幕，手机/平板游玩与电脑沉浸观赏
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => { soundEngine.playUiTone('click'); setAs({ viewportFrame: 'phone' }); }}
                    className={`p-3 rounded-xl border text-left transition cursor-pointer ${
                      settings.assist.viewportFrame === 'phone'
                        ? 'bg-[#172033] text-white border-[#172033]'
                        : 'bg-slate-50 text-slate-700 border-slate-200'
                    }`}
                  >
                    <div className="text-xs font-bold">19.5:9 手机横屏画框</div>
                    <div className={`text-[10.5px] mt-0.5 ${settings.assist.viewportFrame === 'phone' ? 'text-amber-200' : 'text-slate-500'}`}>
                      桌面端直观呈现真实手机 6 指宽屏比例
                    </div>
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer Confirm */}
        <div className="shrink-0 px-5 sm:px-7 py-3.5 bg-[#FAF8F4] border-t border-slate-200/80 flex items-center justify-between gap-3">
          <div className="text-[11px] font-mono text-slate-500 truncate">
            SPD {settings.gameplay.noteSpeed.toFixed(1)} · OFF {settings.gameplay.audioOffsetMs}ms · SE {SOUND_PACKS.find((p) => p.id === settings.audio.pack)?.nameZh}
          </div>
          <button
            type="button"
            onClick={() => { soundEngine.playUiTone('click'); onClose(); }}
            className="px-6 py-2.5 rounded-full bg-[#172033] hover:bg-[#233252] text-white text-xs font-bold tracking-wide shadow-sm transition cursor-pointer"
          >
            保存并返回
          </button>
        </div>
      </div>
    </div>
  );
};
