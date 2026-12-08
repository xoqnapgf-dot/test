import { useCallback, useEffect, useState } from 'react';
import { soundEngine } from './audio/soundEngine';
import { EncoreLounge } from './components/EncoreLounge';
import { ResultCurtain } from './components/ResultCurtain';
import { SettingsAtelier } from './components/SettingsAtelier';
import { RhythmStage } from './engine/RhythmStage';
import {
  DEFAULT_SETTINGS,
  type BestRecord,
  type GameSettings,
  type PlayResult,
} from './types/game';

const SETTINGS_KEY = 'kousoku_encore_settings_v1';
const BEST_KEY = 'kousoku_encore_best_v1';

function loadSettings(): GameSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    const parsed = JSON.parse(raw);
    return {
      gameplay: { ...DEFAULT_SETTINGS.gameplay, ...(parsed.gameplay || {}) },
      audio:    { ...DEFAULT_SETTINGS.audio,    ...(parsed.audio    || {}) },
      visual:   { ...DEFAULT_SETTINGS.visual,   ...(parsed.visual   || {}) },
      assist:   { ...DEFAULT_SETTINGS.assist,   ...(parsed.assist   || {}) },
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

function loadBest(): BestRecord | null {
  try {
    const raw = localStorage.getItem(BEST_KEY);
    return raw ? (JSON.parse(raw) as BestRecord) : null;
  } catch {
    return null;
  }
}

type ScreenId = 'lounge' | 'play' | 'result';

export function App() {
  const [screen, setScreen] = useState<ScreenId>('lounge');
  const [settings, setSettings] = useState<GameSettings>(loadSettings);
  const [best, setBest] = useState<BestRecord | null>(loadBest);
  const [isAutoRun, setIsAutoRun] = useState(false);
  const [playNonce, setPlayNonce] = useState(0);

  const [settingsOpen, setSettingsOpen] = useState(false);
  const [settingsTab, setSettingsTab] = useState<'gameplay' | 'audio' | 'visual' | 'assist'>('gameplay');

  const [lastResult, setLastResult] = useState<PlayResult | null>(null);
  const [isNewBest, setIsNewBest] = useState(false);

  // Sync audio settings safely & persist
  const updateSettings = useCallback((next: GameSettings) => {
    setSettings(next);
    soundEngine.applySettings(next.audio);
    try {
      localStorage.setItem(SETTINGS_KEY, JSON.stringify(next));
    } catch {}
  }, []);

  useEffect(() => {
    soundEngine.applySettings(settings.audio);
  }, [settings.audio]);

  const handleStartPlay = useCallback((auto: boolean, sectionId?: string) => {
    if (sectionId !== undefined) {
      setSettings((prev) => {
        const next: GameSettings = {
          ...prev,
          gameplay: { ...prev.gameplay, startSectionId: sectionId },
        };
        try { localStorage.setItem(SETTINGS_KEY, JSON.stringify(next)); } catch {}
        return next;
      });
    }
    setIsAutoRun(auto);
    setPlayNonce((n) => n + 1);
    setScreen('play');
  }, []);

  const handleFinish = useCallback((res: PlayResult) => {
    setLastResult(res);
    let newRecord = false;
    if (!res.isAuto && !res.isPractice && !res.failed) {
      setBest((prev) => {
        const count = (prev?.playCount ?? 0) + 1;
        if (!prev || res.score > prev.score) {
          newRecord = true;
          const updated: BestRecord = {
            score: res.score,
            accuracy: res.accuracy,
            maxCombo: res.maxCombo,
            clearRank: res.clearRank,
            letterGrade: res.letterGrade,
            perfectTotal: res.counts.pjust + res.counts.perfect,
            playCount: count,
            updatedAt: Date.now(),
          };
          try { localStorage.setItem(BEST_KEY, JSON.stringify(updated)); } catch {}
          return updated;
        }
        const rankPrio = { AP: 4, FC: 3, CLEAR: 2, FAIL: 1, AUTO: 0 };
        const updated: BestRecord = {
          ...prev,
          maxCombo: Math.max(prev.maxCombo, res.maxCombo),
          clearRank: rankPrio[res.clearRank] > rankPrio[prev.clearRank] ? res.clearRank : prev.clearRank,
          playCount: count,
          updatedAt: Date.now(),
        };
        try { localStorage.setItem(BEST_KEY, JSON.stringify(updated)); } catch {}
        return updated;
      });
    }
    setIsNewBest(newRecord);
    setScreen('result');
  }, []);

  const handleOpenSettings = useCallback((tab: 'gameplay' | 'audio' | 'visual' | 'assist' = 'gameplay') => {
    setSettingsTab(tab);
    setSettingsOpen(true);
  }, []);

  const handleToggleViewportFrame = useCallback(() => {
    soundEngine.playUiTone('click');
    setSettings((prev) => {
      const next: GameSettings = {
        ...prev,
        assist: {
          ...prev.assist,
          viewportFrame: prev.assist.viewportFrame === 'phone' ? 'full' : 'phone',
        },
      };
      try { localStorage.setItem(SETTINGS_KEY, JSON.stringify(next)); } catch {}
      return next;
    });
  }, []);

  const handleApplyOffset = useCallback((deltaMs: number) => {
    setSettings((prev) => {
      const clamped = Math.max(-200, Math.min(200, prev.gameplay.audioOffsetMs + deltaMs));
      const next: GameSettings = {
        ...prev,
        gameplay: { ...prev.gameplay, audioOffsetMs: clamped },
      };
      try { localStorage.setItem(SETTINGS_KEY, JSON.stringify(next)); } catch {}
      return next;
    });
  }, []);

  return (
    <>
      {screen === 'lounge' && (
        <EncoreLounge
          settings={settings}
          best={best}
          onUpdateSettings={updateSettings}
          onStartPlay={handleStartPlay}
          onOpenSettings={handleOpenSettings}
        />
      )}

      {screen === 'play' && (
        <RhythmStage
          key={playNonce}
          settings={settings}
          isAutoInitial={isAutoRun}
          onFinish={handleFinish}
          onExit={() => setScreen('lounge')}
          onOpenSettings={() => handleOpenSettings('gameplay')}
          onToggleViewportFrame={handleToggleViewportFrame}
        />
      )}

      {screen === 'result' && lastResult && (
        <ResultCurtain
          result={lastResult}
          isNewBest={isNewBest}
          onRetry={(auto, secId) => handleStartPlay(auto, secId)}
          onApplyOffset={handleApplyOffset}
          onBackToLounge={() => setScreen('lounge')}
        />
      )}

      <SettingsAtelier
        open={settingsOpen}
        settings={settings}
        onChange={updateSettings}
        onClose={() => setSettingsOpen(false)}
        initialTab={settingsTab}
      />
    </>
  );
}

export default App;
