import { useRef, useState } from "react";
import {
  ArrowUpRight,
  CameraIcon,
  ChevronDown,
  ChevronUp,
  CompassIcon,
  LayersIcon,
  PauseIcon,
  PlayIcon,
  SectionIcon,
  SoundIcon,
  SunIcon,
  WindIcon,
} from "./icons";
import { CHAPTERS, FILM_DURATION, formatSunTime, formatTime } from "../data/chapters";
import type { ExperienceParams, FrameReport } from "../three/engine";

interface DockProps {
  params: ExperienceParams;
  report: FrameReport | null;
  audioOn: boolean;
  level: number;
  volume: number;
  onParams: (patch: Partial<ExperienceParams>) => void;
  onSeek: (time: number) => void;
  onVolume: (value: number) => void;
  onToggleSound: () => void;
  onRestart: () => void;
}

type TabId = "light" | "section" | "site" | "camera";

const TABS: { id: TabId; label: string; zh: string; icon: typeof SunIcon }[] = [
  { id: "light", label: "SOLAR", zh: "光", icon: SunIcon },
  { id: "section", label: "SECTION", zh: "剖", icon: SectionIcon },
  { id: "site", label: "ATMOSPHERE", zh: "境", icon: WindIcon },
  { id: "camera", label: "CAMERA", zh: "镜", icon: CameraIcon },
];

function Label({ children, meta }: { children: React.ReactNode; meta?: React.ReactNode }) {
  return (
    <div className="mb-2 flex items-center justify-between gap-3">
      <span className="text-[7.5px] tracking-[0.22em] text-white/42 mono">{children}</span>
      {meta ? <span className="text-[8px] tracking-[0.12em] text-white/60 mono">{meta}</span> : null}
    </div>
  );
}

function Slider({
  value,
  min,
  max,
  step,
  onChange,
  ariaLabel,
}: {
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (v: number) => void;
  ariaLabel: string;
}) {
  return (
    <input
      type="range"
      min={min}
      max={max}
      step={step}
      value={value}
      aria-label={ariaLabel}
      onChange={(e) => onChange(parseFloat(e.target.value))}
    />
  );
}

function Segmented<T extends string>({
  value,
  options,
  onChange,
  small,
}: {
  value: T;
  options: { value: T; label: string }[];
  onChange: (v: T) => void;
  small?: boolean;
}) {
  return (
    <div className="flex border border-white/15">
      {options.map((o) => (
        <button
          key={o.value}
          onClick={() => onChange(o.value)}
          className={`flex-1 border-r border-white/12 py-2 text-[8px] tracking-[0.12em] mono transition last:border-r-0 ${
            value === o.value ? "bg-[#efe7d8] text-[#141a16]" : "text-white/45 hover:bg-white/5 hover:text-white/80"
          } ${small ? "px-1.5" : "px-2.5"}`}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

function Switch({ on, onClick, label }: { on: boolean; onClick: () => void; label: string }) {
  return (
    <button onClick={onClick} className="flex w-full items-center justify-between gap-3 py-0.5 text-left">
      <span className="text-[8.5px] tracking-[0.08em] text-white/55">{label}</span>
      <span className={`relative h-[12px] w-[24px] rounded-full border transition ${on ? "border-[#e08a4d]/70 bg-[#e08a4d]/25" : "border-white/20 bg-white/5"}`}>
        <span className={`absolute top-[2px] h-[6px] w-[6px] rounded-full transition-all ${on ? "left-[14px] bg-[#e08a4d]" : "left-[2px] bg-white/45"}`} />
      </span>
    </button>
  );
}

function solarLux(intensity: number, elevation: number) {
  if (elevation < -1) return 0;
  return Math.round(intensity * 41000);
}

function LightTab({ params, report, onParams }: Pick<DockProps, "params" | "report" | "onParams">) {
  const hour = report?.sun.hour ?? 8.2;
  const elevation = report?.sun.elevation ?? 20;
  const kelvin = report?.sun.kelvin ?? 5500;
  const presets: { label: string; hour: number }[] = [
    { label: "DAWN", hour: 6.15 },
    { label: "NOON", hour: 12.0 },
    { label: "GOLDEN", hour: 17.35 },
    { label: "BLUE HOUR", hour: 19.55 },
  ];
  return (
    <div className="grid grid-cols-1 gap-x-6 gap-y-4 md:grid-cols-12">
      <div className="md:col-span-5">
        <Label meta={<span className="flex items-center gap-1"><span className={`h-1 w-1 rounded-full ${params.sunAuto ? "bg-[#9fc28f]" : "bg-[#e08a4d]"}`} />{params.sunAuto ? "AUTO TIMELINE" : "MANUAL"}</span>}>
          SOLAR TIME / 日照时刻
        </Label>
        <div className="flex items-baseline gap-3">
          <span className="font-display text-[36px] leading-none tracking-[-0.01em] text-[#f2ecdf]">{formatSunTime(hour)}</span>
          <span className="text-[8px] leading-relaxed tracking-[0.12em] text-white/35 mono">LOCAL<br />UTC+8</span>
          <button
            onClick={() => onParams({ sunAuto: !params.sunAuto })}
            className={`ml-auto border px-2.5 py-1.5 text-[7.5px] tracking-[0.16em] mono transition ${
              params.sunAuto
                ? "border-[#a9c39a]/40 bg-[#9fc28f]/10 text-[#c3d7b7]"
                : "border-[#e08a4d]/50 bg-[#e08a4d]/10 text-[#efbc92]"
            }`}
          >
            {params.sunAuto ? "AUTO" : "SET AUTO"}
          </button>
        </div>
        <div className="mt-2.5">
          <Slider value={hour} min={0} max={24} step={0.02} ariaLabel="Solar time" onChange={(v) => onParams({ sunAuto: false, sunTime: v })} />
        </div>
        <div className="mt-1 flex justify-between text-[7px] text-white/25 mono">
          <span>00</span><span>06</span><span>12</span><span>18</span><span>24</span>
        </div>
        <div className="mt-2.5 flex gap-1.5">
          {presets.map((p) => (
            <button
              key={p.label}
              onClick={() => onParams({ sunAuto: false, sunTime: p.hour })}
              className={`flex-1 border px-1 py-1.5 text-[7px] tracking-[0.1em] mono transition ${
                Math.abs(hour - p.hour) < 0.12
                  ? "border-[#e0b184]/50 bg-[#e0b184]/10 text-[#ecc8a4]"
                  : "border-white/10 text-white/38 hover:border-white/30 hover:text-white/70"
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>
      <div className="md:col-span-4 md:border-l md:border-white/10 md:pl-6">
        <Label meta={`${kelvin} K`}>HELIODON READOUT / 日照仪</Label>
        <div className="grid grid-cols-2 gap-x-4 gap-y-2.5">
          {[
            ["ALTITUDE", `${elevation.toFixed(1)}°`],
            ["AZIMUTH", `${(report?.sun.azimuth ?? 0).toFixed(0)}°`],
            ["DIRECT ILLUM.", `${solarLux(report?.sun.intensity ?? 0, elevation).toLocaleString("en-US")} lx`],
            ["COLOUR TEMP.", `${Math.round(kelvin / 50) * 50} K`],
          ].map(([k, v]) => (
            <div key={k}>
              <div className="text-[6.5px] tracking-[0.16em] text-white/28 mono">{k}</div>
              <div className="mt-0.5 text-[11px] tracking-[0.02em] text-white/78 mono">{v}</div>
            </div>
          ))}
        </div>
        <div className="mt-2.5 h-[3px] w-full overflow-hidden bg-white/10">
          <div
            className="h-full bg-gradient-to-r from-[#778ca8] via-[#f1c99a] to-[#e08a4d]"
            style={{ width: `${Math.max(2, Math.min(100, (1 - Math.abs(elevation) / 90) * 100))}%` }}
          />
        </div>
      </div>
      <div className="md:col-span-3 md:border-l md:border-white/10 md:pl-6">
        <Label meta={`${Math.round(params.exposure * 100)}%`}>EXPOSURE / 曝光</Label>
        <Slider value={params.exposure} min={0.55} max={1.7} step={0.01} ariaLabel="Exposure" onChange={(v) => onParams({ exposure: v })} />
        <div className="mt-0.5 flex justify-between text-[7px] text-white/25 mono">
          <span>−1.0</span><span>0</span><span>+1.5</span>
        </div>
        <div className="mt-3 border-t border-white/10 pt-2">
          <div className="flex items-center justify-between text-[7.5px] tracking-[0.1em] text-white/35 mono">
            <span>INTERIOR / 室内照度</span>
            <span className="text-[#eac19c]/80">2700 K</span>
          </div>
          <div className="mt-1.5 h-[3px] bg-white/10">
            <div className="h-full bg-[#e0a468]" style={{ width: `${Math.min(100, 14 + (report?.night ?? 0) * 86)}%` }} />
          </div>
          <div className="mt-1.5 text-[7px] leading-relaxed text-white/25">
            Automated night scene · linear wall-wash + low glare downlights.
          </div>
        </div>
      </div>
    </div>
  );
}

function SectionTab({ params, onParams }: Pick<DockProps, "params" | "onParams">) {
  const axis = params.sectionAxis;
  const metres =
    axis === "x"
      ? (params.sectionPos * 30).toFixed(1)
      : axis === "y"
        ? (1 + ((params.sectionPos + 1) / 2) * 15).toFixed(1)
        : axis === "z"
          ? (params.sectionPos * 20).toFixed(1)
          : "—";
  return (
    <div className="grid grid-cols-1 gap-x-6 gap-y-4 md:grid-cols-12">
      <div className="md:col-span-4">
        <Label meta="A—A′">CLIPPING PLANE / 三维剖切</Label>
        <Segmented
          value={params.sectionAxis}
          onChange={(v) => onParams({ sectionAxis: v })}
          options={[
            { value: "off", label: "OFF" },
            { value: "x", label: "X" },
            { value: "y", label: "Y" },
            { value: "z", label: "Z" },
          ]}
        />
        <div className="mt-3 flex items-center justify-between">
          <span className="text-[8px] tracking-[0.12em] text-white/40">CUT POSITION</span>
          <span className="text-[9px] text-[#ebc19c] mono">{metres} m</span>
        </div>
        <div className="mt-1.5">
          <Slider value={params.sectionPos} min={-1} max={1} step={0.005} ariaLabel="Section position" onChange={(v) => onParams({ sectionPos: v })} />
        </div>
        <div className="mt-0.5 flex justify-between text-[7px] text-white/22 mono">
          <span>−30</span><span>0</span><span>+30</span>
        </div>
      </div>
      <div className="md:col-span-4 md:border-l md:border-white/10 md:pl-6">
        <Label meta={`${Math.round(params.explode * 100)}%`}>EXPLODE ASSEMBLY / 爆炸分解</Label>
        <Slider value={params.explode} min={0} max={1} step={0.005} ariaLabel="Exploded view" onChange={(v) => onParams({ explode: v })} />
        <div className="mt-0.5 flex justify-between text-[7px] text-white/22 mono">
          <span>ASSEMBLED</span><span>DISASSEMBLED</span>
        </div>
        <div className="mt-3 grid grid-cols-3 gap-1.5">
          {[
            ["ROOF", "GLT diagrid"],
            ["SKIN", "unitised"],
            ["CORE", "C50/60"],
          ].map(([a, b]) => (
            <div key={a} className="border border-white/10 px-1.5 py-1.5">
              <div className="text-[6.5px] tracking-[0.14em] text-[#d8b190]/65 mono">{a}</div>
              <div className="mt-0.5 text-[7.5px] text-white/45">{b}</div>
            </div>
          ))}
        </div>
      </div>
      <div className="md:col-span-4 md:border-l md:border-white/10 md:pl-6">
        <Label meta="SIX BAYS">TECTONIC KEY / 构造尺度</Label>
        <div className="space-y-[5px]">
          {[
            ["Clear span", "24.0 m"],
            ["Bay grid", "6.4 × 6.4 m"],
            ["Floor-to-floor", "4.6 m"],
            ["Slab edge", "380 mm"],
            ["Glazing module", "2.4 m"],
          ].map(([k, v]) => (
            <div key={k} className="flex items-center justify-between border-b border-white/8 pb-[4px]">
              <span className="text-[8px] text-white/40">{k}</span>
              <span className="text-[8px] text-white/70 mono">{v}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function SiteTab({ params, audioOn, volume, level, onParams, onVolume, onToggleSound }: Pick<DockProps, "params" | "audioOn" | "volume" | "level" | "onParams" | "onVolume" | "onToggleSound">) {
  return (
    <div className="grid grid-cols-1 gap-x-6 gap-y-4 md:grid-cols-12">
      <div className="md:col-span-5">
        <Label meta={`${Math.round(params.wind * 100)}%`}>WIND / 风速</Label>
        <Slider value={params.wind} min={0} max={1} step={0.01} ariaLabel="Wind" onChange={(v) => onParams({ wind: v })} />
        <div className="mt-2" />
        <Label meta={`${Math.round(params.cloud * 100)}%`}>CLOUD COVER / 云量</Label>
        <Slider value={params.cloud} min={0} max={1} step={0.01} ariaLabel="Cloud cover" onChange={(v) => onParams({ cloud: v })} />
        <div className="mt-2" />
        <Label meta={`${Math.round(params.fog * 100)}%`}>MARINE LAYER / 海雾</Label>
        <Slider value={params.fog} min={0} max={1} step={0.01} ariaLabel="Fog" onChange={(v) => onParams({ fog: v })} />
      </div>
      <div className="md:col-span-4 md:border-l md:border-white/10 md:pl-6">
        <Label meta={params.quality === "high" ? "CINEMATIC" : "BALANCED"}>RENDER / 渲染质量</Label>
        <Segmented
          value={params.quality}
          onChange={(v) => onParams({ quality: v })}
          options={[
            { value: "high", label: "CINEMATIC" },
            { value: "balanced", label: "BALANCED" },
          ]}
        />
        <div className="mt-3 space-y-2">
          <Switch on={params.callouts} onClick={() => onParams({ callouts: !params.callouts })} label="3D tracked callouts / 构造标注" />
          <Switch on={audioOn} onClick={onToggleSound} label="Generative soundscape / 声景" />
        </div>
        <div className="mt-2 text-[7px] leading-relaxed text-white/25">
          High quality renders bloom, 2048² procedural shadows and 1.6× supersampling.
        </div>
      </div>
      <div className="md:col-span-3 md:border-l md:border-white/10 md:pl-6">
        <Label meta={audioOn ? `${Math.round(volume * 100)}%` : "MUTED"}>SOUND / 配乐</Label>
        <div className="flex items-center gap-2">
          <button
            onClick={onToggleSound}
            className="flex h-7 w-7 shrink-0 items-center justify-center border border-white/20 text-white/65 transition hover:border-[#e08a4d]/60 hover:text-white"
            aria-label="Toggle soundscape"
          >
            <SoundIcon className="h-3.5 w-3.5" />
          </button>
          <Slider value={volume} min={0} max={1} step={0.01} ariaLabel="Volume" onChange={onVolume} />
        </div>
        <div className="mt-2 flex items-end gap-[3px]">
          {Array.from({ length: 24 }).map((_, i) => (
            <span
              key={i}
              className="flex-1 bg-[#d8a170]/55"
              style={{
                height: `${audioOn ? Math.max(2, Math.min(22, level * 260 * (0.5 + Math.abs(Math.sin(i * 0.7 + 1))))) : 2}px`,
              }}
            />
          ))}
        </div>
        <div className="mt-1 text-[7px] leading-relaxed text-white/25">
          Four-layer procedural score. No samples, no network.
        </div>
      </div>
    </div>
  );
}

function CameraTab({ params, onParams, onRestart }: Pick<DockProps, "params" | "onParams" | "onRestart">) {
  const modes: { id: "cinematic" | "orbit" | "walk"; label: string; zh: string; icon: typeof CameraIcon }[] = [
    { id: "cinematic", label: "CINEMATIC", zh: "电影镜头", icon: CameraIcon },
    { id: "orbit", label: "ORBIT", zh: "环绕检视", icon: CompassIcon },
    { id: "walk", label: "FREE FLIGHT", zh: "自由漫游", icon: LayersIcon },
  ];
  return (
    <div className="grid grid-cols-1 gap-x-6 gap-y-4 md:grid-cols-12">
      <div className="md:col-span-5">
        <Label meta="WASD / DRAG">CAMERA RIG / 镜头</Label>
        <div className="grid grid-cols-3 gap-1.5">
          {modes.map((m) => {
            const Icon = m.icon;
            const active = params.cameraMode === m.id;
            return (
              <button
                key={m.id}
                onClick={() => onParams({ cameraMode: m.id })}
                className={`flex flex-col items-start gap-1.5 border px-2 py-2 text-left transition ${
                  active ? "border-[#e0b184]/60 bg-[#e0b184]/10" : "border-white/12 hover:border-white/30 hover:bg-white/5"
                }`}
              >
                <Icon className={`h-3.5 w-3.5 ${active ? "text-[#efc49e]" : "text-white/40"}`} />
                <span className={`text-[7.5px] tracking-[0.12em] mono ${active ? "text-[#f0e7db]" : "text-white/45"}`}>{m.label}</span>
                <span className="text-[7px] text-white/28">{m.zh}</span>
              </button>
            );
          })}
        </div>
        <div className="mt-2 text-[7px] leading-relaxed text-white/25">
          Free flight: W A S D to move · drag to look · Q / E for elevation · shift to accelerate.
        </div>
      </div>
      <div className="md:col-span-4 md:border-l md:border-white/10 md:pl-6">
        <Label meta={`${params.speed.toFixed(1)}×`}>PLAYBACK / 播放速度</Label>
        <div className="flex">
          {[0.5, 1, 1.5, 2].map((s) => (
            <button
              key={s}
              onClick={() => onParams({ speed: s })}
              className={`flex-1 border border-r-0 border-white/12 py-1.5 text-[8px] mono last:border-r ${
                params.speed === s ? "bg-[#efe7d8] text-[#141a16]" : "text-white/45 hover:bg-white/5"
              }`}
            >
              {s}×
            </button>
          ))}
        </div>
        <button
          onClick={onRestart}
          className="mt-3 flex w-full items-center justify-between border border-white/15 px-2.5 py-2 text-[8px] tracking-[0.14em] text-white/60 transition hover:border-[#e08a4d]/60 hover:text-white mono"
        >
          REPLAY THE FILM — 01:48 <ArrowUpRight className="h-3 w-3" />
        </button>
      </div>
      <div className="md:col-span-3 md:border-l md:border-white/10 md:pl-6">
        <Label meta={params.cameraMode.toUpperCase()}>CURRENT LENS / 当前镜头</Label>
        <div className="space-y-1.5">
          {[
            ["TAKE", "continuous"],
            ["FOV", params.cameraMode === "cinematic" ? "34–47°" : params.cameraMode === "walk" ? "52°" : "var."],
            ["STABILISER", "spline / damped"],
            ["PALETTE", "sage + ember"],
          ].map(([k, v]) => (
            <div key={k} className="flex justify-between text-[7.5px]">
              <span className="text-white/28 mono tracking-[0.12em]">{k}</span>
              <span className="text-white/60">{v}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function StudioDock(props: DockProps) {
  const { params, report, onParams, onSeek, onRestart } = props;
  const [tab, setTab] = useState<TabId>("light");
  const [open, setOpen] = useState(() => (typeof window === "undefined" ? false : window.innerWidth >= 1100 && window.innerHeight >= 940));
  const wasPlaying = useRef(false);
  const time = report?.time ?? 0;
  const playing = report?.playing ?? params.playing;
  const ended = report?.ended ?? false;
  const progress = Math.max(0, Math.min(100, (time / FILM_DURATION) * 100));

  const onScrubStart = () => {
    wasPlaying.current = params.playing;
    if (params.playing) onParams({ playing: false });
  };
  const onScrubEnd = () => {
    if (wasPlaying.current) onParams({ playing: true });
    wasPlaying.current = false;
  };

  const togglePlay = () => {
    if (ended) {
      onRestart();
      return;
    }
    onParams({ playing: !params.playing });
  };

  return (
    <div className="absolute inset-x-0 bottom-0 z-40 px-2 pb-2 md:px-5 md:pb-4">
      <div className="mx-auto max-w-[1560px] border border-white/18 bg-[#0c1411]/94 shadow-[0_-20px_80px_rgba(0,0,0,0.52)] backdrop-blur-[24px]">
        <div className="flex items-center gap-2 border-b border-white/10 px-2.5 md:px-3.5">
          <div className="flex shrink-0 items-center gap-2 py-2">
            <span className="hidden text-[8px] tracking-[0.22em] text-white/55 mono sm:inline">ARCHVIZ STUDIO</span>
            <span className="hidden h-[3px] w-[3px] rounded-full bg-[#e08a4d] sm:inline" />
            <span className="hidden text-[7px] tracking-[0.14em] text-white/25 mono md:inline">TIDAL / SCENE 01</span>
          </div>
          <div className="thin-scroll ml-0 flex min-w-0 flex-1 items-center overflow-x-auto md:ml-3">
            {TABS.map((t) => {
              const Icon = t.icon;
              const active = tab === t.id;
              return (
                <button
                  key={t.id}
                  onClick={() => {
                    setTab(t.id);
                    setOpen(true);
                  }}
                  className={`relative flex shrink-0 items-center gap-1.5 px-2 py-2 text-[7.5px] tracking-[0.13em] mono transition md:px-3 ${
                    active ? "text-[#f4ede0]" : "text-white/38 hover:text-white/75"
                  }`}
                >
                  <Icon className={`h-3 w-3 ${active ? "text-[#e6b68c]" : "opacity-60"}`} />
                  {t.label}
                  {active && <span className="absolute inset-x-2 bottom-0 h-px bg-[#e08a4d]" />}
                </button>
              );
            })}
          </div>
          <div className="ml-auto flex shrink-0 items-center gap-1.5">
            <span className="hidden items-center gap-1.5 border border-white/10 px-2 py-1 text-[7px] tracking-[0.12em] text-white/40 mono lg:flex">
              <span className={`h-1 w-1 rounded-full ${params.quality === "high" ? "bg-[#9fc28f]" : "bg-[#e0b184]"}`} />
              {params.quality === "high" ? "CINEMATIC" : "BALANCED"}
            </span>
            <button
              onClick={() => setOpen((v) => !v)}
              className="flex h-7 items-center gap-1.5 border border-white/12 px-2 text-[7px] tracking-[0.12em] text-white/45 transition hover:border-white/30 hover:text-white mono"
              aria-expanded={open}
              aria-label={open ? "Collapse studio controls" : "Expand studio controls"}
            >
              <span className="hidden sm:inline">{open ? "CLOSE" : "CONSOLE"}</span>
              {open ? <ChevronDown className="h-3 w-3" /> : <ChevronUp className="h-3 w-3" />}
            </button>
          </div>
        </div>

        {open && (
          <div className="max-h-[31vh] overflow-y-auto px-3 py-2.5 thin-scroll md:max-h-[24vh] md:px-4 md:py-2.5">
            {tab === "light" && <LightTab params={params} report={report} onParams={onParams} />}
            {tab === "section" && <SectionTab params={params} onParams={onParams} />}
            {tab === "site" && (
              <SiteTab
                params={params}
                audioOn={props.audioOn}
                volume={props.volume}
                level={props.level}
                onParams={onParams}
                onVolume={props.onVolume}
                onToggleSound={props.onToggleSound}
              />
            )}
            {tab === "camera" && <CameraTab params={params} onParams={onParams} onRestart={onRestart} />}
          </div>
        )}

        <div className="flex items-center gap-2 border-t border-white/10 px-2.5 py-1.5 md:gap-3 md:px-3.5 md:py-2">
          <button
            onClick={togglePlay}
            className="group flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#efe8da] text-[#141a16] shadow-[0_2px_12px_rgba(0,0,0,0.25)] transition hover:scale-[1.06] hover:bg-white active:scale-[0.96] md:h-11 md:w-11"
            aria-label={ended ? "Replay the film" : playing ? "Pause the film" : "Play the film"}
          >
            {ended ? (
              <span className="text-[9px] font-medium tracking-wider mono">RE</span>
            ) : playing ? (
              <PauseIcon className="h-3.5 w-3.5" />
            ) : (
              <PlayIcon className="ml-[1px] h-3.5 w-3.5" />
            )}
          </button>
          <div className="w-[70px] shrink-0 md:w-[86px]">
            <div className="flex items-baseline gap-1">
              <span className="text-[11px] tracking-[0.03em] text-[#f1ece1] mono">{formatTime(time)}</span>
              <span className="text-[7.5px] text-white/25 mono">/ {formatTime(FILM_DURATION)}</span>
            </div>
            <div className="mt-0.5 flex items-center gap-1">
              <span className={`h-1 w-1 rounded-full ${playing ? "bg-[#e08a4d]" : "bg-white/30"}`} />
              <span className="hidden text-[6.5px] tracking-[0.14em] text-white/28 mono sm:inline">
                {ended ? "COMPLETE" : playing ? "PLAYING" : "PAUSED"}
              </span>
            </div>
          </div>
          <div className="relative min-w-0 flex-1">
            <div className="mb-0 hidden items-center justify-between xl:flex">
              {CHAPTERS.map((c, i) => (
                <button
                  key={c.id}
                  onClick={() => onSeek(c.start + 0.04)}
                  className={`min-w-0 overflow-hidden pr-1 text-left text-[6.5px] tracking-[0.06em] mono transition ${
                    (report?.chapter ?? 0) === i ? "text-[#e8bc93]" : "text-white/25 hover:text-white/60"
                  }`}
                  style={{ width: `${((c.end - c.start) / FILM_DURATION) * 100}%` }}
                >
                  <span className="block overflow-hidden whitespace-nowrap">
                    {c.index} {(c.title.length > 9 ? c.title.split(" ")[0] : c.title).toUpperCase()}
                  </span>
                </button>
              ))}
            </div>
            <div className="relative flex h-5 items-center">
              <div className="absolute inset-x-0 top-1/2 h-px -translate-y-1/2 bg-white/15" />
              <div className="absolute left-0 top-1/2 h-[2px] -translate-y-1/2 bg-[#dca06c]" style={{ width: `${progress}%` }} />
              {CHAPTERS.map((c) => (
                <span
                  key={c.id}
                  className="absolute top-1/2 h-[5px] w-px -translate-y-1/2 bg-white/30"
                  style={{ left: `${(c.start / FILM_DURATION) * 100}%` }}
                />
              ))}
              <span
                className="absolute top-1/2 h-[8px] w-[8px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#f4e8d7] bg-[#0b1210] shadow-[0_0_0_3px_rgba(224,138,77,0.16)]"
                style={{ left: `${progress}%` }}
              />
              <input
                className="scrub relative z-10 w-full opacity-0"
                type="range"
                min={0}
                max={FILM_DURATION}
                step={0.05}
                value={time}
                aria-label="Film timeline"
                onPointerDown={onScrubStart}
                onPointerUp={onScrubEnd}
                onPointerCancel={onScrubEnd}
                onChange={(e) => onSeek(parseFloat(e.target.value))}
              />
            </div>
          </div>
          <div className="hidden items-center gap-1.5 lg:flex">
            <span className="border border-white/10 px-2 py-1 text-[7px] tracking-[0.12em] text-white/35 mono">
              {params.cameraMode === "cinematic" ? "AUTO CAMERA" : params.cameraMode === "orbit" ? "ORBIT" : "FREE FLIGHT"}
            </span>
          </div>
          <button
            onClick={() => {
              setTab("camera");
              setOpen(true);
            }}
            className="flex h-8 w-8 shrink-0 items-center justify-center border border-white/12 text-white/45 transition hover:border-[#e08a4d]/50 hover:text-white lg:hidden"
            aria-label="Camera controls"
          >
            <CameraIcon className="h-3.5 w-3.5" />
          </button>
          <div className="hidden shrink-0 items-center gap-1 text-[7px] tracking-[0.12em] text-white/30 mono sm:flex">
            <button
              onClick={() => onParams({ speed: params.speed === 2 ? 0.5 : params.speed === 0.5 ? 1 : params.speed === 1 ? 1.5 : 2 })}
              className="border border-white/12 px-1.5 py-1 transition hover:border-white/30 hover:text-white/70"
              aria-label="Change playback speed"
            >
              {params.speed}×
            </button>
            <span className="hidden xl:inline">{Math.round(window.innerHeight * (window.devicePixelRatio || 1))}P / {report?.fps && report.fps > 1 ? Math.round(report.fps) : "—"} FPS</span>
          </div>
        </div>
      </div>
    </div>
  );
}
