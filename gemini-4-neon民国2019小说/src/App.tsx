import { useState, useEffect, useCallback } from 'react';
import type { BeatPresetId } from './data/novel';
import { audioEngine } from './utils/audioEngine';
import { BroadsheetHero } from './components/BroadsheetHero';
import { ChapterReader } from './components/ChapterReader';
import { BunkerKeypadSection } from './components/BunkerKeypadSection';
import { RouteTimeline } from './components/RouteTimeline';
import { CharacterDossiers } from './components/CharacterDossiers';
import { MixtapeSection } from './components/MixtapeSection';
import { FactComparison } from './components/FactComparison';
import { StickyNavRail, NAV_SECTIONS } from './components/StickyNavRail';
import { ImageLightbox, type LightboxImage } from './components/ImageLightbox';

function safeReadStorage(key: string, fallback: string): string {
  try {
    return window.localStorage.getItem(key) ?? fallback;
  } catch {
    return fallback;
  }
}

function safeWriteStorage(key: string, value: string) {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // Ignore restricted file:// or sandboxed iframe storage errors
  }
}

export function App() {
  const [theme, setTheme] = useState<'paper' | 'shelter'>(() =>
    safeReadStorage('sw_theme', 'paper') === 'shelter' ? 'shelter' : 'paper'
  );
  const [fontSize, setFontSize] = useState<'sm' | 'md' | 'lg'>(() => {
    const saved = safeReadStorage('sw_size', 'md');
    return saved === 'sm' || saved === 'lg' ? saved : 'md';
  });
  const [showNotes, setShowNotes] = useState<boolean>(
    () => safeReadStorage('sw_notes', '1') !== '0'
  );

  // Audio state
  const [isPlaying, setIsPlaying] = useState(false);
  const [activePreset, setActivePreset] = useState<BeatPresetId>('beiping');
  const [audioStep, setAudioStep] = useState(0);
  const [volume, setVolume] = useState(0.55);
  const [vinylEnabled, setVinylEnabled] = useState(true);

  // Navigation & lightbox state
  const [activeSectionId, setActiveSectionId] = useState('top');
  const [progress, setProgress] = useState(0);
  const [lightboxImage, setLightboxImage] = useState<LightboxImage | null>(null);

  // Apply theme attribute to document root
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    safeWriteStorage('sw_theme', theme);
  }, [theme]);

  useEffect(() => {
    safeWriteStorage('sw_size', fontSize);
  }, [fontSize]);

  useEffect(() => {
    safeWriteStorage('sw_notes', showNotes ? '1' : '0');
  }, [showNotes]);

  // Subscribe to Web Audio synth step ticks
  useEffect(() => {
    const unsub = audioEngine.subscribe((step, preset) => {
      setAudioStep(step);
      setActivePreset(preset);
    });
    return () => {
      unsub();
      audioEngine.stop();
    };
  }, []);

  // Support direct deep links & iframe URL hashes (e.g., #ch-4) after mount & load
  useEffect(() => {
    const scrollHash = () => {
      const hash = window.location.hash?.replace(/^#/, '');
      if (!hash) return;
      const target = document.getElementById(hash);
      if (target) {
        const y = target.getBoundingClientRect().top + window.scrollY;
        window.scrollTo({ top: Math.max(0, y - 4), behavior: 'instant' as ScrollBehavior });
      }
    };
    scrollHash();
    const t = window.setTimeout(scrollHash, 180);
    window.addEventListener('load', scrollHash);
    window.addEventListener('hashchange', scrollHash);
    return () => {
      window.clearTimeout(t);
      window.removeEventListener('load', scrollHash);
      window.removeEventListener('hashchange', scrollHash);
    };
  }, []);

  // Scroll progress & active section tracking
  useEffect(() => {
    let rafId = 0;
    const measure = () => {
      const scrollTop = window.scrollY || document.documentElement.scrollTop || 0;
      const docHeight =
        Math.max(
          document.body.scrollHeight,
          document.documentElement.scrollHeight
        ) - window.innerHeight;

      const pct = docHeight > 0 ? Math.min(100, Math.max(0, (scrollTop / docHeight) * 100)) : 0;
      setProgress(pct);

      const triggerY = scrollTop + window.innerHeight * 0.28;
      let current = 'top';
      for (const sec of NAV_SECTIONS) {
        const el = document.getElementById(sec.id);
        if (el) {
          const top = el.getBoundingClientRect().top + scrollTop;
          if (top <= triggerY) {
            current = sec.id;
          }
        }
      }
      setActiveSectionId(current);
    };

    const onScroll = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(() => {
        rafId = 0;
        measure();
      });
    };

    measure();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  const handleJumpTo = useCallback((id: string) => {
    if (id === 'top') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, []);

  const handlePlayPreset = useCallback((preset: BeatPresetId) => {
    const ok = audioEngine.play(preset);
    if (ok) {
      setActivePreset(preset);
      setIsPlaying(true);
    }
  }, []);

  const handleStopAudio = useCallback(() => {
    audioEngine.stop();
    setIsPlaying(false);
  }, []);

  const handleTogglePlay = useCallback(() => {
    if (isPlaying) {
      handleStopAudio();
    } else {
      handlePlayPreset(activePreset);
    }
  }, [isPlaying, activePreset, handlePlayPreset, handleStopAudio]);

  const handleVolumeChange = useCallback((v: number) => {
    setVolume(v);
    audioEngine.setVolume(v);
  }, []);

  const handleToggleVinyl = useCallback(() => {
    setVinylEnabled((prev) => {
      const next = !prev;
      audioEngine.setVinyl(next);
      return next;
    });
  }, []);

  return (
    <div
      className="paper-grain min-h-screen w-full relative"
      style={{
        backgroundColor: 'var(--bg-page)',
        color: 'var(--ink-primary)',
      }}
    >
      {/* Masthead Broadsheet Cover */}
      <BroadsheetHero
        theme={theme}
        onToggleTheme={() => setTheme((t) => (t === 'paper' ? 'shelter' : 'paper'))}
        isPlaying={isPlaying}
        onTogglePlay={handleTogglePlay}
        onJumpTo={handleJumpTo}
      />

      {/* Five-Chapter Complete Remade Novel */}
      <ChapterReader
        fontSize={fontSize}
        showNotes={showNotes}
        isPlaying={isPlaying}
        activePreset={activePreset}
        audioStep={audioStep}
        onPlayPreset={handlePlayPreset}
        onStopAudio={handleStopAudio}
        onOpenLightbox={setLightboxImage}
      />

      {/* Interactive Wudaokou Fruit-Shop Hidden Elevator & Secret Epilogue */}
      <BunkerKeypadSection onOpenLightbox={setLightboxImage} />

      {/* 1910–1919 Cross-Continental Route Map & Timeline */}
      <RouteTimeline onJumpTo={handleJumpTo} />

      {/* Character Underground Dossiers (10 main + cameos) */}
      <CharacterDossiers
        onJumpTo={handleJumpTo}
        onOpenLightbox={setLightboxImage}
      />

      {/* Offline Web Audio Side A/B Mixtape Console */}
      <MixtapeSection
        isPlaying={isPlaying}
        activePreset={activePreset}
        audioStep={audioStep}
        volume={volume}
        vinylEnabled={vinylEnabled}
        onPlayPreset={handlePlayPreset}
        onStopAudio={handleStopAudio}
        onVolumeChange={handleVolumeChange}
        onToggleVinyl={handleToggleVinyl}
        onJumpTo={handleJumpTo}
      />

      {/* Verified History vs. Original Setting vs. Remake Comparison & Colophon */}
      <FactComparison onJumpTo={handleJumpTo} />

      {/* Always-Reachable Bottom Vinyl Groove Progress & Drawer Rail */}
      <StickyNavRail
        activeSectionId={activeSectionId}
        progress={progress}
        theme={theme}
        fontSize={fontSize}
        showNotes={showNotes}
        isPlaying={isPlaying}
        activePreset={activePreset}
        onJumpTo={handleJumpTo}
        onToggleTheme={() => setTheme((t) => (t === 'paper' ? 'shelter' : 'paper'))}
        onFontSizeChange={setFontSize}
        onToggleNotes={() => setShowNotes((v) => !v)}
        onPlayPreset={handlePlayPreset}
        onStopAudio={handleStopAudio}
      />

      {/* Lightbox Fullscreen Artwork Viewer */}
      <ImageLightbox
        image={lightboxImage}
        onClose={() => setLightboxImage(null)}
      />
    </div>
  );
}

export default App;
