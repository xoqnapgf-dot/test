import { useState, useEffect, useCallback } from 'react';
import type { ViewMode } from './types/archive';
import { CHARACTERS } from './data/characters';
import { audioEngine, type BeatPresetId } from './utils/audioEngine';
import { ArchiveNav, NAV_SECTIONS } from './components/ArchiveNav';
import { CoverSection } from './components/CoverSection';
import { RevisionsSection } from './components/RevisionsSection';
import { TimelineSection } from './components/TimelineSection';
import { CharactersSection } from './components/CharactersSection';
import { CharacterModal } from './components/CharacterModal';
import { LocationsSection } from './components/LocationsSection';
import { PoliticsSection } from './components/PoliticsSection';
import { EvidenceAndSoundSection } from './components/EvidenceAndSoundSection';
import { ColophonSection } from './components/ColophonSection';
import { LightboxModal, type LightboxImage } from './components/LightboxModal';

export function App() {
  const [viewMode, setViewMode] = useState<ViewMode>('all');
  const [activeSection, setActiveSection] = useState<string>('cover');
  const [scrollProgress, setScrollProgress] = useState<number>(0);
  const [selectedCharId, setSelectedCharId] = useState<string | null>(null);
  const [selectedEvId, setSelectedEvId] = useState<string>('ev-01');
  const [lightboxImage, setLightboxImage] = useState<LightboxImage | null>(null);
  const [isAudioPlaying, setIsAudioPlaying] = useState<boolean>(false);
  const [activePreset, setActivePreset] = useState<BeatPresetId>('wudaokou');

  const selectedCharacter = selectedCharId
    ? CHARACTERS.find((c) => c.id === selectedCharId) || null
    : null;

  // Scroll spy & progress calculation
  useEffect(() => {
    const updateScroll = () => {
      const scrollY = window.scrollY || document.documentElement.scrollTop;
      const maxScroll =
        document.documentElement.scrollHeight - window.innerHeight;
      setScrollProgress(maxScroll > 0 ? Math.min(1, scrollY / maxScroll) : 0);

      const offset = 140;
      let currentId = NAV_SECTIONS[0].id;
      if (scrollY + window.innerHeight >= document.documentElement.scrollHeight - 48) {
        currentId = NAV_SECTIONS[NAV_SECTIONS.length - 1].id;
      } else {
        for (const sec of NAV_SECTIONS) {
          const el = document.getElementById(sec.id);
          if (el) {
            const top = el.getBoundingClientRect().top;
            if (top <= offset) {
              currentId = sec.id;
            }
          }
        }
      }
      setActiveSection(currentId);
    };

    updateScroll();
    window.addEventListener('scroll', updateScroll, { passive: true });
    window.addEventListener('resize', updateScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', updateScroll);
      window.removeEventListener('resize', updateScroll);
    };
  }, []);

  useEffect(() => {
    return () => {
      audioEngine.stop();
    };
  }, []);

  const handleJumpTo = useCallback((id: string) => {
    const el = document.getElementById(id);
    if (!el) return;
    const headerOffset = 52;
    const top = el.getBoundingClientRect().top + window.scrollY - headerOffset;
    window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
    setActiveSection(id);
  }, []);

  const handleJumpToEvidence = useCallback(
    (evId: string) => {
      setSelectedEvId(evId);
      handleJumpTo('vol-6');
    },
    [handleJumpTo]
  );

  const handleStartAudio = useCallback(
    (preset?: BeatPresetId) => {
      const target = preset || activePreset;
      setActivePreset(target);
      const ok = audioEngine.start(target);
      setIsAudioPlaying(ok);
    },
    [activePreset]
  );

  const handleStopAudio = useCallback(() => {
    audioEngine.stop();
    setIsAudioPlaying(false);
  }, []);

  const handleToggleAudio = useCallback(() => {
    if (isAudioPlaying) {
      handleStopAudio();
    } else {
      handleStartAudio(activePreset);
    }
  }, [isAudioPlaying, activePreset, handleStartAudio, handleStopAudio]);

  const handleChangePreset = useCallback(
    (preset: BeatPresetId) => {
      setActivePreset(preset);
      audioEngine.setPreset(preset);
    },
    []
  );

  return (
    <div className="min-h-screen bg-desk text-ink">
      <ArchiveNav
        activeSection={activeSection}
        viewMode={viewMode}
        onViewModeChange={setViewMode}
        onJumpTo={handleJumpTo}
        isAudioPlaying={isAudioPlaying}
        onToggleAudio={handleToggleAudio}
        scrollProgress={scrollProgress}
      />

      <main>
        <CoverSection
          viewMode={viewMode}
          onJumpTo={handleJumpTo}
          onOpenLightbox={setLightboxImage}
        />
        <RevisionsSection
          viewMode={viewMode}
          onSelectCharacter={(id) => setSelectedCharId(id)}
        />
        <TimelineSection
          viewMode={viewMode}
          onSelectCharacter={(id) => setSelectedCharId(id)}
        />
        <CharactersSection
          viewMode={viewMode}
          onSelectCharacter={(id) => setSelectedCharId(id)}
          onJumpToEvidence={handleJumpToEvidence}
        />
        <LocationsSection
          viewMode={viewMode}
          onOpenLightbox={setLightboxImage}
        />
        <PoliticsSection
          viewMode={viewMode}
          onSelectCharacter={(id) => setSelectedCharId(id)}
        />
        <EvidenceAndSoundSection
          viewMode={viewMode}
          selectedEvId={selectedEvId}
          onSelectEvidence={setSelectedEvId}
          onSelectCharacter={(id) => setSelectedCharId(id)}
          onOpenLightbox={setLightboxImage}
          isAudioPlaying={isAudioPlaying}
          activePreset={activePreset}
          onStartAudio={handleStartAudio}
          onStopAudio={handleStopAudio}
          onChangePreset={handleChangePreset}
        />
      </main>

      <ColophonSection onJumpTo={handleJumpTo} />

      <CharacterModal
        character={selectedCharacter}
        viewMode={viewMode}
        onClose={() => setSelectedCharId(null)}
        onSelectCharacter={(id) => setSelectedCharId(id)}
      />

      <LightboxModal
        image={lightboxImage}
        onClose={() => setLightboxImage(null)}
      />
    </div>
  );
}

export default App;
