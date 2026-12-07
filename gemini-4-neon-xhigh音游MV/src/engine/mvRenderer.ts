import { sampleSongState } from '../data/songData';
import { MVImageAssets } from './assets';
import { RenderOptions, renderStageWorld } from './stageRenderer';

export type { RenderOptions };

export interface LiveAudioBoost {
  bass: number;
  mid: number;
  high: number;
}

// Pure deterministic single-frame MV renderer used identically for:
// 1. 60fps Realtime Theater Preview Canvas
// 2. High-Bitrate 1080p / 720p / 9:16 Video Export Offscreen Canvas
// 3. Lossless 1080p Still Frame PNG Capture
export function renderMVFrame(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  timeSec: number,
  assets: MVImageAssets,
  opts: RenderOptions,
  liveBoost?: LiveAudioBoost
): void {
  const sample = sampleSongState(timeSec, liveBoost);
  ctx.save();
  ctx.clearRect(0, 0, width, height);
  renderStageWorld(ctx, width, height, timeSec, sample, assets, opts);
  ctx.restore();
}
