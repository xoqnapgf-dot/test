import { useEffect, useState } from 'react';
import {
  Compass,
  Layers,
  Sparkles,
  BookOpen,
  Play,
  Pause,
  ChevronLeft,
  ChevronRight,
  Volume2,
  VolumeX,
  RotateCw,
  Route,
  Maximize2,
  Minimize2,
  Cpu,
  MapPin,
  Sliders,
  Video,
} from 'lucide-react';
import {
  CHAPTERS,
  LANDMARKS,
  LandmarkNode,
  STRATA_CONFIG,
  StratumId,
} from './data/whiteLightData';
import { TransfiniteMap3D } from './components/TransfiniteMap3D';
import { LabTabId, TransfiniteLabsModal } from './components/TransfiniteLabsModal';
import { ChapterCodexModal } from './components/ChapterCodexModal';
import { soundEngine } from './utils/soundEngine';

export function App() {
  const [selectedLandmark, setSelectedLandmark] = useState<LandmarkNode>(
    LANDMARKS.find((l) => l.id === 'hilbert-hotel') || LANDMARKS[0]
  );
  const [activeStratumFilter, setActiveStratumFilter] = useState<StratumId | 'all'>('all');
  const [isExplodedView, setIsExplodedView] = useState<boolean>(false);
  const [isTourPlaying, setIsTourPlaying] = useState<boolean>(false);
  const [isAutoRotate, setIsAutoRotate] = useState<boolean>(true);
  const [showTrajectorySpline, setShowTrajectorySpline] = useState<boolean>(true);
  const [isSoundOn, setIsSoundOn] = useState<boolean>(false);

  // Inspector & Drawer states (auto-collapse left panel on narrow mobile screens)
  const [inspectorTab, setInspectorTab] = useState<'topology' | 'math' | 'chapters'>('topology');
  const [isLeftPanelOpen, setIsLeftPanelOpen] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 900 : true
  );
  const [isRightPanelOpen, setIsRightPanelOpen] = useState<boolean>(true);
  const [isCleanHudMode, setIsCleanHudMode] = useState<boolean>(false);

  // Modals
  const [isLabsOpen, setIsLabsOpen] = useState<boolean>(false);
  const [activeLabTab, setActiveLabTab] = useState<LabTabId>('hilbert');
  const [isCodexOpen, setIsCodexOpen] = useState<boolean>(false);

  // Camera preset trigger
  const [cameraPresetTrigger, setCameraPresetTrigger] = useState<{
    preset: 'overview' | 'flipside' | 'mainside' | 'earth' | 'zenith';
    seq: number;
  } | null>(null);

  // Automated Cinematic Tour
  useEffect(() => {
    if (!isTourPlaying) return;
    const timer = setInterval(() => {
      setSelectedLandmark((prev) => {
        const idx = LANDMARKS.findIndex((l) => l.id === prev.id);
        const nextIdx = (idx + 1) % LANDMARKS.length;
        soundEngine.playHarmonicChime(440 + nextIdx * 24);
        return LANDMARKS[nextIdx];
      });
    }, 6200);
    return () => clearInterval(timer);
  }, [isTourPlaying]);

  const handleSelectLandmark = (lm: LandmarkNode) => {
    setSelectedLandmark(lm);
    setIsRightPanelOpen(true);
  };

  const stepLandmark = (delta: number) => {
    soundEngine.playMechanicalClick(820);
    const idx = LANDMARKS.findIndex((l) => l.id === selectedLandmark.id);
    const nextIdx = (idx + delta + LANDMARKS.length) % LANDMARKS.length;
    setSelectedLandmark(LANDMARKS[nextIdx]);
  };

  const currentStratumConfig = STRATA_CONFIG[selectedLandmark.stratum];
  const linkedChapters = CHAPTERS.filter((ch) =>
    selectedLandmark.chapters.includes(ch.number)
  );
  const currentIndex = LANDMARKS.findIndex((l) => l.id === selectedLandmark.id);

  return (
    <div className="relative w-screen h-screen overflow-hidden bg-[#04060d] text-slate-100 flex flex-col">
      {/* =================================================================== */}
      {/* TOP BRASS ASTROLABE COMMAND HEADER (Single Non-Overlapping Bar)     */}
      {/* =================================================================== */}
      <header className="relative z-30 shrink-0 flex items-center justify-between gap-2 px-3 md:px-4 py-2 bg-slate-950/92 border-b border-amber-500/35 backdrop-blur-xl shadow-[0_6px_28px_rgba(0,0,0,0.75)]">
        {/* Left: Brand Identity */}
        <div className="flex items-center gap-2.5 min-w-0">
          <div
            className="w-8 h-8 md:w-9 md:h-9 rounded-xl border border-amber-300/60 flex items-center justify-center shadow-[0_0_18px_rgba(251,191,36,0.35)] shrink-0"
            style={{
              background:
                'radial-gradient(circle at 30% 30%, #fef08a 0%, #f59e0b 55%, #78350f 100%)',
            }}
          >
            <Compass className="w-4 h-4 md:w-5 md:h-5 text-slate-950" />
          </div>
          <div className="min-w-0 overflow-hidden">
            <div className="flex items-center gap-2">
              <h1 className="text-xs sm:text-sm md:text-base font-extrabold tracking-wider text-white uppercase truncate">
                WHITE LIGHT <span className="hidden sm:inline text-amber-300 font-mono">// CIMÖN 3D ATLAS</span>
              </h1>
              <span className="hidden md:inline-block px-1.5 py-0.5 text-[10px] font-mono rounded bg-amber-400/15 text-amber-200 border border-amber-300/35 shrink-0">
                Rudy Rucker · 1980
              </span>
            </div>
            <p className="text-[10px] text-slate-400 hidden lg:block truncate">
              《白光》超限宇宙四层立体拓扑沙盘 · 康托尔连续统、希尔伯特旅馆与 Mount On 全息地图
            </p>
          </div>
        </div>

        {/* Center: Stratum Camera Quick-Switch Pills */}
        <div className="hidden xl:flex items-center gap-1 p-1 rounded-xl bg-slate-900/90 border border-slate-800 shrink-0">
          {[
            { id: 'all' as const, label: '全景沙盘 (All)', preset: 'overview' as const },
            { id: 'whitelight' as const, label: 'IV·白光 (Ω=0)', preset: 'zenith' as const },
            { id: 'flipside' as const, label: 'III·反面 (Mount On)', preset: 'flipside' as const },
            { id: 'mainside' as const, label: 'II·正面 (Mainside)', preset: 'mainside' as const },
            { id: 'earth' as const, label: 'I·地球 (Bernco)', preset: 'earth' as const },
          ].map((item) => {
            const active = activeStratumFilter === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  soundEngine.playMechanicalClick(720);
                  setActiveStratumFilter(item.id);
                  setCameraPresetTrigger({ preset: item.preset, seq: Date.now() });
                }}
                className={`px-2.5 py-1 rounded-lg text-xs font-mono transition-all whitespace-nowrap ${
                  active
                    ? 'bg-amber-400 text-slate-950 font-bold shadow-[0_0_14px_rgba(251,191,36,0.45)]'
                    : 'text-slate-300 hover:text-white hover:bg-slate-800/70'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>

        {/* Right: Primary Interactive Actions */}
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => {
              soundEngine.playHarmonicChime(isExplodedView ? 440 : 660);
              setIsExplodedView((v) => !v);
            }}
            className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-medium border transition-all whitespace-nowrap ${
              isExplodedView
                ? 'bg-emerald-400/20 border-emerald-300 text-emerald-200 shadow-[0_0_18px_rgba(52,211,153,0.35)]'
                : 'bg-slate-900/90 border-slate-700 text-slate-200 hover:border-amber-300/60'
            }`}
            title="展开或收拢四层宇宙垂直剖面"
          >
            <Layers className="w-3.5 h-3.5 text-emerald-300 shrink-0" />
            <span className="hidden sm:inline">
              {isExplodedView ? '收拢地层剖面' : '地层爆炸剖面'}
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              soundEngine.playHarmonicChime(587.33);
              setIsLabsOpen(true);
            }}
            className="flex items-center gap-1.5 px-2 sm:px-2.5 py-1.5 rounded-xl text-xs font-semibold bg-amber-400/20 border border-amber-300/60 text-amber-200 hover:bg-amber-400 hover:text-slate-950 transition shadow-[0_0_15px_rgba(251,191,36,0.25)] whitespace-nowrap"
          >
            <Sliders className="w-3.5 h-3.5 shrink-0" />
            <span className="sm:hidden">数学实验</span>
            <span className="hidden sm:inline">超限数学实验室</span>
          </button>

          <button
            type="button"
            onClick={() => {
              soundEngine.playMechanicalClick(880);
              setIsCodexOpen(true);
            }}
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-medium bg-slate-900/90 border border-slate-700 text-slate-200 hover:border-amber-300/60 transition whitespace-nowrap"
          >
            <BookOpen className="w-3.5 h-3.5 text-amber-300 shrink-0" />
            <span className="hidden sm:inline">全书27章典籍</span>
          </button>

          <button
            type="button"
            onClick={() => {
              const enabled = soundEngine.toggleAmbient();
              setIsSoundOn(enabled);
            }}
            className={`p-1.5 md:p-2 rounded-xl border transition ${
              isSoundOn
                ? 'bg-amber-400/20 border-amber-300 text-amber-200'
                : 'bg-slate-900/90 border-slate-700 text-slate-400 hover:text-slate-200'
            }`}
            title={isSoundOn ? '关闭超限泛音声景' : '开启超限泛音声景'}
          >
            {isSoundOn ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
          </button>

          <button
            type="button"
            onClick={() => setIsCleanHudMode((v) => !v)}
            className={`p-1.5 md:p-2 rounded-xl border transition ${
              isCleanHudMode
                ? 'bg-sky-400/20 border-sky-300 text-sky-200'
                : 'bg-slate-900/90 border-slate-700 text-slate-400 hover:text-slate-200'
            }`}
            title={isCleanHudMode ? '显示全部星盘面板' : '纯粹炫技全屏3D视图'}
          >
            {isCleanHudMode ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          </button>
        </div>
      </header>

      {/* =================================================================== */}
      {/* MIDDLE 3D WORKSPACE + BOUNDED LEFT/RIGHT HUD PANELS                 */}
      {/* =================================================================== */}
      <main className="relative flex-1 min-h-0 w-full overflow-hidden">
        {/* 3D WebGL Stereoscopic Map */}
        <div className="absolute inset-0 z-0">
          <TransfiniteMap3D
            selectedLandmark={selectedLandmark}
            onSelectLandmark={handleSelectLandmark}
            activeStratumFilter={activeStratumFilter}
            isExplodedView={isExplodedView}
            isTourPlaying={isTourPlaying}
            isAutoRotate={isAutoRotate}
            showTrajectorySpline={showTrajectorySpline}
            cameraPresetTrigger={cameraPresetTrigger}
          />
        </div>

        {/* LEFT PANEL: Vertical Transfinite Cardinality Ruler & Stratum Navigator */}
        {!isCleanHudMode && (
          <aside
            className={`absolute top-3 left-3 bottom-3 z-20 transition-all duration-300 ${
              isLeftPanelOpen ? 'w-68 md:w-76' : 'w-10 h-10'
            } flex flex-col rounded-2xl border border-amber-500/30 bg-slate-950/88 backdrop-blur-xl shadow-[0_12px_40px_rgba(0,0,0,0.75)] overflow-hidden`}
          >
            <div className="flex items-center justify-between px-2.5 py-2 border-b border-slate-800/90 bg-slate-900/75 shrink-0">
              {isLeftPanelOpen && (
                <div className="flex items-center gap-1.5 min-w-0">
                  <Sparkles className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                  <span className="text-[11px] font-mono uppercase tracking-wider text-amber-200 truncate">
                    TRANSFINITE STRATA · 超限基数层
                  </span>
                </div>
              )}
              <button
                type="button"
                onClick={() => setIsLeftPanelOpen((v) => !v)}
                className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
                title={isLeftPanelOpen ? '收起地层标尺' : '展开地层标尺'}
              >
                {isLeftPanelOpen ? (
                  <ChevronLeft className="w-4 h-4" />
                ) : (
                  <ChevronRight className="w-4 h-4" />
                )}
              </button>
            </div>

            {isLeftPanelOpen && (
              <div className="flex-1 overflow-y-auto p-2.5 space-y-2">
                {/* Compact Stratum Filter Pills for <XL screens */}
                <div className="flex xl:hidden flex-wrap gap-1 pb-2 border-b border-slate-800">
                  {(
                    [
                      { id: 'all', label: '全层', preset: 'overview' },
                      { id: 'whitelight', label: 'IV·白光', preset: 'zenith' },
                      { id: 'flipside', label: 'III·反面', preset: 'flipside' },
                      { id: 'mainside', label: 'II·正面', preset: 'mainside' },
                      { id: 'earth', label: 'I·地球', preset: 'earth' },
                    ] as const
                  ).map((st) => (
                    <button
                      key={st.id}
                      type="button"
                      onClick={() => {
                        setActiveStratumFilter(st.id);
                        setCameraPresetTrigger({ preset: st.preset, seq: Date.now() });
                      }}
                      className={`px-2 py-0.5 rounded text-[10px] font-mono border ${
                        activeStratumFilter === st.id
                          ? 'bg-amber-400 text-slate-950 border-amber-300 font-bold'
                          : 'bg-slate-900 border-slate-700 text-slate-300'
                      }`}
                    >
                      {st.label}
                    </button>
                  ))}
                </div>

                {(['whitelight', 'flipside', 'mainside', 'earth'] as StratumId[]).map(
                  (stratumKey) => {
                    const cfg = STRATA_CONFIG[stratumKey];
                    const stratumLandmarks = LANDMARKS.filter((l) => l.stratum === stratumKey);
                    const isCurrentStratum = selectedLandmark.stratum === stratumKey;

                    return (
                      <div
                        key={stratumKey}
                        className={`rounded-xl border transition-all overflow-hidden ${
                          isCurrentStratum
                            ? 'bg-slate-900/95 border-amber-400/50 shadow-md'
                            : 'bg-slate-950/60 border-slate-800/80'
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => {
                            soundEngine.playMechanicalClick(680);
                            setActiveStratumFilter(
                              activeStratumFilter === stratumKey ? 'all' : stratumKey
                            );
                            if (stratumLandmarks[0]) {
                              setSelectedLandmark(stratumLandmarks[0]);
                            }
                          }}
                          className="w-full text-left px-2.5 py-1.5 border-b border-slate-800/80 flex items-center justify-between gap-2 hover:bg-slate-900/80 transition"
                        >
                          <div className="min-w-0">
                            <div
                              className="text-xs font-bold truncate"
                              style={{ color: cfg.color }}
                            >
                              {cfg.nameZh}
                            </div>
                            <div className="text-[10px] font-mono text-slate-400 truncate">
                              {cfg.cardinalityRange}
                            </div>
                          </div>
                          <span
                            className="px-1.5 py-0.5 text-[10px] font-mono rounded border shrink-0"
                            style={{
                              borderColor: cfg.borderColor,
                              backgroundColor: cfg.badgeBg,
                              color: cfg.color,
                            }}
                          >
                            {stratumLandmarks.length}
                          </span>
                        </button>

                        <div className="p-1.5 space-y-1">
                          {stratumLandmarks.map((lm) => {
                            const active = selectedLandmark.id === lm.id;
                            return (
                              <button
                                key={lm.id}
                                type="button"
                                onClick={() => {
                                  soundEngine.playMechanicalClick(920);
                                  handleSelectLandmark(lm);
                                }}
                                className={`w-full flex items-center justify-between gap-2 px-2 py-1.5 rounded-lg text-left text-xs transition ${
                                  active
                                    ? 'bg-amber-400/20 text-amber-100 border border-amber-300/50 font-semibold'
                                    : 'text-slate-300 hover:bg-slate-900 hover:text-white border border-transparent'
                                }`}
                              >
                                <div className="flex items-center gap-1.5 min-w-0">
                                  <span
                                    className="w-2 h-2 rounded-full shrink-0"
                                    style={{ backgroundColor: lm.color }}
                                  />
                                  <span className="font-mono text-[10px] text-amber-300/90 shrink-0">
                                    {lm.code}
                                  </span>
                                  <span className="truncate">{lm.nameZh}</span>
                                </div>
                                <span className="text-[10px] font-mono text-slate-400 shrink-0">
                                  Ch.{lm.chapters[0]}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    );
                  }
                )}
              </div>
            )}
          </aside>
        )}

        {/* RIGHT PANEL: Hyper-Realistic Skeuomorphic Landmark Inspector (Bottom Drawer on Mobile, Right Dock on Desktop) */}
        {!isCleanHudMode && (
          <aside
            className={`absolute right-2.5 bottom-2.5 sm:top-3 sm:right-3 sm:bottom-3 z-20 transition-all duration-300 ${
              isRightPanelOpen
                ? 'left-2.5 sm:left-auto max-h-[43vh] sm:max-h-none sm:w-92 md:w-[400px]'
                : 'w-10 h-10'
            } flex flex-col rounded-2xl border border-amber-400/40 bg-slate-950/90 backdrop-blur-xl shadow-[0_12px_48px_rgba(0,0,0,0.85)] overflow-hidden`}
          >
            <div className="flex items-center justify-between px-3 py-2 border-b border-amber-500/25 bg-slate-900/80 shrink-0">
              <button
                type="button"
                onClick={() => setIsRightPanelOpen((v) => !v)}
                className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
                title={isRightPanelOpen ? '收起地标考据舱' : '展开地标考据舱'}
              >
                {isRightPanelOpen ? (
                  <ChevronRight className="w-4 h-4" />
                ) : (
                  <ChevronLeft className="w-4 h-4" />
                )}
              </button>
              {isRightPanelOpen && (
                <div className="flex items-center gap-2 min-w-0">
                  <span className="px-2 py-0.5 text-[10px] font-mono rounded bg-amber-400/20 text-amber-200 border border-amber-300/40">
                    {selectedLandmark.code}
                  </span>
                  <span className="text-[11px] font-mono uppercase tracking-wider text-slate-300 truncate">
                    {selectedLandmark.altitudeLabel}
                  </span>
                </div>
              )}
            </div>

            {isRightPanelOpen && (
              <div className="flex-1 overflow-y-auto">
                <div className="relative h-40 md:h-44 w-full overflow-hidden border-b border-amber-500/25 group">
                  <img
                    src={selectedLandmark.image}
                    alt={selectedLandmark.nameZh}
                    className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-700"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/35 to-transparent" />

                  <div className="absolute top-2.5 left-3 right-3 flex items-center justify-between gap-2">
                    <span
                      className="px-2 py-0.5 text-[10px] font-mono rounded border backdrop-blur-md"
                      style={{
                        borderColor: currentStratumConfig.borderColor,
                        backgroundColor: 'rgba(2, 6, 23, 0.78)',
                        color: currentStratumConfig.color,
                      }}
                    >
                      {currentStratumConfig.nameZh.split(' · ')[1]}
                    </span>
                    <span className="flex items-center gap-1 px-2 py-0.5 text-[10px] font-mono rounded bg-slate-950/85 border border-amber-400/35 text-amber-200 truncate">
                      <Video className="w-3 h-3 text-amber-300 shrink-0" />
                      <span className="truncate">{selectedLandmark.cameraShotType}</span>
                    </span>
                  </div>

                  <div className="absolute bottom-2.5 left-3.5 right-3.5">
                    <div className="text-[11px] font-mono text-amber-300">
                      基数层级：{selectedLandmark.cardinality}
                    </div>
                    <h2 className="text-base font-extrabold text-white leading-snug">
                      {selectedLandmark.nameZh}
                    </h2>
                    <div className="text-[11px] font-mono text-slate-300 truncate">
                      {selectedLandmark.nameEn}
                    </div>
                  </div>
                </div>

                {/* 3 Inspector Sub-Tabs */}
                <div className="grid grid-cols-3 gap-1 p-2 bg-slate-900/90 border-b border-slate-800 text-xs">
                  {[
                    { id: 'topology' as const, label: '空间拓扑与叙事' },
                    { id: 'math' as const, label: '超限数学与公式' },
                    {
                      id: 'chapters' as const,
                      label: `关联章节 (${linkedChapters.length})`,
                    },
                  ].map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => {
                        soundEngine.playMechanicalClick(780);
                        setInspectorTab(t.id);
                      }}
                      className={`py-1.5 px-2 rounded-lg font-medium transition ${
                        inspectorTab === t.id
                          ? 'bg-amber-400/20 text-amber-200 border border-amber-300/45 font-bold'
                          : 'text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      {t.label}
                    </button>
                  ))}
                </div>

                <div className="p-3.5 space-y-3 text-xs">
                  {inspectorTab === 'topology' && (
                    <>
                      <div className="p-3 rounded-xl bg-slate-900/90 border border-amber-500/25">
                        <div className="text-[10px] font-mono uppercase text-amber-300 mb-1">
                          SPATIAL TOPOLOGY · 三维流形坐标定位
                        </div>
                        <p className="text-slate-200 leading-relaxed">
                          {selectedLandmark.spatialTopology}
                        </p>
                      </div>

                      <div className="space-y-1.5">
                        <div className="text-[10px] font-mono uppercase text-slate-400">
                          NARRATIVE CHRONICLE · 原著深度情节还原
                        </div>
                        <p className="text-slate-300 leading-relaxed">
                          {selectedLandmark.narrativeAnalysis}
                        </p>
                      </div>

                      <div className="pt-1">
                        <div className="text-[10px] font-mono uppercase text-slate-400 mb-1.5">
                          在场角色 (KEY CHARACTERS):
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          {selectedLandmark.keyCharacters.map((c) => (
                            <span
                              key={c}
                              className="px-2 py-0.5 rounded-md bg-slate-900 border border-slate-700 text-[11px] text-amber-200 font-mono"
                            >
                              {c}
                            </span>
                          ))}
                        </div>
                      </div>
                    </>
                  )}

                  {inspectorTab === 'math' && (
                    <>
                      <div className="p-3 rounded-xl bg-slate-950 border border-amber-400/40 font-mono text-center shadow-inner">
                        <div className="text-[10px] uppercase text-slate-400 mb-1">
                          CANONICAL SET THEORY EXPRESSION
                        </div>
                        <div className="text-xs sm:text-sm text-amber-300 font-bold break-all">
                          {selectedLandmark.mathFormula}
                        </div>
                      </div>

                      <div className="p-3 rounded-xl bg-slate-900/85 border border-slate-800 space-y-1.5">
                        <div className="text-[10px] font-mono uppercase text-emerald-300">
                          MATHEMATICAL PRINCIPLE · 数学与物理机制
                        </div>
                        <p className="text-slate-200 leading-relaxed">
                          {selectedLandmark.mathPrinciple}
                        </p>
                      </div>

                      {selectedLandmark.interactiveLabId && (
                        <button
                          type="button"
                          onClick={() => {
                            soundEngine.playHarmonicChime(660);
                            setActiveLabTab(selectedLandmark.interactiveLabId!);
                            setIsLabsOpen(true);
                          }}
                          className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-gradient-to-r from-amber-400 to-amber-500 text-slate-950 font-bold text-xs shadow-lg hover:brightness-110 transition"
                        >
                          <Cpu className="w-4 h-4" />
                          <span>打开该节点的交互式超限数学模拟器</span>
                        </button>
                      )}
                    </>
                  )}

                  {inspectorTab === 'chapters' && (
                    <div className="space-y-2.5">
                      {linkedChapters.map((ch) => (
                        <div
                          key={ch.number}
                          className="p-3 rounded-xl bg-slate-900/90 border border-slate-800 space-y-1.5"
                        >
                          <div className="flex items-center justify-between">
                            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-amber-400/15 text-amber-300 border border-amber-400/30">
                              Part {ch.part} · Chapter {ch.number}
                            </span>
                            <span className="text-[10px] font-mono text-slate-400">
                              {ch.cardinalityLevel}
                            </span>
                          </div>
                          <div className="font-bold text-white">
                            {ch.titleZh} ({ch.titleEn})
                          </div>
                          <p className="text-slate-300 leading-relaxed text-[11px]">
                            {ch.summary}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}
          </aside>
        )}
      </main>

      {/* =================================================================== */}
      {/* BOTTOM 16-NODE CINEMATIC EXPEDITION TIMELINE SCRUBBER               */}
      {/* =================================================================== */}
      <footer className="relative z-30 shrink-0 flex flex-col gap-1.5 px-3 md:px-4 py-2 bg-slate-950/92 border-t border-amber-500/35 backdrop-blur-xl shadow-[0_-8px_32px_rgba(0,0,0,0.85)]">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => stepLandmark(-1)}
              className="p-1.5 rounded-lg bg-slate-900 border border-slate-700 text-slate-200 hover:border-amber-400"
              title="上一个地标节点"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => {
                soundEngine.playHarmonicChime(528);
                setIsTourPlaying((v) => !v);
              }}
              className={`flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-bold border transition ${
                isTourPlaying
                  ? 'bg-amber-400 text-slate-950 border-amber-300 shadow-[0_0_16px_rgba(251,191,36,0.5)]'
                  : 'bg-slate-900 text-amber-200 border-amber-400/50 hover:bg-amber-400/20'
              }`}
            >
              {isTourPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              <span>{isTourPlaying ? '暂停运镜巡礼' : '全书运镜巡礼 (Auto-Tour)'}</span>
            </button>

            <button
              type="button"
              onClick={() => stepLandmark(1)}
              className="p-1.5 rounded-lg bg-slate-900 border border-slate-700 text-slate-200 hover:border-amber-400"
              title="下一个地标节点"
            >
              <ChevronRight className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => setIsAutoRotate((v) => !v)}
              className={`hidden sm:flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-mono border transition ${
                isAutoRotate
                  ? 'bg-sky-500/20 border-sky-400/50 text-sky-200'
                  : 'bg-slate-900 border-slate-800 text-slate-400'
              }`}
            >
              <RotateCw className="w-3 h-3" />
              <span>环绕轨道</span>
            </button>

            <button
              type="button"
              onClick={() => setShowTrajectorySpline((v) => !v)}
              className={`hidden sm:flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-mono border transition ${
                showTrajectorySpline
                  ? 'bg-amber-500/20 border-amber-400/50 text-amber-200'
                  : 'bg-slate-900 border-slate-800 text-slate-400'
              }`}
            >
              <Route className="w-3 h-3" />
              <span>漫游轨迹线</span>
            </button>
          </div>

          <div className="flex items-center gap-2 text-xs font-mono">
            <MapPin className="w-3.5 h-3.5 text-amber-300 shrink-0" />
            <span className="text-amber-300 font-bold">
              [{currentIndex + 1}/{LANDMARKS.length}] {selectedLandmark.code}
            </span>
            <span className="text-white font-semibold truncate max-w-[160px] sm:max-w-xs">
              {selectedLandmark.nameZh} · {selectedLandmark.nameEn}
            </span>
          </div>
        </div>

        {/* 16-Landmark Scrubber Strip */}
        <div className="flex items-center gap-1 overflow-x-auto pb-0.5">
          {LANDMARKS.map((lm, i) => {
            const active = selectedLandmark.id === lm.id;
            return (
              <button
                key={lm.id}
                type="button"
                onClick={() => {
                  soundEngine.playMechanicalClick(740 + i * 20);
                  setSelectedLandmark(lm);
                }}
                className={`group flex-1 min-w-[68px] px-1.5 py-1 rounded-md border text-left transition-all ${
                  active
                    ? 'bg-amber-400/25 border-amber-300 text-amber-100 shadow-[0_0_12px_rgba(251,191,36,0.35)]'
                    : 'bg-slate-900/75 border-slate-800 text-slate-400 hover:border-slate-600 hover:text-slate-200'
                }`}
              >
                <div className="flex items-center justify-between gap-1 text-[9px] font-mono whitespace-nowrap">
                  <span style={{ color: lm.color }}>{lm.code}</span>
                  <span>Ch.{lm.chapters[0]}</span>
                </div>
                <div className="text-[10px] font-medium truncate">{lm.nameZh}</div>
              </button>
            );
          })}
        </div>
      </footer>

      {/* =================================================================== */}
      {/* MODALS: 4 TRANSFINITE LABS & 27-CHAPTER CODEX                       */}
      {/* =================================================================== */}
      <TransfiniteLabsModal
        isOpen={isLabsOpen}
        initialTab={activeLabTab}
        onClose={() => setIsLabsOpen(false)}
      />

      <ChapterCodexModal
        isOpen={isCodexOpen}
        onClose={() => setIsCodexOpen(false)}
        onJumpToLandmark={(lm) => handleSelectLandmark(lm)}
      />
    </div>
  );
}

export default App;
