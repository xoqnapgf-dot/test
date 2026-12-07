import React, { useEffect, useRef, useState } from 'react';
import type { GameSettings, LyricsMode, PcFlickMode } from '../state/settings';
import {
  DEFAULT_SETTINGS,
  formatKeyCode,
  HIT_FX_STYLES,
  KEY_PRESETS,
  NOTE_SKINS,
  UI_THEMES,
} from '../state/settings';
import { getApproachSec, renderMiniPreview } from '../game/renderer';
import { STAGE_BG_URLS } from '../data/songMeta';
import { sfxEngine } from '../audio/sfxEngine';
import { CloseIcon, CompassIcon, GearIcon } from './BrassIcons';
import { BrassToggle, OperaFader } from './OperaControls';

interface SettingsModalProps {
  settings: GameSettings;
  onChange: (patch: Partial<GameSettings>) => void;
  onClose: () => void;
}

type StudioTab = 'lane' | 'visual' | 'controls' | 'practice';

export const SettingsModal: React.FC<SettingsModalProps> = ({ settings, onChange, onClose }) => {
  const [tab, setTab] = useState<StudioTab>('lane');
  const [rebindingSlot, setRebindingSlot] = useState<number | null>(null);
  const previewCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const settingsRef = useRef(settings);
  settingsRef.current = settings;

  // Live 60fps Mini 3D Stage Preview reflecting every slider/skin/FX change instantaneously!
  useEffect(() => {
    const canvas = previewCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const bgImg = new Image();
    bgImg.src = STAGE_BG_URLS.chorus;

    let raf = 0;
    const t0 = performance.now() / 1000;
    const render = () => {
      raf = requestAnimationFrame(render);
      const rect = canvas.getBoundingClientRect();
      if (rect.width < 10 || rect.height < 10) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const pw = Math.round(rect.width * dpr);
      const ph = Math.round(rect.height * dpr);
      if (canvas.width !== pw || canvas.height !== ph) {
        canvas.width = pw;
        canvas.height = ph;
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      renderMiniPreview(ctx, rect.width, rect.height, settingsRef.current, performance.now() / 1000 - t0, bgImg);
    };
    raf = requestAnimationFrame(render);
    return () => cancelAnimationFrame(raf);
  }, []);

  // Key rebinding capture
  useEffect(() => {
    if (rebindingSlot === null) return;
    const onKey = (ev: KeyboardEvent) => {
      ev.preventDefault();
      ev.stopPropagation();
      if (ev.code === 'Escape') { setRebindingSlot(null); return; }
      const next = [...settings.pcKeys] as [string, string, string, string, string, string];
      const existing = next.indexOf(ev.code);
      if (existing !== -1 && existing !== rebindingSlot) next[existing] = next[rebindingSlot];
      next[rebindingSlot] = ev.code;
      onChange({ pcKeys: next });
      sfxEngine.play('tapPerfect', settings);
      setRebindingSlot(null);
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [onChange, rebindingSlot, settings]);

  const approachMs = Math.round(getApproachSec(settings.noteSpeed) * 1000);

  const tabs: { id: StudioTab; label: string }[] = [
    { id: 'lane', label: '手感与轨道' },
    { id: 'visual', label: '皮肤与特效' },
    { id: 'controls', label: '键位与联动' },
    { id: 'practice', label: '练谱与主题' },
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/72 p-3 sm:p-5 backdrop-blur-md"
      onClick={(e) => { if (e.target === e.currentTarget && rebindingSlot === null) onClose(); }}
    >
      <div
        className="animate-drawer-in folio-panel grid max-h-[92vh] w-full max-w-5xl overflow-hidden rounded-3xl text-[#F5EFE3] lg:grid-cols-12"
        style={{ boxShadow: 'inset 0 0 0 1px rgba(var(--sf-accent-rgb), 0.36), 0 36px 96px rgba(0,0,0,0.85)' }}
      >
        {/* LEFT 5 COLS: LIVE 60FPS MINI 3D STAGE PREVIEW */}
        <div className="relative hidden flex-col justify-between overflow-hidden bg-[#0A090C] lg:col-span-5 lg:flex">
          <canvas ref={previewCanvasRef} className="absolute inset-0 h-full w-full" />
          <div className="pointer-events-none relative z-10 p-5">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-black/62 px-3 py-1 font-mono text-xs text-[var(--sf-accent)] backdrop-blur-sm">
              <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
              实时舞台预览 · 88 BPM
            </span>
          </div>
          <div className="pointer-events-none relative z-10 bg-gradient-to-t from-black/88 via-black/48 to-transparent p-5 pt-16">
            <div className="font-editorial text-sm italic text-[#F5E7C4]">
              当前配置即时生效（固定判定线）
            </div>
            <div className="mt-1.5 flex flex-wrap gap-1.5 font-mono text-xs text-[#F2E9D6]/85">
              <span className="rounded-full bg-white/10 px-2.5 py-0.5">流速 {settings.noteSpeed.toFixed(1)}</span>
              <span className="rounded-full bg-white/10 px-2.5 py-0.5">
                {NOTE_SKINS.find((s) => s.id === settings.noteSkin)?.name}
              </span>
              <span className="rounded-full bg-white/10 px-2.5 py-0.5">
                {HIT_FX_STYLES.find((s) => s.id === settings.hitFxStyle)?.name}
              </span>
              {settings.mirrorMode && (
                <span className="rounded-full bg-[#E3C27A]/25 px-2.5 py-0.5 text-[#FCE396]">镜像</span>
              )}
            </div>
          </div>
        </div>

        {/* RIGHT 7 COLS: TACTILE TABBED ATELIER */}
        <div className="flex max-h-[92vh] flex-col lg:col-span-7">
          {/* Header */}
          <div className="flex items-center justify-between px-6 pt-5 pb-3">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-white/[0.07] text-[var(--sf-accent)]">
                <GearIcon size={19} />
              </span>
              <div>
                <div className="font-editorial text-xs italic tracking-[0.2em] text-[var(--sf-accent)]">
                  Stage Atelier
                </div>
                <h2 className="text-xl font-black tracking-wide">舞台工坊与个性化</h2>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="关闭设置"
              className="flex h-9 w-9 items-center justify-center rounded-full bg-white/[0.07] text-[#EFE5D2] transition hover:bg-white/[0.16]"
            >
              <CloseIcon size={17} />
            </button>
          </div>

          {/* Rounded pill tabs */}
          <div className="px-6 pb-3">
            <div className="grid grid-cols-4 gap-1 rounded-full bg-black/38 p-1">
              {tabs.map((t) => {
                const active = tab === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => { setTab(t.id); sfxEngine.play('uiClick', settings); }}
                    className="rounded-full py-2 text-xs font-bold transition-all"
                    style={{
                      background: active ? 'linear-gradient(135deg, rgba(var(--sf-accent-rgb), 0.30), rgba(var(--sf-accent-rgb), 0.14))' : 'transparent',
                      color: active ? '#FFFFFF' : 'rgba(235,225,208,0.62)',
                      boxShadow: active ? 'inset 0 0 0 1px rgba(var(--sf-accent-rgb), 0.55)' : 'none',
                    }}
                  >
                    {t.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Tab content (comfortably fits without cramped scrolling!) */}
          <div className="flex-1 overflow-y-auto px-6 py-2">
            {tab === 'lane' && (
              <div className="flex flex-col gap-4 pb-3">
                <div className="folio-soft flex flex-col gap-4 rounded-2xl p-4">
                  <OperaFader
                    label="音符下落流速"
                    sub={`PJSK 标度 · 视野 ${approachMs}ms`}
                    valueText={settings.noteSpeed.toFixed(1)}
                    value={settings.noteSpeed}
                    min={5.0}
                    max={12.0}
                    step={0.1}
                    onChange={(v) => onChange({ noteSpeed: v })}
                    onStep={(d) => onChange({ noteSpeed: Math.max(5, Math.min(12, Number((settings.noteSpeed + d).toFixed(1)))) })}
                    stepDelta={0.2}
                  />
                  <OperaFader
                    label="音符厚度缩放"
                    sub="Note Scale"
                    valueText={`${Math.round(settings.noteScale * 100)}%`}
                    value={Math.round(settings.noteScale * 100)}
                    min={80}
                    max={125}
                    color="#7FD4FF"
                    onChange={(v) => onChange({ noteScale: v / 100 })}
                  />
                  <OperaFader
                    label="轨道宽度比例"
                    sub="Lane Width"
                    valueText={`${Math.round(settings.laneWidthScale * 100)}%`}
                    value={Math.round(settings.laneWidthScale * 100)}
                    min={85}
                    max={115}
                    color="#7FD4FF"
                    onChange={(v) => onChange({ laneWidthScale: v / 100 })}
                  />
                  <OperaFader
                    label="固定判定线高度微调"
                    sub="适合不同屏幕与坐姿"
                    valueText={`${settings.judgeLineOffset > 0 ? `+${settings.judgeLineOffset}` : settings.judgeLineOffset}%`}
                    value={settings.judgeLineOffset}
                    min={-6}
                    max={5}
                    step={1}
                    color="#E8C778"
                    onChange={(v) => onChange({ judgeLineOffset: v })}
                  />
                  <div className="grid gap-4 sm:grid-cols-2">
                    <OperaFader
                      label="油画背景亮度"
                      valueText={`${Math.round(settings.bgBrightness * 100)}%`}
                      value={Math.round(settings.bgBrightness * 100)}
                      min={15}
                      max={92}
                      onChange={(v) => onChange({ bgBrightness: v / 100 })}
                    />
                    <OperaFader
                      label="轨道绒布遮光度"
                      valueText={`${Math.round(settings.laneOpacity * 100)}%`}
                      value={Math.round(settings.laneOpacity * 100)}
                      min={45}
                      max={95}
                      onChange={(v) => onChange({ laneOpacity: v / 100 })}
                    />
                  </div>
                </div>

                <div className="grid gap-2 sm:grid-cols-2">
                  <BrassToggle
                    checked={settings.showSimLines}
                    onChange={(v) => onChange({ showSimLines: v })}
                    label="同时押连线 (Sim-Line)"
                    desc="金/白细线连接同拍音符"
                  />
                  <BrassToggle
                    checked={settings.showKeyHints}
                    onChange={(v) => onChange({ showKeyHints: v })}
                    label="底标琴键提示"
                    desc="在判定线下方显示键帽"
                  />
                </div>
              </div>
            )}

            {tab === 'visual' && (
              <div className="flex flex-col gap-3 pb-2">
                {/* 4 Note Skins */}
                <div>
                  <div className="mb-1.5 text-xs font-bold text-[var(--sf-accent)]">立体音符皮肤（4 套 · 左侧实时预览）</div>
                  <div className="grid gap-2 sm:grid-cols-2">
                    {NOTE_SKINS.map((sk) => {
                      const active = settings.noteSkin === sk.id;
                      return (
                        <button
                          key={sk.id}
                          type="button"
                          onClick={() => { onChange({ noteSkin: sk.id }); sfxEngine.play('tapPerfect', settings); }}
                          className="rounded-xl px-3 py-2 text-left transition-all"
                          style={{
                            background: active ? 'rgba(var(--sf-accent-rgb), 0.16)' : 'rgba(255,248,232,0.035)',
                            boxShadow: active ? 'inset 0 0 0 1.5px var(--sf-accent)' : 'inset 0 0 0 1px rgba(255,248,232,0.09)',
                          }}
                        >
                          <div className="mb-1.5 flex gap-1.5">
                            {sk.swatches.map((c) => (
                              <span key={c} className="h-2.5 flex-1 rounded-full shadow-inner" style={{ backgroundColor: c }} />
                            ))}
                          </div>
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-[13px] font-bold text-[#FFF9EC]">{sk.name}</span>
                            <span className="text-xs text-[var(--sf-accent)]">{sk.tag}</span>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* 4 Hit FX Styles */}
                <div>
                  <div className="mb-1.5 text-xs font-bold text-[var(--sf-accent)]">打击爆发特效风格（4 套）</div>
                  <div className="grid gap-2 sm:grid-cols-2">
                    {HIT_FX_STYLES.map((fx) => {
                      const active = settings.hitFxStyle === fx.id;
                      return (
                        <button
                          key={fx.id}
                          type="button"
                          onClick={() => { onChange({ hitFxStyle: fx.id }); sfxEngine.play('critTap', settings); }}
                          className="rounded-xl px-3 py-2 text-left transition"
                          style={{
                            background: active ? 'rgba(var(--sf-accent-rgb), 0.16)' : 'rgba(255,248,232,0.03)',
                            boxShadow: active ? 'inset 0 0 0 1.5px var(--sf-accent)' : 'inset 0 0 0 1px rgba(255,248,232,0.08)',
                          }}
                        >
                          <div className="text-[13px] font-bold text-[#FFF9EC]">{fx.name}</div>
                          <div className="mt-0.5 text-xs leading-snug text-[#E8DEC8]/66">{fx.desc}</div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="folio-soft rounded-xl px-3.5 py-2.5">
                  <OperaFader
                    label="飞散粒子密度"
                    sub="星芒与火花数量"
                    valueText={`${Math.round(settings.particleDensity * 100)}%`}
                    value={Math.round(settings.particleDensity * 100)}
                    min={30}
                    max={160}
                    onChange={(v) => onChange({ particleDensity: v / 100 })}
                  />
                </div>

                <div className="grid gap-2 sm:grid-cols-2">
                  <BrassToggle checked={settings.showSpotlights} onChange={(v) => onChange({ showSpotlights: v })} label="舞台体积聚光灯" />
                  <BrassToggle checked={settings.showGuideRibbons} onChange={(v) => onChange({ showGuideRibbons: v })} label="GUIDE 叙事光带" />
                  <BrassToggle checked={settings.showCutIns} onChange={(v) => onChange({ showCutIns: v })} label="乐章人物 Cut-In" />
                  <BrassToggle checked={settings.showStageBalance} onChange={(v) => onChange({ showStageBalance: v })} label="天际机械黄铜天平" />
                </div>
              </div>
            )}

            {tab === 'controls' && (
              <div className="flex flex-col gap-4 pb-3">
                <div className="folio-soft rounded-2xl p-4">
                  <div className="mb-2 flex items-center justify-between">
                    <span className="text-[13px] font-bold text-[#FFF9EC]">PC 6 键自定义键位</span>
                    <span className="text-xs text-[#E8DEC8]/62">点击任意键帽重设</span>
                  </div>
                  <div className="my-2.5 grid grid-cols-6 gap-2">
                    {settings.pcKeys.map((code, idx) => {
                      const waiting = rebindingSlot === idx;
                      const isLeft = idx < 3;
                      return (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => setRebindingSlot(waiting ? null : idx)}
                          className="flex flex-col items-center justify-center rounded-xl py-3 transition active:scale-95"
                          style={{
                            background: waiting
                              ? 'rgba(245,206,107,0.32)'
                              : isLeft ? 'rgba(228,99,66,0.16)' : 'rgba(74,182,242,0.16)',
                            boxShadow: waiting
                              ? 'inset 0 0 0 2px #FFF4CE'
                              : `inset 0 0 0 1px ${isLeft ? 'rgba(228,99,66,0.58)' : 'rgba(74,182,242,0.58)'}`,
                          }}
                        >
                          <span className="font-mono text-xs text-[#E8DEC8]/65">{isLeft ? `L${3 - idx}` : `R${idx - 2}`}</span>
                          <span className="mt-0.5 font-mono text-lg font-extrabold text-white">
                            {waiting ? '…' : formatKeyCode(code)}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                  {rebindingSlot !== null && (
                    <p className="mb-2 text-center text-xs font-semibold text-[#F8DA82]">
                      请按下新的键盘按键（按 ESC 取消）
                    </p>
                  )}
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {KEY_PRESETS.map((pr) => (
                      <button
                        key={pr.label}
                        type="button"
                        onClick={() => {
                          onChange({ pcKeys: [...pr.keys] as [string, string, string, string, string, string] });
                          sfxEngine.play('uiClick', settings);
                        }}
                        className="rounded-full bg-white/[0.07] px-3 py-1 font-mono text-xs text-[#EFE5D2] transition hover:bg-white/[0.16]"
                      >
                        {pr.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="folio-soft rounded-2xl p-4">
                  <div className="mb-2.5 flex items-center gap-2 text-[13px] font-bold text-[#FFF9EC]">
                    <CompassIcon size={16} className="text-[var(--sf-accent)]" />
                    <span>PC 键鼠联动与 FLICK 方案</span>
                  </div>
                  <div className="grid gap-2">
                    {(
                      [
                        { id: 'hybrid' as PcFlickMode, name: '键鼠联动 + 一键兼容（推荐）', desc: '按轨键、Space/方向键、或甩动鼠标黄铜圆规皆可斩击 Flick；按住鼠标可拖弯滑条。' },
                        { id: 'tap-assist' as PcFlickMode, name: '纯键盘一键直触', desc: '关闭鼠标斩击，6 键按下即判 Flick，最适合笔记本与纯键盘 6K 玩家。' },
                        { id: 'strict' as PcFlickMode, name: '硬核键鼠 / 双键 Flick', desc: 'Flick 须甩动鼠标或配合 Space/Shift/方向键才判 PERFECT（仅按轨键判 GREAT）。' },
                      ] as const
                    ).map((fm) => {
                      const active = settings.pcFlickMode === fm.id;
                      return (
                        <button
                          key={fm.id}
                          type="button"
                          onClick={() => {
                            onChange({ pcFlickMode: fm.id, mouseHybridEnabled: fm.id !== 'tap-assist' });
                            sfxEngine.play('uiClick', settings);
                          }}
                          className="rounded-xl px-3.5 py-2.5 text-left transition"
                          style={{
                            background: active ? 'rgba(var(--sf-accent-rgb), 0.16)' : 'rgba(0,0,0,0.22)',
                            boxShadow: active ? 'inset 0 0 0 1.5px var(--sf-accent)' : 'inset 0 0 0 1px rgba(255,248,232,0.08)',
                          }}
                        >
                          <div className="text-[13px] font-bold text-[#FFF9EC]">{fm.name}</div>
                          <div className="mt-0.5 text-xs text-[#E8DEC8]/68">{fm.desc}</div>
                        </button>
                      );
                    })}
                  </div>
                  {settings.mouseHybridEnabled && (
                    <div className="mt-3 pt-3" style={{ borderTop: '1px solid rgba(255,248,232,0.09)' }}>
                      <OperaFader
                        label="鼠标甩动 Flick 灵敏度"
                        valueText={`${settings.mouseFlickSensitivity.toFixed(1)}×`}
                        value={settings.mouseFlickSensitivity}
                        min={0.6}
                        max={1.8}
                        step={0.1}
                        onChange={(v) => onChange({ mouseFlickSensitivity: v })}
                      />
                    </div>
                  )}
                </div>
              </div>
            )}

            {tab === 'practice' && (
              <div className="flex flex-col gap-4 pb-3">
                {/* 3 Bespoke UI Salon Material Themes */}
                <div>
                  <div className="mb-2 text-xs font-bold text-[var(--sf-accent)]">界面材质主题（3 套 · 实时换装）</div>
                  <div className="grid gap-2.5 sm:grid-cols-3">
                    {UI_THEMES.map((th) => {
                      const active = settings.uiTheme === th.id;
                      return (
                        <button
                          key={th.id}
                          type="button"
                          onClick={() => { onChange({ uiTheme: th.id }); sfxEngine.play('uiClick', settings); }}
                          className="rounded-2xl p-3.5 text-left transition"
                          style={{
                            background: th.surface,
                            boxShadow: active ? `inset 0 0 0 2px ${th.accent}` : 'inset 0 0 0 1px rgba(255,248,232,0.12)',
                          }}
                        >
                          <div className="mb-2 flex items-center gap-1.5">
                            <span className="h-3.5 w-3.5 rounded-full" style={{ backgroundColor: th.accent }} />
                            <span className="h-3.5 w-3.5 rounded-full" style={{ backgroundColor: th.secondary }} />
                          </div>
                          <div className="text-[13px] font-bold text-white">{th.name}</div>
                          <div className="mt-0.5 text-xs text-[#E8DEC8]/68">{th.subtitle}</div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Playback speed & Lyrics placement */}
                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="folio-soft rounded-2xl p-3.5">
                    <div className="mb-2 text-xs font-bold text-[#FFF9EC]">曲速倍速（练谱 / 挑战）</div>
                    <div className="grid grid-cols-3 gap-1.5">
                      {([0.75, 1, 1.25] as const).map((rt) => (
                        <button
                          key={rt}
                          type="button"
                          onClick={() => { onChange({ playbackRate: rt }); sfxEngine.play('uiClick', settings); }}
                          className="rounded-full py-1.5 font-mono text-xs font-bold transition"
                          style={{
                            background: settings.playbackRate === rt ? 'rgba(var(--sf-accent-rgb), 0.28)' : 'rgba(0,0,0,0.28)',
                            color: settings.playbackRate === rt ? '#FFFFFF' : '#E8DEC8',
                            boxShadow: settings.playbackRate === rt ? 'inset 0 0 0 1px var(--sf-accent)' : 'none',
                          }}
                        >
                          {rt === 1 ? '1.0× 标准' : `${rt}×`}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="folio-soft rounded-2xl p-3.5">
                    <div className="mb-2 text-xs font-bold text-[#FFF9EC]">三语同步歌词字幕</div>
                    <div className="grid grid-cols-3 gap-1.5">
                      {([['stage', '侧翼'], ['compact', '顶部'], ['off', '关闭']] as [LyricsMode, string][]).map(([m, lbl]) => (
                        <button
                          key={m}
                          type="button"
                          onClick={() => { onChange({ lyricsMode: m }); sfxEngine.play('uiClick', settings); }}
                          className="rounded-full py-1.5 text-xs font-bold transition"
                          style={{
                            background: settings.lyricsMode === m ? 'rgba(var(--sf-accent-rgb), 0.28)' : 'rgba(0,0,0,0.28)',
                            color: settings.lyricsMode === m ? '#FFFFFF' : '#E8DEC8',
                            boxShadow: settings.lyricsMode === m ? 'inset 0 0 0 1px var(--sf-accent)' : 'none',
                          }}
                        >
                          {lbl}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="grid gap-2 sm:grid-cols-2">
                  <BrassToggle checked={settings.mirrorMode} onChange={(v) => onChange({ mirrorMode: v })} label="谱面镜像翻转 (MIRROR)" desc="左右反转音符与 Flick 方向，防手癖" />
                  <BrassToggle checked={settings.noFail} onChange={(v) => onChange({ noFail: v })} label="无败演练模式 (NO-FAIL)" desc="生命归零不中断演出" />
                  <BrassToggle checked={settings.showErrorBar} onChange={(v) => onChange({ showErrorBar: v })} label="实时误差游标条" desc="判定字下方显示毫秒落点刻痕" />
                  <BrassToggle checked={settings.showFastLate} onChange={(v) => onChange({ showFastLate: v })} label="FAST / LATE 毫秒提示" desc="实时标示偏早与偏晚毫秒数" />
                </div>
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="flex items-center justify-between px-6 py-4" style={{ borderTop: '1px solid rgba(255,248,232,0.10)' }}>
            <button
              type="button"
              onClick={() => { onChange({ ...DEFAULT_SETTINGS }); sfxEngine.play('uiClick', settings); }}
              className="rounded-full px-3.5 py-1.5 text-xs text-[#E8DEC8]/72 transition hover:bg-white/[0.08] hover:text-[#F49A82]"
            >
              恢复默认
            </button>
            <button
              type="button"
              onClick={() => { sfxEngine.play('uiConfirm', settings); onClose(); }}
              className="rounded-full px-6 py-2 text-xs font-black tracking-[0.18em] text-[#1A1309] shadow-md transition hover:brightness-105"
              style={{ background: 'linear-gradient(135deg, #F7E1A4 0%, #D9AC54 100%)' }}
            >
              完成保存
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
