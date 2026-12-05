export type PowerLines = { A: boolean; B: boolean; C: boolean };

export type LightKind = "info" | "warn" | "bad" | "ok";

export type LightEvent = {
  id: number;
  time: string;
  label: string;
  detail: string;
  kind: LightKind;
};

export type LightReadout = {
  lux: number;
  status: string;
  statusEn: string;
  tone: "ok" | "warn" | "bad";
  radius: number;
  pct: number;
};

export function computeLux(base: number, lines: PowerLines, emergency: boolean): number {
  const online = Number(lines.A) + Number(lines.B) + Number(lines.C);
  if (online === 0) return emergency ? 4000 : 1.2;
  const factor = online === 1 ? 0.62 : 1;
  return Math.max(0, Math.round(base * factor));
}

export function readout(lux: number): LightReadout {
  let status = "静置";
  let statusEn = "INERT";
  let tone: "ok" | "warn" | "bad" = "ok";
  if (lux < 10) {
    status = "激活";
    statusEn = "ACTIVE";
    tone = "bad";
  } else if (lux < 1000) {
    status = "临界";
    statusEn = "THRESHOLD";
    tone = "bad";
  } else if (lux < 10000) {
    status = "警戒";
    statusEn = "CAUTION";
    tone = "warn";
  } else if (lux < 80000) {
    status = "观察";
    statusEn = "WATCH";
    tone = "warn";
  }
  return {
    lux,
    status,
    statusEn,
    tone,
    radius: lux < 10 ? Math.round(15 + 185 * (1 - Math.max(0, lux) / 10)) : 0,
    pct: luxToPct(lux),
  };
}

export function luxToPct(lux: number): number {
  if (lux <= 0) return 0;
  const p = (Math.log10(lux + 1) / Math.log10(120001)) * 100;
  return Math.max(0.6, Math.min(100, p));
}

export function formatLux(n: number): string {
  return new Intl.NumberFormat("en-US").format(Math.round(n));
}

export function siteTime(date = new Date()): string {
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: "America/Los_Angeles",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  }).format(date);
}

export function siteDate(date = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Los_Angeles",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);
}

export function logTime(date = new Date()): string {
  return new Intl.DateTimeFormat("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  }).format(date);
}
