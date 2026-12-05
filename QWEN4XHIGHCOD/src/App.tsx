import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { Engine } from './game/engine';
import { GameStore, Bus } from './game/store';
import { HUD } from './ui/HUD';
import { BootScreen, ErrorScreen, MainMenu, PauseOverlay, DebriefOverlay, SettingsModal, HelpModal, Toasts } from './ui/Menus';

export default function App() {
  const hostRef = useRef<HTMLDivElement>(null);
  const storeRef = useRef<GameStore | null>(null);
  const busRef = useRef<Bus | null>(null);
  if (!storeRef.current) storeRef.current = new GameStore();
  if (!busRef.current) busRef.current = new Bus();
  const store = storeRef.current;
  const bus = busRef.current;
  const [engine, setEngine] = useState<Engine | null>(null);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);

  const snap = useSyncExternalStore(store.subscribe, store.get);

  useEffect(() => {
    if (!hostRef.current) return;
    const eng = new Engine(hostRef.current, store, bus);
    setEngine(eng);
    (window as unknown as { __BS: Engine }).__BS = eng;
    eng.init();
    return () => { eng.dispose(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const scr = snap.screen;
  const inGame = scr === 'playing' || scr === 'countdown' || scr === 'paused' || scr === 'dying';

  return (
    <div className={`game-root screen-${scr}${settingsOpen || helpOpen ? ' modal-open' : ''}`}>
      <div ref={hostRef} className="canvas-host" />
      {engine && inGame && (
        <HUD engine={engine} snap={snap} bus={bus} onSettings={() => { if (scr === 'playing') engine.pause(); setSettingsOpen(true); }} />
      )}
      {engine && scr === 'menu' && (
        <MainMenu engine={engine} snap={snap} onSettings={() => setSettingsOpen(true)} onHelp={() => setHelpOpen(true)} />
      )}
      {engine && scr === 'paused' && !settingsOpen && (
        <PauseOverlay engine={engine} snap={snap} onSettings={() => setSettingsOpen(true)} />
      )}
      {engine && scr === 'dead' && <DebriefOverlay engine={engine} snap={snap} />}
      {scr === 'boot' && <BootScreen snap={snap} />}
      {scr === 'error' && <ErrorScreen msg={snap.errorMsg} />}
      {engine && settingsOpen && <SettingsModal engine={engine} snap={snap} onClose={() => setSettingsOpen(false)} />}
      {engine && helpOpen && <HelpModal touch={snap.touch} onClose={() => setHelpOpen(false)} />}
      <Toasts bus={bus} />
    </div>
  );
}