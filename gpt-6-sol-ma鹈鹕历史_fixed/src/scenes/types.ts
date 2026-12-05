import type { Ctx } from '../kit/draw';

export interface Scene {
  renderAt: (ctx: Ctx, localTime: number, absoluteTime: number) => void;
}