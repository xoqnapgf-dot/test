import { useState } from "react";
import type { WeatherState } from "../three/environment";
import type { FilmTelemetry, SectionAxis } from "../three/film";
import { solarPhase, timeOfDayLabel } from "../data/chapters";
import { cn } from "../utils/cn";
import { CloseIcon, ResetIcon, SlidersIcon, SunIcon } from "./Icons";

type StudioTab = "light" | "section" | "weather" | "render";

const TABS: Array<{ id: StudioTab; label: string; en: string }> = [
  { id: "light", label: "日光", en: "SUN" },
  { id: "section", label: "剖切", en: "CUT" },
  { id: "weather", label: "气候", en: "CLIMATE" },
  { id: "render", label: "成像", en: "RENDER" },
];

const TIME_PRESETS = [
  { label: "晨曦", en: "06:30", value: 6.5, icon: "sunrise" },
  { label: "正午", en: "12:30", value: 12.5, icon: "noon" },
  { label: "金时", en: "17:30", value: 17.5, icon: "golden" },
  { label: "蓝调", en: "18:40", value: 18.67, icon: "blue" },
  { label: "夜幕", en: "21:00", value: 21, icon: "night" },
];

const WEATHER_PRESETS: Array<{ label: string; en: string; state: WeatherState }> = [
  { label: "平静", en: "CALM", state: { cloud: 0.2, fog: 0.09, wind: 0.15 } },
  { label: "海雾", en: "SEA MIST", state: { cloud: 0.55, fog: 0.78, wind: 0.22 } },
  { label: "信风", en: "TRADE WIND", state: { cloud: 0.32, fog: 0.18, wind: 0.82 } },
  { label: "雨后", en: "AFTER RAIN", state: { cloud: 0.68, fog: 0.46, wind: 0.42 } },
];

function ValueRow({ label, value, unit }: { label: string; value: string; unit?: string }) {
  return (
    <div className="flex items-baseline justify-between border-b border-white/8 py-2">
      <span className="text-[8px] tracking-[.08em] text-white/45">{label}</span>
      <span className="text-[9px] tabular-nums tracking-[.08em] text-white/76">
        {value}
        {unit && <span className="ml-1 text-[6px] text-white/28">{unit}</span>}
      </span>
    </div>
  );
}

function SliderRow({
  label,
  en,
  value,
  display,
  min = 0,
  max = 1,
  step = 0.01,
  onChange,
}: {
  label: string;
  en: string;
  value: number;
  display: string;
  min?: number;
  max?: number;
  step?: number;
  onChange: (value: number) => void;
}) {
  const fill = ((value - min) / (max - min)) * 100;
  return (
    <div className="mb-4">
      <div className="mb-1.5 flex items-baseline justify-between">
        <span className="flex items-baseline gap-2">
          <span className="text-[9px] tracking-[.08em] text-white/68">{label}</span>
          <span className="text-[6px] uppercase tracking-[.16em] text-white/25">{en}</span>
        </span>
        <span className="text-[9px] tabular-nums tracking-[.06em] text-[var(--brass-bright)]">{display}</span>
      </div>
      <input
        className="range"
        style={{ "--fill": `${fill}%` } as React.CSSProperties}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(event) => onChange(Number(event.target.value))}
        aria-label={`${label} ${en}`}
      />
    </div>
  );
}

export function StudioPanel({
  open,
  onClose,
  telemetry,
  onTimeOfDay,
  onReleaseTime,
  onSection,
  onSectionAxis,
  onReleaseSection,
  onExplosion,
  onReleaseExplosion,
  onWeather,
  onWeatherPreset,
  exposure,
  onExposure,
  quality,
  onQuality,
  onResetView,
}: {
  open: boolean;
  onClose: () => void;
  telemetry: FilmTelemetry | null;
  onTimeOfDay: (hours: number) => void;
  onReleaseTime: () => void;
  onSection: (value: number) => void;
  onSectionAxis: (axis: SectionAxis) => void;
  onReleaseSection: () => void;
  onExplosion: (value: number) => void;
  onReleaseExplosion: () => void;
  onWeather: (next: Partial<WeatherState>) => void;
  onWeatherPreset: (weather: WeatherState) => void;
  exposure: number;
  onExposure: (value: number) => void;
  quality: number;
  onQuality: (value: number) => void;
  onResetView: () => void;
}) {
  const [tab, setTab] = useState<StudioTab>("light");
  if (!open) return null;
  const hours = telemetry?.hours ?? 18.33;
  const section = telemetry?.section ?? 0;
  const axis = telemetry?.sectionAxis ?? "x";
  const explode = telemetry?.explosion ?? 0;
  const weather = telemetry?.weather ?? { cloud: 0.33, fog: 0.22, wind: 0.42 };
  const manualSection = telemetry?.sectionManual ?? false;
  return (
    <aside
      className="pointer-events-auto absolute inset-x-3 bottom-[128px] top-[84px] z-50 flex flex-col overflow-hidden border border-white/17 bg-[#081311]/94 backdrop-blur-2xl md:left-auto md:right-5 md:top-[96px] md:bottom-[126px] md:w-[356px] xl:right-7"
      aria-label="Realtime ArchViz Studio"
    >
      <div className="flex items-start justify-between border-b border-white/12 px-4 pb-3 pt-4">
        <div>
          <div className="flex items-center gap-2">
            <SlidersIcon className="h-3 w-3 text-[var(--brass)]" />
            <span className="text-[9px] tracking-[.18em] text-white/78">ARCHVIZ STUDIO</span>
          </div>
          <div className="mt-1.5 text-[6px] uppercase tracking-[.18em] text-white/27">REAL-TIME PARAMETRIC CONTROL / 汐岸艺术中心</div>
        </div>
        <button type="button" onClick={onClose} className="icon-button !h-7 !w-7" aria-label="Close studio">
          <CloseIcon className="h-3.5 w-3.5" />
        </button>
      </div>

      <div className="flex border-b border-white/12">
        {TABS.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id)}
            className={cn(
              "relative flex-1 border-r border-white/8 py-2.5 text-center transition-colors last:border-r-0",
              tab === item.id ? "bg-white/[0.045] text-[var(--paper)]" : "text-white/34 hover:text-white/68",
            )}
            aria-pressed={tab === item.id}
          >
            <span className="block text-[8px] tracking-[.1em]">{item.label}</span>
            <span className="mt-0.5 block text-[5.5px] tracking-[.17em] text-white/23">{item.en}</span>
            {tab === item.id && <span className="absolute inset-x-3 bottom-0 h-px bg-[var(--brass)]" />}
          </button>
        ))}
      </div>

      <div className="panel-scroll flex-1 overflow-y-auto px-4 py-4">
        {tab === "light" && (
          <div>
            <div className="flex items-baseline justify-between">
              <span className="ui-label">SOLAR TIME / 实际时刻</span>
              <span className="text-[7px] uppercase tracking-[.16em] text-[var(--brass)]/80">{solarPhase(hours)}</span>
            </div>
            <div className="mt-2 flex items-end justify-between">
              <span className="font-display text-[42px] font-light leading-none tracking-[.01em] text-[#f2eee3]">{timeOfDayLabel(hours)}</span>
              <div className="pb-1 text-right">
                <div className="text-[7px] uppercase tracking-[.15em] text-white/32">LOCAL / UTC+8</div>
                <div className="mt-1 text-[8px] tabular-nums tracking-[.12em] text-[var(--brass-bright)]">
                  {telemetry?.manualTime ? "MANUAL TIME" : "AUTO FROM STORY"}
                </div>
              </div>
            </div>
            <div className="mt-4">
              <input
                className="range"
                style={{ "--fill": `${(hours / 24) * 100}%` } as React.CSSProperties}
                type="range"
                min={0}
                max={24}
                step={0.02}
                value={hours}
                onChange={(event) => onTimeOfDay(Number(event.target.value))}
                aria-label="Time of day"
              />
              <div className="mt-1 flex justify-between text-[6px] tabular-nums tracking-[.12em] text-white/23">
                {["00", "04", "08", "12", "16", "20", "24"].map((item) => (
                  <span key={item}>{item}</span>
                ))}
              </div>
            </div>
            <div className="mt-3 grid grid-cols-5 gap-1">
              {TIME_PRESETS.map((preset) => {
                const active = Math.abs(hours - preset.value) < 0.35 && telemetry?.manualTime;
                return (
                  <button
                    key={preset.en}
                    type="button"
                    onClick={() => onTimeOfDay(preset.value)}
                    className={cn(
                      "flex flex-col items-center gap-1 border py-2 transition-colors",
                      active ? "border-[var(--brass)]/55 bg-[var(--brass)]/10" : "border-white/12 hover:border-white/28 hover:bg-white/4",
                    )}
                    title={`Set solar time to ${preset.en}`}
                  >
                    <SunIcon className={cn("h-3 w-3", active ? "text-[var(--brass-bright)]" : "text-white/42")} />
                    <span className={cn("text-[7px] tracking-[.08em]", active ? "text-[var(--brass-bright)]" : "text-white/56")}>{preset.label}</span>
                    <span className="text-[5.5px] tabular-nums text-white/24">{preset.en}</span>
                  </button>
                );
              })}
            </div>
            <button type="button" onClick={onReleaseTime} className="mt-3 flex w-full items-center justify-between border border-white/12 px-3 py-2 text-[7px] uppercase tracking-[.14em] text-white/38 transition-colors hover:border-white/24 hover:text-white/68">
              RE-SYNC TO FILM TIME <span>→</span>
            </button>
            <div className="mt-5">
              <div className="ui-label mb-2">PHYSICAL LIGHT READOUT</div>
              <ValueRow label="太阳高度 / Altitude" value={`${(telemetry?.sun.altitude ?? 12.4).toFixed(2)}`} unit="deg" />
              <ValueRow label="方位角 / Azimuth" value={`${(telemetry?.sun.azimuth ?? 264).toFixed(1)}`} unit="deg" />
              <ValueRow label="色温 / CCT" value={`${Math.round(telemetry?.sun.kelvin ?? 3200)}`} unit="K" />
              <ValueRow label="照度 / Illuminance" value={Math.round(telemetry?.sun.lux ?? 0).toLocaleString("en-US")} unit="lx" />
              <p className="mt-3 text-[7px] leading-[1.9] tracking-[.05em] text-white/28">
                太阳轨迹按北纬 18.25°、东经 109.51° 的夏末时段近似计算。拖动时间轴时，天空散射、室内暖光、泛光灯与水面倒影同步切换。
              </p>
            </div>
          </div>
        )}

        {tab === "section" && (
          <div>
            <div className="ui-label">CLIPPING PLANE / 三维剖切</div>
            <div className="mt-3 grid grid-cols-3 gap-1">
              {(["x", "y", "z"] as SectionAxis[]).map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => onSectionAxis(item)}
                  className={cn(
                    "border py-2.5 text-[9px] uppercase tracking-[.14em] transition-colors",
                    axis === item ? "border-[var(--brass)]/55 bg-[var(--brass)]/10 text-[var(--brass-bright)]" : "border-white/13 text-white/43 hover:border-white/30",
                  )}
                >
                  {item} <span className="text-[6px] text-white/26">AXIS</span>
                </button>
              ))}
            </div>
            <div className="mt-5">
              <SliderRow label="剖切深度" en="SECTION CUT" value={section} display={`${Math.round(section * 100)}%`} onChange={(v) => onSection(v)} />
            </div>
            <div className="relative mb-4 flex h-[82px] items-center justify-center border border-white/10 bg-[#0a1614]">
              <div className="map-grid absolute inset-0 opacity-60" />
              <div className="relative h-[46px] w-[124px] border border-[var(--brass)]/55">
                <div className="absolute inset-y-0 left-0 border-r border-dashed border-[var(--brass)]" style={{ width: `${Math.max(0, (1 - section) * 100)}%` }} />
                <div className="absolute left-1/2 top-1/2 h-px w-[150%] -translate-x-1/2 bg-white/10" />
                <div className="absolute left-1/2 top-1/2 h-[130%] w-px -translate-y-1/2 bg-white/10" />
                <span className="absolute -bottom-4 left-0 text-[5.5px] uppercase tracking-[.14em] text-white/30">SECTION {axis.toUpperCase()} / CAPPED</span>
              </div>
              <span className="absolute right-2 top-2 text-[6px] uppercase tracking-[.14em] text-[var(--brass)]/60">LIVE CUT</span>
            </div>
            <button
              type="button"
              onClick={onReleaseSection}
              className={cn(
                "flex w-full items-center justify-between border px-3 py-2 text-[7px] uppercase tracking-[.14em]",
                manualSection ? "border-[var(--brass)]/30 text-[var(--brass-bright)] hover:bg-white/4" : "border-white/12 text-white/32",
              )}
            >
              RESTORE AUTO SECTION <span>{manualSection ? "MANUAL" : "AUTO"}</span>
            </button>
            <div className="my-5 h-px bg-white/10" />
            <div className="ui-label">EXPLODED ASSEMBLY / 分层构造</div>
            <div className="mt-3">
              <SliderRow label="分解距离" en="EXPLODE" value={explode} display={`${Math.round(explode * 100)}%`} onChange={(value) => onExplosion(value)} />
            </div>
            <div className="relative flex h-[104px] flex-col justify-end gap-1 overflow-hidden border-b border-white/10 px-4 pb-3">
              {[0.2, 0.7, 1, 0.75, 0.48, 0.9].map((scale, index) => (
                <div
                  key={index}
                  className="mx-auto h-[3px] bg-[var(--brass)]/47"
                  style={{ width: `${scale * 80}%`, transform: `translateY(${-explode * (5 - index) * 4}px)`, opacity: 1 - index * 0.1 }}
                />
              ))}
              <div className="pointer-events-none absolute inset-x-3 top-2 flex justify-between text-[5.5px] uppercase tracking-[.13em] text-white/25">
                <span>ROOF / ENVELOPE</span>
                <span>STRUCTURE / FOUNDATION</span>
              </div>
            </div>
            <button type="button" onClick={onReleaseExplosion} className="mt-2 flex w-full items-center justify-between border border-white/12 px-3 py-2 text-[7px] uppercase tracking-[.14em] text-white/32 hover:text-white/62">
              RESTORE AUTO SEPARATION <span>AUTO</span>
            </button>
          </div>
        )}

        {tab === "weather" && (
          <div>
            <div className="ui-label">MICROCLIMATE / 环境气象</div>
            <div className="mb-5 mt-3 grid grid-cols-2 gap-1.5">
              {WEATHER_PRESETS.map((preset) => {
                const active =
                  Math.abs(weather.cloud - preset.state.cloud) < 0.04 && Math.abs(weather.fog - preset.state.fog) < 0.04 && Math.abs(weather.wind - preset.state.wind) < 0.04;
                return (
                  <button
                    key={preset.en}
                    type="button"
                    onClick={() => onWeatherPreset(preset.state)}
                    className={cn(
                      "flex items-center justify-between border px-2.5 py-2 text-left transition-colors",
                      active ? "border-[var(--brass)]/50 bg-[var(--brass)]/8" : "border-white/12 hover:border-white/28 hover:bg-white/4",
                    )}
                  >
                    <span>
                      <span className="block text-[8px] tracking-[.08em] text-white/68">{preset.label}</span>
                      <span className="mt-0.5 block text-[5.5px] tracking-[.14em] text-white/24">{preset.en}</span>
                    </span>
                    <span className={cn("weather-swatch", active && "is-active")} />
                  </button>
                );
              })}
            </div>
            <SliderRow label="云量" en="CLOUD COVER" value={weather.cloud} display={`${Math.round(weather.cloud * 100)}%`} onChange={(value) => onWeather({ cloud: value })} />
            <SliderRow label="雾气" en="VOLUMETRIC FOG" value={weather.fog} display={`${Math.round(weather.fog * 100)}%`} onChange={(value) => onWeather({ fog: value })} />
            <SliderRow label="风速" en="WIND VELOCITY" value={weather.wind} display={`${(1.4 + weather.wind * 7).toFixed(1)} m/s`} onChange={(value) => onWeather({ wind: value })} />
            <div className="mt-1 border-t border-white/10 pt-4">
              <div className="ui-label mb-2">WATER / 水面物理</div>
              <ValueRow label="风速响应" value={(weather.wind * 1.35 + 0.25).toFixed(2)} unit="×" />
              <ValueRow label="波高 (H1/3)" value={(0.015 + weather.wind * 0.085).toFixed(3)} unit="m" />
              <ValueRow label="菲涅耳反射" value="SCHLICK" unit="IOR 1.333" />
              <ValueRow label="池底焦散" value={(0.35 + (telemetry?.sun.daylight ?? 0) * 0.38).toFixed(2)} unit="intensity" />
            </div>
            <p className="mt-4 text-[7px] leading-[1.9] tracking-[.05em] text-white/28">
              水面使用实时平面反射、多层波浪法线与菲涅耳混合；植被随风速产生主干、枝条与叶簇的三级摆动。
            </p>
          </div>
        )}

        {tab === "render" && (
          <div>
            <div className="ui-label">IMAGING / 电影级成像</div>
            <div className="mt-4">
              <SliderRow label="曝光补偿" en="EXPOSURE" value={exposure} min={0.55} max={1.7} step={0.01} display={`${exposure.toFixed(2)} EV`} onChange={onExposure} />
              <SliderRow label="实时质量" en="RENDER SCALE" value={quality} min={0.45} max={1} step={0.01} display={`${Math.round(quality * 100)}%`} onChange={onQuality} />
            </div>
            <div className="mb-4 border border-white/10 p-3">
              <div className="mb-2 flex items-center justify-between">
                <span className="text-[7px] uppercase tracking-[.15em] text-white/34">TONAL RESPONSE</span>
                <span className="text-[7px] uppercase tracking-[.12em] text-[var(--brass)]/74">ACES FILMIC</span>
              </div>
              <div className="h-7 bg-gradient-to-r from-[#0b1715] via-[#6f6351] to-[#f5eee0]" />
              <div className="mt-2 flex justify-between text-[5.5px] uppercase tracking-[.13em] text-white/24">
                <span>SHADOW</span>
                <span>18% GRAY</span>
                <span>HIGHLIGHT</span>
              </div>
            </div>
            <div className="ui-label mb-2">PIPELINE / 管线</div>
            <ValueRow label="色调映射" value="ACES Filmic" />
            <ValueRow label="实时帧率" value={`${telemetry?.fps ?? 60}`} unit="fps" />
            <ValueRow label="太阳阴影" value="PCF SOFT" unit="2048²" />
            <ValueRow label="反射探针" value="PLANAR" unit="1024²" />
            <ValueRow label="泛光 / 色差 / 胶片颗粒" value="ENABLED" />
            <button type="button" onClick={onResetView} className="mt-5 flex w-full items-center justify-center gap-2 border border-white/16 py-2.5 text-[7px] uppercase tracking-[.18em] text-white/48 hover:border-[var(--brass)]/40 hover:text-[var(--brass-bright)]">
              <ResetIcon className="h-3 w-3" /> RESET VIEW / RESTORE CAMERA
            </button>
            <p className="mt-4 text-[7px] leading-[1.9] tracking-[.05em] text-white/26">
              此页面完全离线渲染，所有材质、天空、植被与水面均由程序化着色器实时生成。无外部 HDRI、纹理或模型请求。
            </p>
          </div>
        )}
      </div>

      <div className="flex items-center justify-between border-t border-white/12 px-4 py-1.5">
        <span className="flex items-center gap-1.5 text-[5.5px] uppercase tracking-[.14em] text-white/24">
          <span className="live-dot !h-[3px] !w-[3px]" /> SYNCED
        </span>
        <span className="text-[5.5px] uppercase tracking-[.14em] text-white/24">WASD · ORBIT · ZOOM</span>
      </div>
    </aside>
  );
}
