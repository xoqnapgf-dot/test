import type { LayerToggles } from "../scene/renderer";
import { cn } from "../utils/cn";

interface LayerPanelProps {
  toggles: LayerToggles;
  setToggle: (key: keyof LayerToggles, value: boolean) => void;
  volume: number;
  setVolume: (v: number) => void;
}

const LAYERS: { key: keyof LayerToggles; label: string; hint: string }[] = [
  { key: "background", label: "Background Landscape", hint: "collage photo, cover-fit" },
  { key: "parallax", label: "3-Band Depth Parallax", hint: "far / mid / near split" },
  { key: "portal", label: "Object + Portal Reveal", hint: "fixed-point exponential zoom" },
  { key: "characters", label: "Man & Whale", hint: "15fps stepped cutouts" },
  { key: "extras", label: "Floating Extras", hint: "hat · phone · umbrella · gramophone · key" },
  { key: "grain", label: "Film Grain", hint: "animated halftone noise" },
  { key: "vignette", label: "Vignette", hint: "radial darken" },
  { key: "flicker", label: "Light Flicker + Grade", hint: "periodic, loop-safe" },
];

export default function LayerPanel({ toggles, setToggle, volume, setVolume }: LayerPanelProps) {
  return (
    <div className="flex h-full flex-col rounded-md border border-amber-900/50 bg-[#1a1410] shadow-inner">
      <div className="border-b border-amber-900/50 px-3 py-2">
        <h3 className="font-mono text-[11px] uppercase tracking-widest text-amber-200/70">AE-Style Layers</h3>
      </div>
      <div className="flex-1 divide-y divide-amber-950/60 overflow-y-auto">
        {LAYERS.map((l) => (
          <label
            key={l.key}
            className="flex cursor-pointer items-center gap-2.5 px-3 py-2 hover:bg-amber-950/30"
          >
            <input
              type="checkbox"
              checked={toggles[l.key]}
              onChange={(e) => setToggle(l.key, e.target.checked)}
              className="h-3.5 w-3.5 accent-amber-400"
            />
            <span
              className={cn(
                "h-2 w-2 flex-shrink-0 rounded-full",
                toggles[l.key] ? "bg-amber-400" : "bg-stone-600"
              )}
            />
            <span className="flex-1 overflow-hidden">
              <span className={cn("block truncate text-[12px]", toggles[l.key] ? "text-amber-50" : "text-stone-500")}>
                {l.label}
              </span>
              <span className="block truncate text-[10px] text-amber-200/35">{l.hint}</span>
            </span>
          </label>
        ))}
      </div>
      <div className="border-t border-amber-900/50 px-3 py-3">
        <label className="mb-1 flex items-center justify-between font-mono text-[10px] uppercase tracking-widest text-amber-200/60">
          <span>Score Volume</span>
          <span>{Math.round(volume * 100)}%</span>
        </label>
        <input
          type="range"
          min={0}
          max={1}
          step={0.01}
          value={volume}
          onChange={(e) => setVolume(parseFloat(e.target.value))}
          className="w-full accent-amber-400"
        />
      </div>
    </div>
  );
}
