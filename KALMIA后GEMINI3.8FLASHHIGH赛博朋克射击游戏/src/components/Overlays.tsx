/* ============================================================
   NEON REQUIEM // 霓虹安魂曲 — 全局界面覆盖层 (Overlays)
   赛博朋克 2077 风格视觉语言 · 完整中英文深度本地化
   维克多义体改装间 · 战术暂停 · 生物信号终止结算
   ============================================================ */

import {
  Flame, Zap, GitFork, MoveRight, Shield, Footprints, Wind, Droplets, Magnet, Crosshair,
  Play, RotateCcw, Volume2, VolumeX, Heart, Skull, Trophy, Timer, Target, Coins,
  MousePointer2, Keyboard, ChevronRight, Home, Cpu, Swords, Pause, Languages,
  Activity, type LucideIcon,
} from "lucide-react";
import type { UISnapshot } from "../game/engine";
import { UPGRADES, HEAL_COST, HEAL_AMOUNT } from "../game/upgrades";
import { I18N, Lang } from "../game/i18n";
import { cn } from "../utils/cn";

const ICONS: Record<string, LucideIcon> = {
  flame: Flame, zap: Zap, gitFork: GitFork, moveRight: MoveRight, shield: Shield,
  footprints: Footprints, wind: Wind, droplets: Droplets, magnet: Magnet, crosshair: Crosshair,
  activity: Activity, cpu: Cpu,
};

const RARITY: Record<string, { labelZh: string; labelEn: string; color: string; border: string; glow: string }> = {
  street: {
    labelZh: "街头流浪者", labelEn: "STREET",
    color: "text-cyan-300", border: "border-cyan-400/50",
    glow: "shadow-[0_0_24px_rgba(0,240,255,0.15)]",
  },
  militech: {
    labelZh: "军用科技", labelEn: "MILITECH",
    color: "text-fuchsia-400", border: "border-fuchsia-500/50",
    glow: "shadow-[0_0_24px_rgba(255,45,120,0.18)]",
  },
  legendary: {
    labelZh: "荒坂机密 // 传奇", labelEn: "ARASAKA // LEGENDARY",
    color: "text-[#fcee0a]", border: "border-[#fcee0a]/60",
    glow: "shadow-[0_0_28px_rgba(252,238,10,0.24)]",
  },
};

const clip = { clipPath: "polygon(0 0, calc(100% - 18px) 0, 100% 18px, 100% 100%, 18px 100%, 0 calc(100% - 18px))" };
const clipSm = { clipPath: "polygon(0 0, calc(100% - 12px) 0, 100% 12px, 100% 100%, 12px 100%, 0 calc(100% - 12px))" };

function CyberButton({
  children, onClick, variant = "primary", className, disabled,
}: {
  children: React.ReactNode; onClick: () => void;
  variant?: "primary" | "ghost" | "danger" | "yellow"; className?: string; disabled?: boolean;
}) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      style={clipSm}
      className={cn(
        "group relative inline-flex items-center justify-center gap-2.5 px-7 py-3.5 font-orbitron text-sm font-bold tracking-[0.16em] uppercase transition-all duration-150",
        "active:translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer",
        variant === "primary" &&
          "bg-[#fcee0a] text-black hover:bg-[#fff45e] hover:shadow-[0_0_36px_rgba(252,238,10,0.55)]",
        variant === "ghost" &&
          "border border-cyan-400/60 bg-cyan-400/5 text-cyan-300 hover:bg-cyan-400/15 hover:shadow-[0_0_24px_rgba(0,240,255,0.3)]",
        variant === "danger" &&
          "border border-red-500/60 bg-red-500/5 text-red-400 hover:bg-red-500/15 hover:shadow-[0_0_24px_rgba(255,46,63,0.35)]",
        variant === "yellow" &&
          "border border-[#fcee0a]/60 bg-[#fcee0a]/10 text-[#fcee0a] hover:bg-[#fcee0a]/20 hover:shadow-[0_0_24px_rgba(252,238,10,0.35)]",
        className,
      )}
    >
      {children}
    </button>
  );
}

function KeyCap({ k }: { k: string }) {
  return (
    <span className="inline-flex min-w-[26px] items-center justify-center border border-cyan-400/40 bg-cyan-950/60 px-1.5 py-0.5 font-orbitron text-[10px] font-bold text-cyan-200 shadow-[0_0_8px_rgba(0,240,255,0.2)]">
      {k}
    </span>
  );
}

function Controls({ lang }: { lang: Lang }) {
  const t = I18N[lang];
  return (
    <div className="grid grid-cols-1 gap-x-8 gap-y-3 text-left font-rajdhani text-sm text-cyan-100/85 sm:grid-cols-2">
      <div className="flex items-center gap-3">
        <span className="flex gap-1"><KeyCap k="W" /><KeyCap k="A" /><KeyCap k="S" /><KeyCap k="D" /></span>
        <span>{t.move}</span>
      </div>
      <div className="flex items-center gap-3">
        <MousePointer2 className="h-4 w-4 shrink-0 text-[#fcee0a]" />
        <span>{t.aimShoot}</span>
      </div>
      <div className="flex items-center gap-3">
        <span className="flex gap-1"><KeyCap k="SPACE" /><KeyCap k="SHIFT" /></span>
        <span>{t.dash}</span>
      </div>
      <div className="flex items-center gap-3">
        <span className="flex gap-1"><KeyCap k="E" /></span>
        <span className="text-[#fcee0a] font-semibold">{t.sande}</span>
      </div>
      <div className="flex items-center gap-3">
        <span className="flex gap-1"><KeyCap k="Q" /></span>
        <span className="text-[#70d6ff] font-semibold">{t.hack}</span>
      </div>
      <div className="flex items-center gap-3">
        <span className="flex gap-1"><KeyCap k="1" /><KeyCap k="2" /><KeyCap k="3" /></span>
        <span>{t.switchWep} (SMG / 霰弹 / 电磁狙)</span>
      </div>
    </div>
  );
}

function Backdrop({ children }: { children: React.ReactNode }) {
  return (
    <div className="absolute inset-0 z-20 flex items-center justify-center overflow-y-auto bg-[#04030a]/84 p-4 backdrop-blur-[4px]">
      <div className="scanlines pointer-events-none absolute inset-0" />
      {children}
    </div>
  );
}

/* ================= MENU ================= */

export function MenuScreen({
  snap, onStart, onMute, onToggleLang,
}: {
  snap: UISnapshot; onStart: () => void; onMute: () => void; onToggleLang: () => void;
}) {
  const t = I18N[snap.lang];
  return (
    <Backdrop>
      <div className="relative flex w-full max-w-3xl flex-col items-center py-6 text-center">
        {/* Language switch button top right */}
        <div className="mb-3 flex items-center gap-3">
          <button
            onClick={onToggleLang}
            className="inline-flex items-center gap-1.5 border border-cyan-400/50 bg-cyan-950/40 px-3 py-1 font-orbitron text-xs font-bold text-cyan-200 transition-colors hover:bg-cyan-400/20 cursor-pointer"
          >
            <Languages className="h-3.5 w-3.5 text-[#fcee0a]" />
            {snap.lang === "zh" ? "ENGLISH MODE" : "中文模式 (ZH)"}
          </button>
        </div>

        <div className="mb-2 flex items-center gap-3 font-rajdhani text-xs font-semibold tracking-[0.45em] text-[#ff2d78]">
          <span className="h-px w-12 bg-[#ff2d78]/60" />
          {t.subtitle}
          <span className="h-px w-12 bg-[#ff2d78]/60" />
        </div>

        <h1
          className="glitch font-orbitron text-5xl font-black tracking-tight text-white sm:text-7xl"
          data-text={t.title}
        >
          {t.title}
        </h1>
        <div className="mt-1 font-orbitron text-xs tracking-[0.3em] text-[#00f0ff]/80">
          NEON REQUIEM // 2077
        </div>

        <p className="mt-3 max-w-xl font-rajdhani text-base font-medium text-cyan-100/75 sm:text-lg">
          {t.lore}
        </p>

        <div style={clip} className="mt-6 w-full max-w-xl border border-cyan-400/35 bg-[#070d18]/92 p-6 shadow-[0_0_40px_rgba(0,240,255,0.08)]">
          <div className="mb-3 flex items-center gap-2 font-orbitron text-[11px] font-bold tracking-[0.3em] text-cyan-300">
            <Keyboard className="h-4 w-4 text-[#fcee0a]" /> {t.combatProtocol}
          </div>
          <Controls lang={snap.lang} />
          <p className="mt-4 border-t border-cyan-400/20 pt-3 text-left font-rajdhani text-xs text-cyan-100/55">
            {t.touchTip}
          </p>
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-center gap-4">
          <CyberButton onClick={onStart} className="px-10 py-4 text-base">
            <Play className="h-5 w-5" /> {t.jackIn}
          </CyberButton>
          <CyberButton onClick={onMute} variant="ghost">
            {snap.muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
            {snap.muted ? t.soundOff : t.soundOn}
          </CyberButton>
        </div>

        {snap.best > 0 && (
          <div className="mt-5 flex items-center gap-2 font-rajdhani text-sm font-semibold text-[#fcee0a]">
            <Trophy className="h-4 w-4" /> {t.legendScore} — {snap.best.toLocaleString()}
          </div>
        )}
        <div className="mt-2 font-rajdhani text-[11px] tracking-[0.25em] text-cyan-100/30">
          {t.enterTip}
        </div>
      </div>
    </Backdrop>
  );
}

/* ================= SHOP ================= */

export function ShopScreen({
  snap, onBuy, onHeal, onDeploy, onToggleLang,
}: {
  snap: UISnapshot; onBuy: (id: string) => void; onHeal: () => void; onDeploy: () => void; onToggleLang: () => void;
}) {
  const t = I18N[snap.lang];
  const hpFrac = snap.maxHp ? snap.hp / snap.maxHp : 0;

  return (
    <Backdrop>
      <div className="relative w-full max-w-5xl py-6">
        <div className="mb-1 flex items-center justify-between">
          <div className="flex items-center gap-3 font-rajdhani text-xs font-semibold tracking-[0.45em] text-[#3dff8e]">
            <Cpu className="h-4 w-4" /> {t.ripperTitle} // {t.ripperSub}
          </div>
          <button
            onClick={onToggleLang}
            className="inline-flex items-center gap-1 border border-cyan-400/40 bg-black/40 px-2 py-0.5 font-orbitron text-[10px] text-cyan-200 hover:bg-cyan-400/20 cursor-pointer"
          >
            <Languages className="h-3 w-3 text-[#fcee0a]" /> {snap.lang === "zh" ? "EN" : "中"}
          </button>
        </div>

        <div className="flex flex-wrap items-end justify-between gap-4">
          <h2 className="font-orbitron text-3xl font-black text-white sm:text-4xl">
            {t.chromeUp} <span className="text-[#fcee0a]">{t.chromeUpAccent}</span>
          </h2>
          <div className="flex items-center gap-6 font-rajdhani">
            <div className="text-right">
              <div className="text-[10px] font-bold tracking-[0.3em] text-cyan-300/70">{t.integrity}</div>
              <div className="mt-1 h-2.5 w-40 border border-cyan-400/40 bg-black/60">
                <div
                  className={cn("h-full transition-all", hpFrac > 0.55 ? "bg-cyan-400" : hpFrac > 0.3 ? "bg-[#fcee0a]" : "bg-red-500")}
                  style={{ width: `${hpFrac * 100}%` }}
                />
              </div>
              <div className="mt-0.5 text-xs font-semibold text-cyan-100/80">{snap.hp} / {snap.maxHp}</div>
            </div>
            <div className="text-right">
              <div className="text-[10px] font-bold tracking-[0.3em] text-[#fcee0a]/70">{t.eddies}</div>
              <div className="font-orbitron text-2xl font-black text-[#fcee0a]">€$ {snap.eddies.toLocaleString()}</div>
            </div>
          </div>
        </div>
        <p className="mt-1 font-rajdhani text-sm text-cyan-100/65">
          {t.spendTip}
        </p>

        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
          {snap.shopChoices.map((c) => {
            const u = UPGRADES.find((x) => x.id === c.id)!;
            const Icon = ICONS[u.icon] ?? Zap;
            const r = RARITY[u.rarity];
            const afford = snap.eddies >= c.cost && !c.maxed;
            const name = (I18N[snap.lang] as Record<string, string>)[u.nameKey] || u.nameKey;
            const desc = (I18N[snap.lang] as Record<string, string>)[u.descKey] || u.descKey;
            const slot = snap.lang === "zh" ? u.slotZh : u.slotEn;

            return (
              <button
                key={c.id}
                onClick={() => onBuy(c.id)}
                disabled={!afford}
                style={clip}
                className={cn(
                  "group relative border bg-[#070d18]/95 p-5 text-left transition-all duration-150",
                  r.border, r.glow,
                  afford ? "hover:-translate-y-1 hover:bg-[#0b1526] cursor-pointer" : "cursor-not-allowed opacity-55",
                )}
              >
                <div className="flex items-center justify-between">
                  <span className={cn("font-orbitron text-[9px] font-bold tracking-[0.25em]", r.color)}>
                    {snap.lang === "zh" ? r.labelZh : r.labelEn}
                  </span>
                  {u.max > 0 && (
                    <span className="font-rajdhani text-[11px] font-semibold text-white/40">
                      {c.owned}/{u.max} {t.installed}
                    </span>
                  )}
                  {u.max === 0 && c.owned > 0 && (
                    <span className="font-rajdhani text-[11px] font-semibold text-white/40">×{c.owned} {t.installed}</span>
                  )}
                </div>
                <div className={cn("mt-4 inline-flex border p-2.5", r.border)}>
                  <Icon className={cn("h-6 w-6", r.color)} />
                </div>
                <div className="mt-3 font-orbitron text-sm font-bold leading-snug text-white">{name}</div>
                <div className="mt-0.5 font-rajdhani text-[11px] font-semibold tracking-[0.2em] text-white/40">{slot}</div>
                <p className="mt-2 min-h-[44px] font-rajdhani text-sm leading-snug text-cyan-100/75">{desc}</p>
                <div className={cn(
                  "mt-3 flex items-center justify-between border-t pt-3 font-orbitron text-sm font-black",
                  r.border,
                  c.maxed ? "text-white/40" : afford ? "text-[#fcee0a]" : "text-red-400",
                )}>
                  {c.maxed ? t.maxInstalled : <>
                    <span>€$ {c.cost.toLocaleString()}</span>
                    <span className="flex items-center gap-1 text-[10px] tracking-[0.2em] opacity-0 transition-opacity group-hover:opacity-100">
                      {t.installBtn} <ChevronRight className="h-3 w-3" />
                    </span>
                  </>}
                </div>
              </button>
            );
          })}
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
          <CyberButton
            onClick={onHeal}
            variant="ghost"
            disabled={snap.eddies < HEAL_COST || snap.hp >= snap.maxHp}
            className="border-[#3dff8e]/60 text-[#3dff8e] hover:bg-[#3dff8e]/10"
          >
            <Heart className="h-4 w-4" /> {t.nanoRepair} +{HEAL_AMOUNT} HP — €$ {HEAL_COST}
          </CyberButton>
          <CyberButton onClick={onDeploy} className="px-10">
            <Swords className="h-5 w-5" /> {t.deployNext} {snap.wave + 1}
          </CyberButton>
        </div>
      </div>
    </Backdrop>
  );
}

/* ================= PAUSE ================= */

export function PauseScreen({
  snap, onResume, onMute, onQuit, onToggleLang,
}: {
  snap: UISnapshot; onResume: () => void; onMute: () => void; onQuit: () => void; onToggleLang: () => void;
}) {
  const t = I18N[snap.lang];
  return (
    <Backdrop>
      <div style={clip} className="relative w-full max-w-lg border border-cyan-400/30 bg-[#070d18]/95 p-8 text-center">
        <div className="flex items-center justify-center gap-2 font-rajdhani text-xs font-semibold tracking-[0.4em] text-cyan-300/70">
          <Pause className="h-4 w-4" /> {t.systemStandby}
        </div>
        <h2 className="mt-2 font-orbitron text-4xl font-black text-white">{t.paused}</h2>
        <div className="mt-3 flex items-center justify-center gap-6 font-rajdhani text-sm text-cyan-100/75">
          <span>{t.wave} {snap.wave}</span>
          <span className="text-[#fcee0a]">€$ {snap.eddies.toLocaleString()}</span>
          <span>{t.score} {snap.score.toLocaleString()}</span>
        </div>
        <div className="mt-5 border-t border-cyan-400/15 pt-5">
          <Controls lang={snap.lang} />
        </div>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <CyberButton onClick={onResume}><Play className="h-4 w-4" /> {t.resume}</CyberButton>
          <CyberButton onClick={onToggleLang} variant="ghost">
            <Languages className="h-4 w-4" /> {snap.lang === "zh" ? "ENGLISH" : "中文"}
          </CyberButton>
          <CyberButton onClick={onMute} variant="ghost">
            {snap.muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
            {snap.muted ? t.soundOn : t.soundOff}
          </CyberButton>
          <CyberButton onClick={onQuit} variant="danger"><Home className="h-4 w-4" /> {t.abort}</CyberButton>
        </div>
      </div>
    </Backdrop>
  );
}

/* ================= GAME OVER ================= */

export function GameOverScreen({
  snap, onRetry, onMenu, onToggleLang,
}: {
  snap: UISnapshot; onRetry: () => void; onMenu: () => void; onToggleLang: () => void;
}) {
  const t = I18N[snap.lang];
  const mins = Math.floor(snap.timeSurvived / 60);
  const secs = Math.floor(snap.timeSurvived % 60);

  const stats = [
    { icon: Trophy, label: t.finalScore, value: snap.score.toLocaleString(), accent: true },
    { icon: Target, label: t.waveReached, value: String(snap.wave).padStart(2, "0") },
    { icon: Skull, label: t.kills, value: String(snap.kills) },
    { icon: Coins, label: t.bankedEddies, value: `€$ ${snap.eddies.toLocaleString()}` },
    { icon: Timer, label: t.timeSurvived, value: `${mins}:${String(secs).padStart(2, "0")}` },
    { icon: Trophy, label: t.streetLegend, value: snap.best.toLocaleString() },
  ];

  return (
    <Backdrop>
      <div className="relative w-full max-w-2xl py-8 text-center">
        <div className="mb-2">
          <button
            onClick={onToggleLang}
            className="inline-flex items-center gap-1 border border-cyan-400/40 bg-black/40 px-3 py-1 font-orbitron text-xs text-cyan-200 hover:bg-cyan-400/20 cursor-pointer"
          >
            <Languages className="h-3.5 w-3.5 text-[#fcee0a]" /> {snap.lang === "zh" ? "ENGLISH MODE" : "中文模式"}
          </button>
        </div>

        <div className="font-rajdhani text-xs font-semibold tracking-[0.45em] text-red-500/85">
          {t.flatlinedSub}
        </div>
        <h1 className="glitch-red mt-2 font-orbitron text-6xl font-black text-red-500 sm:text-7xl" data-text={t.flatlined}>
          {t.flatlined}
        </h1>
        {snap.isNewBest && (
          <div className="mx-auto mt-4 inline-flex items-center gap-2 border border-[#fcee0a]/60 bg-[#fcee0a]/10 px-4 py-1.5 font-orbitron text-xs font-bold tracking-[0.25em] text-[#fcee0a]">
            <Trophy className="h-4 w-4" /> {t.newLegend}
          </div>
        )}
        <div className="mt-7 grid grid-cols-2 gap-3 sm:grid-cols-3">
          {stats.map((s) => (
            <div key={s.label} style={clipSm} className="border border-cyan-400/25 bg-[#070d18]/90 p-4">
              <s.icon className={cn("mx-auto h-4 w-4", s.accent ? "text-[#fcee0a]" : "text-cyan-300/70")} />
              <div className={cn("mt-2 font-orbitron text-xl font-black", s.accent ? "text-[#fcee0a]" : "text-white")}>
                {s.value}
              </div>
              <div className="mt-1 font-rajdhani text-[10px] font-bold tracking-[0.25em] text-cyan-100/50">{s.label}</div>
            </div>
          ))}
        </div>
        <div className="mt-8 flex flex-wrap justify-center gap-4">
          <CyberButton onClick={onRetry} className="px-10">
            <RotateCcw className="h-5 w-5" /> {t.reboot}
          </CyberButton>
          <CyberButton onClick={onMenu} variant="ghost"><Home className="h-4 w-4" /> {t.mainMenu}</CyberButton>
        </div>
        <div className="mt-4 font-rajdhani text-[11px] tracking-[0.3em] text-cyan-100/30">
          {t.rebootTip}
        </div>
      </div>
    </Backdrop>
  );
}
