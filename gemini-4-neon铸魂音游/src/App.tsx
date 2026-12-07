import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { DiffLevel, PlatformId } from './data/chartsData';
import { CHARTS } from './data/chartsData';
import { SONG_META } from './data/songMeta';
import type { GameSettings, RecordMap } from './state/settings';
import {
  detectDefaultPlatform,
  getChartId,
  loadRecords,
  loadSettings,
  saveBestRecord,
  saveSettings,
} from './state/settings';
import { sfxEngine } from './audio/sfxEngine';
import { LobbyScreen } from './components/LobbyScreen';
import { GameStage } from './game/GameStage';
import { ResultScreen } from './components/ResultScreen';
import { SfxModal } from './components/SfxModal';
import { SettingsModal } from './components/SettingsModal';
import { LibrettoModal } from './components/LibrettoModal';
import type { PlayResult } from './game/types';

type Screen = 'lobby' | 'play' | 'result';

export function App() {
  const recommendedPlatform = useMemo<PlatformId>(() => detectDefaultPlatform(), []);
  const [platform, setPlatform] = useState<PlatformId>(recommendedPlatform);
  const [level, setLevel] = useState<DiffLevel>(23);
  const [autoPlay, setAutoPlay] = useState<boolean>(false);
  const [startSectionSec, setStartSectionSec] = useState<number>(0);
  const [screen, setScreen] = useState<Screen>('lobby');
  const [runKey, setRunKey] = useState<number>(1);

  const [settings, setSettings] = useState<GameSettings>(() => loadSettings());
  const [records, setRecords] = useState<RecordMap>(() => loadRecords());

  const [showSfx, setShowSfx] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [showLibretto, setShowLibretto] = useState(false);

  const [lastResult, setLastResult] = useState<PlayResult | null>(null);
  const [isNewBest, setIsNewBest] = useState(false);

  // Sync active salon theme attribute onto <html> for smooth global palette swaps
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', settings.uiTheme);
  }, [settings.uiTheme]);

  // Shared lobby/libretto native HTML5 preview audio (file:// safe!)
  const previewRef = useRef<HTMLAudioElement | null>(null);
  const [previewPlaying, setPreviewPlaying] = useState(false);
  const [previewTime, setPreviewTime] = useState<number>(SONG_META.previewStart);

  useEffect(() => {
    if (previewRef.current) {
      previewRef.current.volume = Math.max(0, Math.min(1, settings.bgmVolume * 0.85));
    }
  }, [settings.bgmVolume]);

  useEffect(() => {
    if (!previewPlaying) return;
    const id = window.setInterval(() => {
      const a = previewRef.current;
      if (!a) return;
      setPreviewTime(a.currentTime);
      if (a.ended) setPreviewPlaying(false);
    }, 100);
    return () => window.clearInterval(id);
  }, [previewPlaying]);

  const stopPreview = useCallback(() => {
    previewRef.current?.pause();
    setPreviewPlaying(false);
  }, []);

  const togglePreview = useCallback(() => {
    const a = previewRef.current;
    if (!a) return;
    sfxEngine.ensureUnlocked();
    if (previewPlaying) {
      a.pause();
      setPreviewPlaying(false);
    } else {
      a.volume = Math.max(0, Math.min(1, settings.bgmVolume * 0.85));
      if (a.currentTime < 1 || a.ended) {
        try { a.currentTime = SONG_META.previewStart; } catch {}
      }
      a.play()
        .then(() => { setPreviewTime(a.currentTime); setPreviewPlaying(true); })
        .catch(() => {});
    }
  }, [previewPlaying, settings.bgmVolume]);

  const seekPreview = useCallback(
    (sec: number) => {
      const a = previewRef.current;
      if (!a) return;
      sfxEngine.ensureUnlocked();
      const clamped = Math.max(0, Math.min(SONG_META.duration - 1, sec));
      try { a.currentTime = clamped; } catch {}
      setPreviewTime(clamped);
      a.volume = Math.max(0, Math.min(1, settings.bgmVolume * 0.85));
      a.play().then(() => setPreviewPlaying(true)).catch(() => {});
    },
    [settings.bgmVolume]
  );

  const updateSettings = useCallback((patch: Partial<GameSettings>) => {
    setSettings((prev) => {
      const next = { ...prev, ...patch };
      saveSettings(next);
      return next;
    });
  }, []);

  const activeChart = CHARTS[getChartId(platform, level)];

  const startStage = useCallback(
    (forceAuto?: boolean) => {
      stopPreview();
      if (typeof forceAuto === 'boolean') setAutoPlay(forceAuto);
      setShowLibretto(false);
      setShowSfx(false);
      setShowSettings(false);
      setRunKey((k) => k + 1);
      setScreen('play');
    },
    [stopPreview]
  );

  const handleFinish = useCallback(
    (res: PlayResult) => {
      let newBest = false;
      if (!res.isAuto && !res.failed) {
        const prev = records[res.chartId];
        if (!prev || res.score > prev.score) newBest = true;
        const updated = saveBestRecord(res.chartId, {
          score: res.score,
          accuracy: res.accuracy,
          maxCombo: res.maxCombo,
          rank: res.rank,
          badge: res.badge,
          updatedAt: Date.now(),
        });
        setRecords(updated);
      }
      setIsNewBest(newBest);
      setLastResult(res);
      setScreen('result');
    },
    [records]
  );

  useEffect(() => {
    if (screen === 'play') return;
    const onKey = (ev: KeyboardEvent) => {
      if (ev.code === 'Escape') {
        setShowSfx(false);
        setShowSettings(false);
        setShowLibretto(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [screen]);

  return (
    <>
      <audio ref={previewRef} src={SONG_META.audioUrl} preload="metadata" playsInline />

      {screen === 'lobby' && (
        <LobbyScreen
          platform={platform}
          recommendedPlatform={recommendedPlatform}
          level={level}
          autoPlay={autoPlay}
          startSectionSec={startSectionSec}
          settings={settings}
          records={records}
          previewPlaying={previewPlaying}
          previewTime={previewTime}
          onSelectPlatform={setPlatform}
          onSelectLevel={setLevel}
          onSelectStartSection={setStartSectionSec}
          onToggleAuto={setAutoPlay}
          onChangeTheme={(uiTheme) => updateSettings({ uiTheme })}
          onTogglePreview={togglePreview}
          onSeekPreview={seekPreview}
          onStart={() => startStage()}
          onOpenSfx={() => setShowSfx(true)}
          onOpenSettings={() => setShowSettings(true)}
          onOpenLibretto={() => setShowLibretto(true)}
        />
      )}

      {screen === 'play' && (
        <GameStage
          key={`${activeChart.id}-${runKey}`}
          chart={activeChart}
          settings={settings}
          autoPlay={autoPlay}
          startSectionSec={startSectionSec}
          onToggleAuto={setAutoPlay}
          onOpenSfx={() => setShowSfx(true)}
          onOpenSettings={() => setShowSettings(true)}
          onFinish={handleFinish}
          onExit={() => {
            sfxEngine.silenceAll();
            setScreen('lobby');
          }}
        />
      )}

      {screen === 'result' && lastResult && (
        <ResultScreen
          result={lastResult}
          isNewBest={isNewBest}
          onRetry={(auto) => startStage(auto)}
          onBack={() => setScreen('lobby')}
        />
      )}

      {showSfx && (
        <SfxModal
          settings={settings}
          onChange={updateSettings}
          onClose={() => setShowSfx(false)}
        />
      )}

      {showSettings && (
        <SettingsModal
          settings={settings}
          onChange={updateSettings}
          onClose={() => setShowSettings(false)}
        />
      )}

      {showLibretto && (
        <LibrettoModal
          previewAudio={previewRef.current}
          previewPlaying={previewPlaying}
          onJumpPreview={seekPreview}
          onTogglePreview={togglePreview}
          onClose={() => setShowLibretto(false)}
        />
      )}
    </>
  );
}

export default App;
