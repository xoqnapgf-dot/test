// Deterministic easing, spring dynamics, and pseudo-random helpers
// All visuals are pure functions of time t so seeking & offline video export are 100% frame-exact.

export function clamp(v: number, min = 0, max = 1): number {
  return v < min ? min : v > max ? max : v;
}

export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

export function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

export function easeOutCubic(t: number): number {
  const u = 1 - clamp(t);
  return 1 - u * u * u;
}

export function easeInCubic(t: number): number {
  const u = clamp(t);
  return u * u * u;
}

export function easeOutQuart(t: number): number {
  const u = 1 - clamp(t);
  return 1 - u * u * u * u;
}

export function easeInOutQuart(t: number): number {
  const u = clamp(t);
  return u < 0.5 ? 8 * u * u * u * u : 1 - Math.pow(-2 * u + 2, 4) / 2;
}

export function easeOutExpo(t: number): number {
  const u = clamp(t);
  return u >= 1 ? 1 : 1 - Math.pow(2, -10 * u);
}

export function easeOutBack(t: number, s = 1.70158): number {
  const u = clamp(t) - 1;
  return 1 + (s + 1) * u * u * u + s * u * u;
}

// Crisp physical damped spring overshoot (t >= 0 in seconds)
export function springOut(dt: number, omega = 22, damping = 0.58): number {
  if (dt <= 0) return 0;
  if (dt > 1.2) return 1;
  const decay = Math.exp(-damping * omega * dt);
  const wd = omega * Math.sqrt(Math.max(0.01, 1 - damping * damping));
  return 1 - decay * (Math.cos(wd * dt) + (damping / Math.sqrt(1 - damping * damping)) * Math.sin(wd * dt));
}

// Deterministic fast hash in [0, 1)
export function hash11(n: number): number {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
  return x - Math.floor(x);
}

export function hash21(x: number, y: number): number {
  const h = Math.sin(x * 127.1 + y * 311.7) * 43758.5453123;
  return h - Math.floor(h);
}

export function formatTime(sec: number): string {
  const s = Math.max(0, sec);
  const m = Math.floor(s / 60);
  const rem = s - m * 60;
  const whole = Math.floor(rem);
  const cs = Math.floor((rem - whole) * 100);
  return `${String(m).padStart(2, '0')}:${String(whole).padStart(2, '0')}.${String(cs).padStart(2, '0')}`;
}

export function formatTimeShort(sec: number): string {
  const s = Math.max(0, sec);
  const m = Math.floor(s / 60);
  const whole = Math.floor(s - m * 60);
  return `${m}:${String(whole).padStart(2, '0')}`;
}
