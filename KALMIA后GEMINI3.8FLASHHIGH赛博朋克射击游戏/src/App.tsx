import { useEffect, useRef, useState, useCallback } from "react";
import { Volume2, VolumeX, Wind, Zap, Languages, Sparkles } from "lucide-react";
import { Engine, type UISnapshot } from "./game/engine";
import { audio } from "./game/audio";
import { getInitialLang, saveLang, type Lang } from "./game/i18n";
import { type WeaponType, WEAPONS } from "./game/upgrades";
import { MenuScreen, ShopScreen, PauseScreen, GameOverScreen } from "./components/Overlays";
import { cn } from "./utils/cn";

export default function App() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const engineRef = useRef<Engine | null>(null);
  const [snap, setSnap] = useState<UISnapshot | null>(null);
  const [lang, setLangState] = useState<Lang>(getInitialLang());

  useEffect(() => {
    if (!canvasRef.current) return;
    const initial = getInitialLang();
    const engine = new Engine(canvasRef.current, setSnap, initial);
    engineRef.current = engine;
    (window as unknown as Record<string, unknown>).__NR = engine;
    (window as unknown as Record<string, unknown>).__NRaudio = audio;
    return () => {
      engine.destroy();
      engineRef.current = null;
    };
  }, []);

  const eng = engineRef.current;
  const playing = snap?.state === "playing";

  const handleToggleLang = useCallback(() => {
    const nextLang: Lang = (snap?.lang || lang) === "zh" ? "en" : "zh";
    setLangState(nextLang);
    saveLang(nextLang);
    if (eng) eng.setLang(nextLang);
  }, [eng, lang, snap?.lang]);

  return (
    <div className="fixed inset-0 select-none overflow-hidden bg-[#04030a]">
      <canvas
        ref={canvasRef}
        className="absolute inset-0 touch-none"
        style={{ cursor: playing && !eng?.isTouch ? "none" : "default" }}
      />

      {/* CRT scanlines and subtle flicker */}
      <div className="scanlines pointer-events-none absolute inset-0 z-10" />
      <div className="crt-flicker pointer-events-none absolute inset-0 z-10" />

      {/* Futuristic Cyberpunk corner frame brackets */}
      <div className="pointer-events-none absolute left-3 top-3 z-10 h-9 w-9 border-l-2 border-t-2 border-cyan-400/50" />
      <div className="pointer-events-none absolute right-3 top-3 z-10 h-9 w-9 border-r-2 border-t-2 border-cyan-400/50" />
      <div className="pointer-events-none absolute bottom-3 left-3 z-10 h-9 w-9 border-b-2 border-l-2 border-cyan-400/50" />
      <div className="pointer-events-none absolute bottom-3 right-3 z-10 h-9 w-9 border-b-2 border-r-2 border-cyan-400/50" />

      {/* Top right quick settings (Language & Sound) */}
      <div className="absolute right-4 top-4 z-20 flex items-center gap-2">
        <button
          onClick={handleToggleLang}
          className="flex items-center gap-1.5 border border-cyan-400/40 bg-black/60 px-2.5 py-1.5 font-orbitron text-[11px] font-bold text-cyan-200 transition-colors hover:bg-cyan-400/15 cursor-pointer backdrop-blur-sm"
          title="Toggle Language"
        >
          <Languages className="h-3.5 w-3.5 text-[#fcee0a]" />
          <span>{snap?.lang === "zh" ? "EN" : "简中"}</span>
        </button>
        <button
          onClick={() => eng?.toggleMute()}
          className="flex items-center gap-1.5 border border-cyan-400/40 bg-black/60 px-2.5 py-1.5 font-rajdhani text-[11px] font-bold tracking-widest text-cyan-300/80 transition-colors hover:bg-cyan-400/15 cursor-pointer backdrop-blur-sm"
          aria-label="Toggle sound"
        >
          {snap?.muted ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
          <span>{snap?.muted ? "MUTED" : "SOUND"}</span>
        </button>
      </div>

      {snap && (
        <>
          {/* In-game HUD controls (Weapon switcher & Active Abilities) */}
          {playing && (
            <>
              {/* Bottom center: Weapon quick-switcher */}
              <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-20 flex items-center gap-2">
                {(["smg", "shotgun", "railgun"] as WeaponType[]).map((wKey, idx) => {
                  const wDef = WEAPONS[wKey];
                  const active = snap.activeWeapon === wKey;
                  return (
                    <button
                      key={wKey}
                      onClick={() => eng?.setWeapon(wKey)}
                      className={cn(
                        "relative flex items-center gap-1.5 border px-3 py-1.5 font-orbitron text-xs font-bold transition-all cursor-pointer backdrop-blur-sm",
                        active
                          ? "border-[#fcee0a] bg-[#fcee0a]/20 text-[#fcee0a] shadow-[0_0_16px_rgba(252,238,10,0.4)]"
                          : "border-cyan-400/30 bg-black/50 text-cyan-200/70 hover:border-cyan-400/60 hover:text-cyan-100",
                      )}
                    >
                      <span className="text-[10px] opacity-60">[{idx + 1}]</span>
                      <span>
                        {snap.lang === "zh"
                          ? wKey === "smg" ? "应龙" : wKey === "shotgun" ? "刽子手" : "守望"
                          : wDef.type.toUpperCase()}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Bottom right: Cyberware active abilities for touch or click */}
              <div className="absolute bottom-4 right-4 z-20 flex items-center gap-3">
                {/* Sandevistan Button */}
                <button
                  onPointerDown={(e) => { e.preventDefault(); eng?.trySandevistan(); }}
                  disabled={!snap.sandeReady && !snap.sandeActive}
                  className={cn(
                    "flex flex-col items-center justify-center rounded-lg border-2 p-2.5 transition-all cursor-pointer",
                    snap.sandeActive
                      ? "border-[#fcee0a] bg-[#fcee0a]/30 text-[#fcee0a] animate-pulse shadow-[0_0_24px_rgba(252,238,10,0.6)]"
                      : snap.sandeReady
                        ? "border-[#fcee0a]/70 bg-black/60 text-[#fcee0a] hover:bg-[#fcee0a]/20"
                        : "border-white/20 bg-black/40 text-white/30 cursor-not-allowed",
                  )}
                  title="Sandevistan (E)"
                >
                  <Sparkles className="h-5 w-5" />
                  <span className="font-orbitron text-[9px] font-bold mt-0.5">
                    {snap.sandeActive ? "ACTIVE" : snap.sandeReady ? "SANDE [E]" : "CD"}
                  </span>
                </button>

                {/* Quickhack Button */}
                <button
                  onPointerDown={(e) => { e.preventDefault(); eng?.tryQuickhack(); }}
                  disabled={!snap.hackReady}
                  className={cn(
                    "flex flex-col items-center justify-center rounded-lg border-2 p-2.5 transition-all cursor-pointer",
                    snap.hackReady
                      ? "border-[#70d6ff]/70 bg-black/60 text-[#70d6ff] hover:bg-[#70d6ff]/20 shadow-[0_0_14px_rgba(112,214,255,0.3)]"
                      : "border-white/20 bg-black/40 text-white/30 cursor-not-allowed",
                  )}
                  title="Quickhack (Q)"
                >
                  <Zap className="h-5 w-5" />
                  <span className="font-orbitron text-[9px] font-bold mt-0.5">
                    {snap.hackReady ? "HACK [Q]" : "RAM CD"}
                  </span>
                </button>

                {/* Dash Button */}
                <button
                  onPointerDown={(e) => { e.preventDefault(); eng?.tryDash(); }}
                  disabled={!snap.dashReady}
                  className={cn(
                    "flex flex-col items-center justify-center rounded-lg border-2 p-2.5 transition-all cursor-pointer",
                    snap.dashReady
                      ? "border-cyan-400/80 bg-black/60 text-cyan-300 hover:bg-cyan-400/20 shadow-[0_0_16px_rgba(0,240,255,0.35)]"
                      : "border-white/20 bg-black/40 text-white/30 cursor-not-allowed",
                  )}
                  title="Kerenzikov Dash (SPACE)"
                >
                  <Wind className="h-5 w-5" />
                  <span className="font-orbitron text-[9px] font-bold mt-0.5">
                    {snap.dashReady ? "DASH [SPC]" : "CD"}
                  </span>
                </button>
              </div>
            </>
          )}

          {/* Overlay Screens */}
          {snap.state === "menu" && (
            <MenuScreen
              snap={snap}
              onStart={() => eng?.startGame()}
              onMute={() => eng?.toggleMute()}
              onToggleLang={handleToggleLang}
            />
          )}
          {snap.state === "shop" && (
            <ShopScreen
              snap={snap}
              onBuy={(id) => eng?.buy(id)}
              onHeal={() => eng?.buyHeal()}
              onDeploy={() => eng?.deploy()}
              onToggleLang={handleToggleLang}
            />
          )}
          {snap.state === "paused" && (
            <PauseScreen
              snap={snap}
              onResume={() => eng?.resumeGame()}
              onMute={() => eng?.toggleMute()}
              onQuit={() => eng?.toMenu()}
              onToggleLang={handleToggleLang}
            />
          )}
          {snap.state === "gameover" && (
            <GameOverScreen
              snap={snap}
              onRetry={() => eng?.restart()}
              onMenu={() => eng?.toMenu()}
              onToggleLang={handleToggleLang}
            />
          )}
        </>
      )}
    </div>
  );
}
