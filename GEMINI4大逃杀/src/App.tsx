import { useEffect, useRef, useState } from 'react';
import { FortniteHUD } from './components/FortniteHUD';
import { LobbyAndModals } from './components/LobbyAndModals';
import { BattleRoyaleEngine } from './game/engine';
import { DifficultyLevel, HudSnapshot, MapBuildingFootprint } from './game/types';

export function App() {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const engineRef = useRef<BattleRoyaleEngine | null>(null);
  const [hud, setHud] = useState<HudSnapshot | null>(null);
  const [footprints, setFootprints] = useState<MapBuildingFootprint[]>([]);
  const [skinIndex, setSkinIndex] = useState<number>(0);
  const [difficulty, setDifficulty] = useState<DifficultyLevel>('standard');

  useEffect(() => {
    const el = mountRef.current;
    if (!el) return;

    const engine = new BattleRoyaleEngine({
      container: el,
      onHudUpdate: (snap) => {
        setHud(snap);
      },
    });
    engineRef.current = engine;
    engine.setSkinIndex(0);
    setFootprints([...engine.world.mapFootprints]);

    return () => {
      engine.dispose();
      engineRef.current = null;
    };
  }, []);

  const handleSkinChange = (idx: number) => {
    const eng = engineRef.current;
    if (!eng) return;
    eng.setSkinIndex(idx);
    setSkinIndex(eng.getSkinIndex());
  };

  const handleDifficultyChange = (diff: DifficultyLevel) => {
    const eng = engineRef.current;
    if (!eng) return;
    eng.setDifficulty(diff);
    setDifficulty(diff);
  };

  const handleStartMatch = (dropPoiId: string) => {
    const eng = engineRef.current;
    if (!eng) return;
    eng.startMatch(dropPoiId, false);
    setFootprints([...eng.world.mapFootprints]);
  };

  return (
    <div className="relative w-screen h-screen overflow-hidden bg-slate-950 select-none">
      {/* Live 3D Three.js WebGL Viewport */}
      <div ref={mountRef} className="w-full h-full cursor-crosshair" />

      {/* In-Match Fortnite HUD */}
      {hud && (hud.matchPhase === 'playing' || hud.matchPhase === 'dropping') && (
        <FortniteHUD
          hud={hud}
          footprints={footprints}
          onSelectSlot={(idx) => engineRef.current?.selectSlot(idx)}
          onSelectBuildPiece={(piece) => engineRef.current?.selectBuildPiece(piece)}
          onCycleMaterial={() => engineRef.current?.cycleBuildMaterial()}
          onToggleMute={() => engineRef.current?.toggleMute()}
          onLockPointer={() => engineRef.current?.requestGamePointerLock()}
        />
      )}

      {/* Pre-Game Lobby, Inventory [Tab], Full Map [M], Pause [Esc], & Victory Royale Screen */}
      {hud && (
        <LobbyAndModals
          hud={hud}
          footprints={footprints}
          skinIndex={skinIndex}
          difficulty={difficulty}
          onChangeSkin={handleSkinChange}
          onChangeDifficulty={handleDifficultyChange}
          onStartMatch={handleStartMatch}
          onReturnLobby={() => engineRef.current?.returnToLobby()}
          onCloseModal={() => engineRef.current?.closeModals()}
          onSwapSlots={(a, b) => engineRef.current?.swapInventorySlots(a, b)}
          onDropSlot={(s) => engineRef.current?.dropInventorySlot(s)}
          onToggleMute={() => engineRef.current?.toggleMute()}
        />
      )}
    </div>
  );
}

export default App;
