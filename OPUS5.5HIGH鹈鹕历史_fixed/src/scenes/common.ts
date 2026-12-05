// 场景通用：接口、标准姿势、相机、地面
import type { Ctx } from '../kit/canvas';
import { P0, K0, W, H, sceneStart } from '../beat/timeline';
import { pose, type PoseOpts, type Pose } from '../rig/pelican';

export interface Scene {
  key: string;
  render(g: Ctx, u: number, t: number): void;
}

export { P0, K0, W, H, sceneStart };

// 标准姿势（全片曲柄角连续：一圈两拍）
export function stdPose(t: number, speed = 300, opts: PoseOpts = {}): Pose {
  return pose(t, { wheel: (speed * t) / (58 * K0), ...opts });
}

// 时间量化（皮影/8-bit/GIF 的复古顿挫感）
export const quant = (t: number, fps: number) => Math.floor(t * fps + 1e-6) / fps;

// 相机：世界坐标 → 屏幕。focus 世界点落在屏幕点 (sx,sy)，缩放 z
export interface Cam {
  fx: number;
  fy: number;
  sx: number;
  sy: number;
  z: number;
}
export function applyCam(g: Ctx, c: Cam) {
  g.translate(c.sx, c.sy);
  g.scale(c.z, c.z);
  g.translate(-c.fx, -c.fy);
}

export function sky(g: Ctx, stops: [number, string][], y0 = 0, y1 = H) {
  const gr = g.createLinearGradient(0, y0, 0, y1);
  for (const [o, c] of stops) gr.addColorStop(o, c);
  g.fillStyle = gr;
  g.fillRect(-20, -20, W + 40, H + 40);
}

export function vignette(g: Ctx, strength = 0.5, color = '0,0,0') {
  const gr = g.createRadialGradient(W / 2, H / 2, H * 0.35, W / 2, H / 2, H * 1.05);
  gr.addColorStop(0, `rgba(${color},0)`);
  gr.addColorStop(1, `rgba(${color},${strength})`);
  g.fillStyle = gr;
  g.fillRect(0, 0, W, H);
}
