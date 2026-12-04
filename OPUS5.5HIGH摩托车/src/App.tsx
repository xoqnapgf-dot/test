import { useCallback, useEffect, useRef, useState, type ReactElement, type SyntheticEvent } from "react";
import { Game, type ControlMode, type HudState, type RunStats } from "./game/Game";
import { DEFAULT_TUNING, TUNING_META, type Tuning, type TuningKey } from "./game/config";
import { safeStorage } from "./game/math";

type Screen = "title" | "playing" | "paused" | "over";
type Banner = { id: number; text: string; tone: "chain" | "wanted" | "info" };

const fmt = (n: number) => Math.floor(n).toLocaleString("en-US");
const fmtTime = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

function loadTuning(): Tuning {
  try {
    const raw = safeStorage.get("heatwave-moto-tuning");
    if (!raw) return { ...DEFAULT_TUNING };
    const parsed = JSON.parse(raw) as Partial<Tuning>;
    const t = { ...DEFAULT_TUNING };
    for (const m of TUNING_META) if (typeof parsed[m.key] === "number") t[m.key] = Math.min(m.max, Math.max(m.min, parsed[m.key] as number));
    return t;
  } catch {
    return { ...DEFAULT_TUNING };
  }
}

// ------------------------------------------------------------------ logo (pure SVG block letters → identical on every device)
const GLYPHS: Record<string, string> = {
  H: "M0 0H1.8V2.6H3.2V0H5V7H3.2V4.4H1.8V7H0Z",
  E: "M0 0H5V1.6H1.8V2.7H4.3V4.3H1.8V5.4H5V7H0Z",
  A: "M0 7V1.3L1.3 0H3.7L5 1.3V7H3.2V4.7H1.8V7ZM1.8 1.8V3.1H3.2V1.8Z",
  T: "M0 0H5V1.6H3.4V7H1.6V1.6H0Z",
  W: "M0 0H1.7L2 4.2L2.5 2.2L3 4.2L3.3 0H5L4.3 7H3.1L2.5 5L1.9 7H0.7Z",
  V: "M0 0H1.8L2.5 4.4L3.2 0H5L3.4 7H1.6Z",
};

function Word({ text, y, fill, stroke }: { text: string; y: number; fill: string; stroke?: boolean }) {
  return (
    <g transform={`translate(0 ${y})`}>
      {text.split("").map((ch, i) => (
        <path
          key={i}
          d={GLYPHS[ch]}
          transform={`translate(${i * 5.75} 0)`}
          fill={fill}
          fillRule="evenodd"
          stroke={stroke ? "#2b1612" : undefined}
          strokeWidth={stroke ? 1.15 : undefined}
          strokeLinejoin="round"
        />
      ))}
    </g>
  );
}

function Logo() {
  return (
    <svg className="logo" viewBox="-1.5 -1.5 28 18.6" role="img" aria-label="Heatwave">
      <defs>
        <linearGradient id="g-heat" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fffbe8" />
          <stop offset="0.55" stopColor="#ffe38a" />
          <stop offset="1" stopColor="#ffc23a" />
        </linearGradient>
        <linearGradient id="g-wave" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ff9a4a" />
          <stop offset="1" stopColor="#e5301f" />
        </linearGradient>
      </defs>
      <g transform="translate(3.2 0) skewX(-11)">
        <g transform="translate(0.7 0.9)">
          <Word text="HEAT" y={0} fill="#2b1612" stroke />
          <Word text="WAVE" y={8.3} fill="#2b1612" stroke />
        </g>
        <Word text="HEAT" y={0} fill="#2b1612" stroke />
        <Word text="WAVE" y={8.3} fill="#2b1612" stroke />
        <Word text="HEAT" y={0} fill="url(#g-heat)" />
        <Word text="WAVE" y={8.3} fill="url(#g-wave)" />
        <rect x="0.4" y="0.5" width="21.5" height="0.45" fill="#ffffff" opacity="0.55" />
      </g>
    </svg>
  );
}

// ------------------------------------------------------------------ small UI pieces
const STAR = "M12 1.8l3 6.6 7.2.8-5.4 4.9 1.5 7.1L12 17.6l-6.3 3.6 1.5-7.1L1.8 9.2 9 8.4z";

function Stars({ level, heat }: { level: number; heat: number }) {
  return (
    <div className={`wanted ${level >= 5 ? "max" : ""}`}>
      <div className="stars" aria-label={`Wanted level ${level} of 5`}>
        {[1, 2, 3, 4, 5].map((s) => (
          <svg key={s} viewBox="0 0 24 24" className={s <= level ? "on" : ""} style={{ animationDelay: `${s * 40}ms` }}>
            <path d={STAR} />
          </svg>
        ))}
      </div>
      <div className="heat-track">
        <div style={{ transform: `scaleX(${heat})` }} />
      </div>
      <span className="wanted-label">WANTED</span>
    </div>
  );
}

function Hull({ hp }: { hp: number }) {
  const segs = 10;
  const filled = Math.ceil((hp / 100) * segs - 0.001);
  return (
    <div className={`hull ${hp < 30 ? "low" : ""}`}>
      <div className="hull-head">
        <span>HULL</span>
        <b>{Math.ceil(hp)}%</b>
      </div>
      <div className="hull-segs">
        {Array.from({ length: segs }, (_, i) => (
          <i key={i} className={i < filled ? (hp < 30 ? "on red" : hp < 60 ? "on amber" : "on") : ""} />
        ))}
      </div>
    </div>
  );
}

const Icon = {
  soundOn: (
    <svg viewBox="0 0 24 24"><path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor" /><path d="M16 8.5a5 5 0 010 7M18.5 6a8.5 8.5 0 010 12" stroke="currentColor" strokeWidth="2.2" fill="none" strokeLinecap="round" /></svg>
  ),
  soundOff: (
    <svg viewBox="0 0 24 24"><path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor" /><path d="M16.5 9.5l5 5m0-5l-5 5" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" /></svg>
  ),
  pause: (
    <svg viewBox="0 0 24 24"><rect x="6" y="5" width="4.2" height="14" rx="1" fill="currentColor" /><rect x="13.8" y="5" width="4.2" height="14" rx="1" fill="currentColor" /></svg>
  ),
  tune: (
    <svg viewBox="0 0 24 24"><path d="M5 6h9M18 6h1M5 12h3M12 12h7M5 18h11M20 18h-1" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" /><circle cx="16" cy="6" r="2.2" fill="none" stroke="currentColor" strokeWidth="2" /><circle cx="10" cy="12" r="2.2" fill="none" stroke="currentColor" strokeWidth="2" /><circle cx="18" cy="18" r="2.2" fill="none" stroke="currentColor" strokeWidth="2" /></svg>
  ),
  cop: (
    <svg viewBox="0 0 24 24"><rect x="3" y="10" width="18" height="7" rx="2" fill="currentColor" /><path d="M7 10l2-4h6l2 4" fill="currentColor" /><rect x="9.5" y="3" width="2.4" height="2.4" fill="#ff4a3a" /><rect x="12.1" y="3" width="2.4" height="2.4" fill="#3a8bff" /><circle cx="7.5" cy="17.5" r="2" fill="#2b1612" /><circle cx="16.5" cy="17.5" r="2" fill="#2b1612" /></svg>
  ),
};

const CONTROL_INFO: Record<ControlMode, { label: string; hint: string; icon: ReactElement }> = {
  joystick: {
    label: "STICK",
    hint: "Thumb anywhere · point where to ride",
    icon: (
      <svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" strokeWidth="2" /><circle cx="15" cy="9" r="3.6" fill="currentColor" /></svg>
    ),
  },
  drag: {
    label: "DRAG",
    hint: "Slide left / right to lean",
    icon: (
      <svg viewBox="0 0 24 24"><path d="M3 12h18M7 8l-4 4 4 4M17 8l4 4-4 4" stroke="currentColor" strokeWidth="2.2" fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
    ),
  },
  sides: {
    label: "SIDES",
    hint: "Hold left or right half",
    icon: (
      <svg viewBox="0 0 24 24"><rect x="3" y="5" width="7.5" height="14" rx="1.5" fill="currentColor" /><rect x="13.5" y="5" width="7.5" height="14" rx="1.5" fill="none" stroke="currentColor" strokeWidth="2" /></svg>
    ),
  },
};

function ControlPicker({ value, onChange }: { value: ControlMode; onChange: (m: ControlMode) => void }) {
  return (
    <div className="control-picker">
      <div className="picker-row" role="radiogroup" aria-label="Touch controls">
        {(Object.keys(CONTROL_INFO) as ControlMode[]).map((m) => (
          <button key={m} role="radio" aria-checked={value === m} className={value === m ? "active" : ""} onClick={() => onChange(m)}>
            {CONTROL_INFO[m].icon}
            <span>{CONTROL_INFO[m].label}</span>
          </button>
        ))}
      </div>
      <p className="picker-hint">{CONTROL_INFO[value].hint}</p>
    </div>
  );
}

function TunePanel({ tuning, onChange, onClose }: { tuning: Tuning; onChange: (t: Tuning) => void; onClose: () => void }) {
  const set = (k: TuningKey, v: number) => onChange({ ...tuning, [k]: v });
  return (
    <div className="sheet-backdrop" onPointerDown={onClose}>
      <section className="sheet" onPointerDown={(e) => e.stopPropagation()} aria-label="Tuning">
        <header>
          <div>
            <span className="eyebrow">GARAGE · LIVE TUNING</span>
            <h3>Tune the ride</h3>
          </div>
          <button className="ghost-btn" onClick={() => onChange({ ...DEFAULT_TUNING })}>RESET</button>
        </header>
        <div className="sheet-body">
          {(["Bike", "Police"] as const).map((g) => (
            <div key={g} className="tune-group">
              <h4>{g === "Bike" ? "Outlaw bike" : "Police"}</h4>
              {TUNING_META.filter((m) => m.group === g).map((m) => (
                <label key={m.key} className="tune-row">
                  <span>{m.label}</span>
                  <input type="range" min={m.min} max={m.max} step={m.step} value={tuning[m.key]} onChange={(e) => set(m.key, Number(e.target.value))} />
                  <b>{tuning[m.key].toFixed(m.step < 0.1 ? 2 : 1)}</b>
                </label>
              ))}
            </div>
          ))}
        </div>
        <button className="cta small" onClick={onClose}>
          <span>DONE</span>
        </button>
      </section>
    </div>
  );
}

function CountUp({ value }: { value: number }) {
  const [shown, setShown] = useState(0);
  useEffect(() => {
    let raf = 0;
    const t0 = performance.now();
    const dur = Math.min(1400, 500 + value / 40);
    const tick = (now: number) => {
      const t = Math.min(1, (now - t0) / dur);
      setShown(Math.round(value * (1 - Math.pow(1 - t, 3))));
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [value]);
  return <>{fmt(shown)}</>;
}

// ------------------------------------------------------------------ app
const EMPTY_HUD: HudState = { score: 0, best: 0, wanted: 1, heat: 0, hp: 100, smashed: 0, chain: 0, chainT: 0, drift: 0, time: 0 };

export default function App() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const overlayRef = useRef<HTMLDivElement>(null);
  const gameRef = useRef<Game | null>(null);
  const screenRef = useRef<Screen>("title");
  const overAtRef = useRef(0);
  const [screen, setScreenState] = useState<Screen>("title");
  const [hud, setHud] = useState<HudState>(EMPTY_HUD);
  const [banner, setBanner] = useState<Banner | null>(null);
  const [stats, setStats] = useState<RunStats | null>(null);
  const [control, setControl] = useState<ControlMode>(() => (safeStorage.get("heatwave-moto-control") as ControlMode) || "joystick");
  const [muted, setMuted] = useState(() => safeStorage.get("heatwave-moto-muted") === "1");
  const [tuning, setTuning] = useState<Tuning>(loadTuning);
  const [showTune, setShowTune] = useState(false);
  const [best, setBest] = useState(0);
  const [failed, setFailed] = useState(false);

  const showTuneRef = useRef(false);
  useEffect(() => {
    showTuneRef.current = showTune;
  }, [showTune]);

  const setScreen = useCallback((s: Screen) => {
    screenRef.current = s;
    setScreenState(s);
  }, []);

  useEffect(() => {
    if (!canvasRef.current || !overlayRef.current) return;
    let game: Game;
    try {
      game = new Game(canvasRef.current, overlayRef.current, {
        onHud: (h) => setHud(h),
        onBanner: (text, tone) => setBanner({ id: performance.now(), text, tone }),
        onGameOver: (s) => {
          overAtRef.current = performance.now();
          setStats(s);
          setBest(s.best);
          setScreen("over");
        },
        onPauseRequest: () => {
          if (showTuneRef.current) return;
          if (screenRef.current === "playing") {
            if (gameRef.current?.pause()) setScreen("paused");
          } else if (screenRef.current === "paused") {
            if (gameRef.current?.resume()) setScreen("playing");
          }
        },
      });
    } catch (err) {
      console.error(err);
      setFailed(true);
      return;
    }
    gameRef.current = game;
    setBest(game.getBest());
    return () => {
      game.dispose();
      gameRef.current = null;
    };
  }, [setScreen]);

  useEffect(() => {
    gameRef.current?.setTuning(tuning);
    safeStorage.set("heatwave-moto-tuning", JSON.stringify(tuning));
  }, [tuning]);
  useEffect(() => {
    gameRef.current?.setControlMode(control);
    safeStorage.set("heatwave-moto-control", control);
  }, [control]);
  useEffect(() => {
    gameRef.current?.setMuted(muted);
    safeStorage.set("heatwave-moto-muted", muted ? "1" : "0");
  }, [muted]);
  useEffect(() => {
    if (!banner) return;
    const t = window.setTimeout(() => setBanner((b) => (b?.id === banner.id ? null : b)), banner.tone === "chain" ? 1300 : 1700);
    return () => window.clearTimeout(t);
  }, [banner]);

  const start = useCallback(() => {
    if (!gameRef.current) return;
    setStats(null);
    setBanner(null);
    setShowTune(false);
    gameRef.current.start();
    setScreen("playing");
  }, [setScreen]);
  const togglePause = useCallback(() => {
    const g = gameRef.current;
    if (!g) return;
    if (screenRef.current === "playing") {
      if (g.pause()) setScreen("paused");
    } else if (screenRef.current === "paused") {
      if (g.resume()) setScreen("playing");
    }
  }, [setScreen]);
  const toTitle = useCallback(() => {
    gameRef.current?.toTitle();
    setShowTune(false);
    setScreen("title");
  }, [setScreen]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase();
      if (showTune) {
        if (k === "escape") setShowTune(false);
        return;
      }
      if ((k === "enter" || k === " ") && screenRef.current === "title") start();
      else if ((k === "enter" || k === "r" || k === " ") && screenRef.current === "over" && performance.now() - overAtRef.current > 600) start();
      else if (k === "enter" && screenRef.current === "paused") togglePause();
      else if (k === "r" && screenRef.current === "paused") start();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [start, togglePause, showTune]);

  // restart only on a fresh tap that starts AND ends on the BUSTED screen
  const overDownRef = useRef(0);
  const overDown = () => {
    overDownRef.current = performance.now();
  };
  const overTap = () => {
    if (overDownRef.current > overAtRef.current + 450) start();
    overDownRef.current = 0;
  };
  const stop = (e: SyntheticEvent) => e.stopPropagation();

  return (
    <main className={`shell screen-${screen} ${hud.hp < 30 && screen === "playing" ? "danger" : ""}`}>
      <canvas ref={canvasRef} className="stage" />
      <div ref={overlayRef} className="overlay" />
      <div className="grade" />

      {failed && (
        <section className="fail">
          <h2>WebGL unavailable</h2>
          <p>This game needs WebGL. Try a recent Chrome, Safari or Firefox with hardware acceleration enabled.</p>
        </section>
      )}

      {(screen === "playing" || screen === "paused") && (
        <div className="hud">
          <div className="hud-left">
            <span className="label">SCORE</span>
            <strong className="score">{fmt(hud.score)}</strong>
            <span className="best">BEST {fmt(Math.max(best, hud.best))}</span>
            <Stars level={hud.wanted} heat={hud.heat} />
          </div>
          <div className="hud-right">
            <div className="hud-buttons">
              <button className="round-btn" onClick={() => setMuted((m) => !m)} aria-label={muted ? "Unmute" : "Mute"}>
                {muted ? Icon.soundOff : Icon.soundOn}
              </button>
              <button className="round-btn" onClick={togglePause} aria-label="Pause">
                {Icon.pause}
              </button>
            </div>
            <div className="smashed" key={hud.smashed}>
              {Icon.cop}
              <b>{hud.smashed}</b>
              <span>SMASHED</span>
            </div>
          </div>
          {hud.chain >= 1 && (
            <div className="chain" key={`c${hud.chain}`}>
              <span>CHAIN</span>
              <b>x{hud.chain}</b>
              <i style={{ transform: `scaleX(${hud.chainT})` }} />
            </div>
          )}
          {hud.drift > 15 && (
            <div className="drift-live">
              <span>DRIFT</span>
              <b>+{hud.drift}</b>
            </div>
          )}
          <Hull hp={hud.hp} />
        </div>
      )}

      {banner && (screen === "playing" || screen === "paused") && (
        <div className={`banner tone-${banner.tone}`} key={banner.id}>
          <span>{banner.text}</span>
        </div>
      )}

      {screen === "title" && (
        <section className="title">
          <div className="title-top">
            <div className="best-chip">
              <span>BEST</span>
              <b>{fmt(best)}</b>
            </div>
            <div className="hud-buttons">
              <button className="round-btn" onClick={() => setMuted((m) => !m)} aria-label={muted ? "Unmute" : "Mute"}>
                {muted ? Icon.soundOff : Icon.soundOn}
              </button>
              <button className="round-btn" onClick={() => setShowTune(true)} aria-label="Tuning">
                {Icon.tune}
              </button>
            </div>
          </div>
          <div className="title-center">
            <div className="kicker">
              <i />
              OUTLAW MOTO EDITION
              <i />
            </div>
            <Logo />
            <p className="tagline">
              You're not stronger than the cops.
              <br />
              <em>You're harder to catch.</em>
            </p>
            <ControlPicker value={control} onChange={setControl} />
            <button className="cta" onClick={start}>
              <span>RIDE</span>
              <b aria-hidden>›</b>
            </button>
          </div>
          <ol className="howto">
            <li>
              <b>01</b>Steer with one thumb
            </li>
            <li>
              <b>02</b>Lure cops into rocks
            </li>
            <li>
              <b>03</b>Chain the crashes
            </li>
          </ol>
          <p className="desktop-hint">DESKTOP · A / D or ← → · mouse drag · P pause</p>
        </section>
      )}

      {screen === "paused" && (
        <section className="modal">
          <span className="eyebrow">RADIO SILENCE</span>
          <h2 className="modal-title">PAUSED</h2>
          <button className="cta" onClick={togglePause}>
            <span>KEEP RIDING</span>
            <b aria-hidden>›</b>
          </button>
          <div className="modal-row">
            <button className="ghost-btn" onClick={start}>RESTART</button>
            <button className="ghost-btn" onClick={() => setShowTune(true)}>TUNE</button>
            <button className="ghost-btn" onClick={toTitle}>QUIT</button>
          </div>
          <ControlPicker value={control} onChange={setControl} />
        </section>
      )}

      {screen === "over" && stats && (
        <section className="modal over" onPointerDown={overDown} onPointerUp={overTap}>
          <div className="busted">BUSTED</div>
          {stats.newBest && <div className="new-best">NEW BEST!</div>}
          <div className="final">
            <span>SCORE</span>
            <strong>
              <CountUp value={stats.score} />
            </strong>
            <em>BEST {fmt(stats.best)}</em>
          </div>
          <div className="stat-row">
            <div><b>{fmtTime(stats.time)}</b><span>SURVIVED</span></div>
            <div><b>{stats.smashed}</b><span>SMASHED</span></div>
            <div><b>x{stats.bestChain}</b><span>BEST CHAIN</span></div>
            <div><b>{stats.nearMisses}</b><span>CLOSE CALLS</span></div>
          </div>
          <button className="cta" onPointerUp={stop} onClick={start}>
            <span>AGAIN</span>
            <b aria-hidden>↻</b>
          </button>
          <p className="tap-hint">TAP ANYWHERE TO RIDE AGAIN</p>
          <button className="ghost-btn" onPointerUp={stop} onClick={toTitle}>TITLE</button>
        </section>
      )}

      {showTune && <TunePanel tuning={tuning} onChange={setTuning} onClose={() => setShowTune(false)} />}
    </main>
  );
}
