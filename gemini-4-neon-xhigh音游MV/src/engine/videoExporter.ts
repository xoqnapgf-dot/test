import { SONG_META } from '../data/songData';
import { MVImageAssets } from './assets';
import { renderMVFrame } from './mvRenderer';
import { RenderOptions } from './stageRenderer';

export type ExportAspect = '16:9-1080' | '16:9-720' | '9:16-1080';

export interface ExportPreset {
  id: string;
  label: string;
  desc: string;
  startSec: number;
  endSec: number;
}

export const EXPORT_PRESETS: ExportPreset[] = [
  {
    id: 'chorus-highlight',
    label: '高燃副歌精华版',
    desc: '0:54 – 1:22（28秒 · 含军鼓蓄力、超新星爆发、完整副歌与电吉他切入）',
    startSec: 54.0,
    endSec: 82.0,
  },
  {
    id: 'finale-climax',
    label: '断电重燃至终极安可',
    desc: '2:16 – 3:08（52秒 · 含 Bridge 指尖余温、10秒充能与全彩升调大高潮）',
    startSec: 136.0,
    endSec: 188.0,
  },
  {
    id: 'full-mv',
    label: '完整全曲一镜到底',
    desc: '0:00 – 3:23（202.6秒 · 全 12 幕完整原声 MV 成片）',
    startSec: 0,
    endSec: SONG_META.duration,
  },
];

export interface ExportConfig {
  aspect: ExportAspect;
  fps: 30 | 60;
  startSec: number;
  endSec: number;
  renderOpts: RenderOptions;
  customAudioBuffer?: ArrayBuffer | null;
  monitorAudio: boolean;
}

export interface ExportProgress {
  phase: 'preparing' | 'recording' | 'finalizing' | 'done' | 'cancelled' | 'error';
  progress: number; // 0..1
  currentSec: number;
  totalSec: number;
  hasAudioTrack: boolean;
  audioModeLabel: string;
  mimeType: string;
  estimatedMB: number;
  message?: string;
}

export function getResolutionForAspect(aspect: ExportAspect): { width: number; height: number; bitrate: number } {
  switch (aspect) {
    case '16:9-1080':
      return { width: 1920, height: 1080, bitrate: 12_000_000 };
    case '16:9-720':
      return { width: 1280, height: 720, bitrate: 7_500_000 };
    case '9:16-1080':
      return { width: 1080, height: 1920, bitrate: 11_000_000 };
  }
}

export function pickSupportedMimeType(): { mime: string; ext: string } {
  if (typeof MediaRecorder === 'undefined') {
    return { mime: '', ext: 'webm' };
  }
  const candidates = [
    { mime: 'video/mp4;codecs=avc1.42E01E,mp4a.40.2', ext: 'mp4' },
    { mime: 'video/mp4;codecs=avc1,mp4a.40.2', ext: 'mp4' },
    { mime: 'video/webm;codecs=vp9,opus', ext: 'webm' },
    { mime: 'video/webm;codecs=vp8,opus', ext: 'webm' },
    { mime: 'video/webm;codecs=vp9', ext: 'webm' },
    { mime: 'video/webm', ext: 'webm' },
  ];
  for (const c of candidates) {
    try {
      if (MediaRecorder.isTypeSupported(c.mime)) return c;
    } catch {
      // ignore
    }
  }
  return { mime: '', ext: 'webm' };
}

export function exportStillFramePNG(
  timeSec: number,
  aspect: ExportAspect,
  assets: MVImageAssets,
  renderOpts: RenderOptions
): void {
  const { width, height } = getResolutionForAspect(aspect);
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  renderMVFrame(ctx, width, height, timeSec, assets, renderOpts);
  canvas.toBlob((blob) => {
    if (!blob) return;
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `kousoku-encore-frame-${timeSec.toFixed(2)}s-${width}x${height}.png`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 4000);
  }, 'image/png');
}

export interface ExportController {
  cancel: () => void;
}

export function startMVVideoExport(
  config: ExportConfig,
  assets: MVImageAssets,
  previewCanvas: HTMLCanvasElement | null,
  onProgress: (p: ExportProgress) => void
): ExportController {
  let cancelled = false;
  let rafId = 0;
  let recorder: MediaRecorder | null = null;
  let audioCtx: AudioContext | null = null;
  let bufferSource: AudioBufferSourceNode | null = null;
  let fallbackAudioEl: HTMLAudioElement | null = null;

  const { width, height, bitrate } = getResolutionForAspect(config.aspect);
  const { mime, ext } = pickSupportedMimeType();
  const totalSec = Math.max(1, config.endSec - config.startSec);

  const cleanup = () => {
    cancelAnimationFrame(rafId);
    try {
      bufferSource?.stop();
    } catch {
      // ignore
    }
    if (fallbackAudioEl) {
      fallbackAudioEl.pause();
      fallbackAudioEl.src = '';
    }
    if (audioCtx && audioCtx.state !== 'closed') {
      audioCtx.close().catch(() => {});
    }
  };

  const run = async () => {
    if (typeof MediaRecorder === 'undefined') {
      onProgress({
        phase: 'error',
        progress: 0,
        currentSec: 0,
        totalSec,
        hasAudioTrack: false,
        audioModeLabel: '浏览器不支持录制',
        mimeType: '',
        estimatedMB: 0,
        message: '当前浏览器不支持 MediaRecorder 视频编码导出，请使用新版 Chrome / Edge / Safari。',
      });
      return;
    }

    onProgress({
      phase: 'preparing',
      progress: 0,
      currentSec: 0,
      totalSec,
      hasAudioTrack: false,
      audioModeLabel: '正在装载音轨与高清画布...',
      mimeType: mime || 'video/webm',
      estimatedMB: 0,
    });

    const offCanvas = document.createElement('canvas');
    offCanvas.width = width;
    offCanvas.height = height;
    const offCtx = offCanvas.getContext('2d', { alpha: false });
    if (!offCtx) {
      onProgress({
        phase: 'error',
        progress: 0,
        currentSec: 0,
        totalSec,
        hasAudioTrack: false,
        audioModeLabel: '画布初始化失败',
        mimeType: mime,
        estimatedMB: 0,
        message: '无法创建离屏渲染画布。',
      });
      return;
    }

    // Attempt 1: Decode audio buffer (from user File OR fetch relative MP3) for sample-accurate muxing!
    let audioTracks: MediaStreamTrack[] = [];
    let audioModeLabel = '静音纯画面导出';
    let decodedAudioBuffer: AudioBuffer | null = null;

    try {
      const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      audioCtx = new AC();
      if (audioCtx.state === 'suspended') {
        await audioCtx.resume();
      }

      let rawBuf: ArrayBuffer | null = config.customAudioBuffer ?? null;
      if (!rawBuf) {
        try {
          const resp = await fetch(SONG_META.audioSrc);
          if (resp.ok) {
            rawBuf = await resp.arrayBuffer();
          }
        } catch {
          // Expected under strict file:// protocol; fall through to MediaElement fallback
        }
      }

      if (rawBuf) {
        // Clone buffer because decodeAudioData detaches it
        decodedAudioBuffer = await audioCtx.decodeAudioData(rawBuf.slice(0));
        const dest = audioCtx.createMediaStreamDestination();
        bufferSource = audioCtx.createBufferSource();
        bufferSource.buffer = decodedAudioBuffer;
        bufferSource.connect(dest);
        if (config.monitorAudio) {
          bufferSource.connect(audioCtx.destination);
        }
        audioTracks = dest.stream.getAudioTracks();
        audioModeLabel = config.customAudioBuffer ? '已混入本地原声音轨' : '原声立体声无损混流';
      } else {
        // Attempt 2: HTMLAudioElement captureStream / MediaElementSource fallback (works in many file:// setups)
        try {
          const el = new Audio(SONG_META.audioSrc);
          el.preload = 'auto';
          el.muted = !config.monitorAudio;
          await new Promise<void>((res, rej) => {
            el.oncanplay = () => res();
            el.onerror = () => rej(new Error('audio load failed'));
            setTimeout(() => rej(new Error('audio timeout')), 2500);
          });
          const captureFn = (el as HTMLAudioElement & { captureStream?: () => MediaStream; mozCaptureStream?: () => MediaStream }).captureStream
            || (el as HTMLAudioElement & { mozCaptureStream?: () => MediaStream }).mozCaptureStream;
          if (captureFn) {
            const capStream = captureFn.call(el);
            const tks = capStream.getAudioTracks();
            if (tks.length > 0) {
              fallbackAudioEl = el;
              audioTracks = tks;
              audioModeLabel = '已通过媒体元素直采原声';
            }
          }
        } catch {
          // Graceful silent export fallback
          audioModeLabel = '离线纯画面导出（可上方导入 MP3 混音）';
        }
      }
    } catch {
      audioModeLabel = '纯画面高清导出';
    }

    if (cancelled) {
      cleanup();
      return;
    }

    // Draw initial frame so captureStream has immediate pixels
    renderMVFrame(offCtx, width, height, config.startSec, assets, config.renderOpts);

    const videoStream = offCanvas.captureStream(config.fps);
    const combinedTracks = [...videoStream.getVideoTracks(), ...audioTracks];
    const combinedStream = new MediaStream(combinedTracks);

    const chunks: Blob[] = [];
    let totalBytes = 0;

    try {
      const recOpts: MediaRecorderOptions = { videoBitsPerSecond: bitrate };
      if (mime) recOpts.mimeType = mime;
      if (audioTracks.length > 0) recOpts.audioBitsPerSecond = 192_000;
      recorder = new MediaRecorder(combinedStream, recOpts);
    } catch {
      recorder = new MediaRecorder(combinedStream);
    }

    recorder.ondataavailable = (ev) => {
      if (ev.data && ev.data.size > 0) {
        chunks.push(ev.data);
        totalBytes += ev.data.size;
      }
    };

    const donePromise = new Promise<void>((resolve) => {
      if (!recorder) return resolve();
      recorder.onstop = () => {
        if (!cancelled && chunks.length > 0) {
          const blob = new Blob(chunks, { type: mime || 'video/webm' });
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = `光速アンコール-MV-${config.aspect}-${Math.round(config.startSec)}s-${Math.round(config.endSec)}s.${ext}`;
          document.body.appendChild(a);
          a.click();
          document.body.removeChild(a);
          setTimeout(() => URL.revokeObjectURL(url), 10000);

          onProgress({
            phase: 'done',
            progress: 1,
            currentSec: totalSec,
            totalSec,
            hasAudioTrack: audioTracks.length > 0,
            audioModeLabel,
            mimeType: mime || 'video/webm',
            estimatedMB: blob.size / (1024 * 1024),
            message: `成片导出完成（${(blob.size / (1024 * 1024)).toFixed(1)} MB · ${ext.toUpperCase()}）`,
          });
        }
        resolve();
      };
    });

    recorder.start(250);
    const startPerf = performance.now();
    const audioOrigin = audioCtx ? audioCtx.currentTime : 0;

    if (bufferSource && decodedAudioBuffer) {
      bufferSource.start(0, config.startSec, totalSec);
    } else if (fallbackAudioEl) {
      fallbackAudioEl.currentTime = config.startSec;
      fallbackAudioEl.play().catch(() => {});
    }

    const previewCtx = previewCanvas ? previewCanvas.getContext('2d') : null;
    let lastReport = 0;

    const tick = () => {
      if (cancelled) {
        if (recorder && recorder.state !== 'inactive') recorder.stop();
        cleanup();
        onProgress({
          phase: 'cancelled',
          progress: 0,
          currentSec: 0,
          totalSec,
          hasAudioTrack: audioTracks.length > 0,
          audioModeLabel,
          mimeType: mime || 'video/webm',
          estimatedMB: totalBytes / (1024 * 1024),
        });
        return;
      }

      const elapsed =
        bufferSource && audioCtx
          ? audioCtx.currentTime - audioOrigin
          : fallbackAudioEl
            ? Math.max(0, fallbackAudioEl.currentTime - config.startSec)
            : (performance.now() - startPerf) / 1000;

      const songT = Math.min(config.endSec, config.startSec + elapsed);
      renderMVFrame(offCtx, width, height, songT, assets, config.renderOpts);

      if (previewCtx && previewCanvas) {
        previewCtx.drawImage(offCanvas, 0, 0, previewCanvas.width, previewCanvas.height);
      }

      const now = performance.now();
      if (now - lastReport > 90) {
        lastReport = now;
        onProgress({
          phase: 'recording',
          progress: Math.min(1, elapsed / totalSec),
          currentSec: Math.min(totalSec, elapsed),
          totalSec,
          hasAudioTrack: audioTracks.length > 0,
          audioModeLabel,
          mimeType: mime || 'video/webm',
          estimatedMB: totalBytes / (1024 * 1024),
        });
      }

      if (elapsed >= totalSec) {
        onProgress({
          phase: 'finalizing',
          progress: 1,
          currentSec: totalSec,
          totalSec,
          hasAudioTrack: audioTracks.length > 0,
          audioModeLabel,
          mimeType: mime || 'video/webm',
          estimatedMB: totalBytes / (1024 * 1024),
          message: '正在封装高清视频文件...',
        });
        if (recorder && recorder.state !== 'inactive') {
          recorder.stop();
        }
        cleanup();
        return;
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    await donePromise;
  };

  run().catch((err) => {
    cleanup();
    onProgress({
      phase: 'error',
      progress: 0,
      currentSec: 0,
      totalSec,
      hasAudioTrack: false,
      audioModeLabel: '导出中断',
      mimeType: mime,
      estimatedMB: 0,
      message: err instanceof Error ? err.message : '导出视频时发生异常',
    });
  });

  return {
    cancel: () => {
      cancelled = true;
    },
  };
}
