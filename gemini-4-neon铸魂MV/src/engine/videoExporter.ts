import {
  ArrayBufferTarget as Mp4Target,
  Muxer as Mp4Muxer,
} from 'mp4-muxer';
import {
  ArrayBufferTarget as WebmTarget,
  Muxer as WebmMuxer,
} from 'webm-muxer';
import { decodeSongAudioBuffer } from '../data/audioData';
import { LYRIC_LINES, SONG_DURATION } from '../data/songData';
import {
  renderMVFrame,
  type RenderOptions,
  type SceneImageMap,
  type SubtitleMode,
} from './mvRenderer';

export type ExportEngine = 'offline-mp4' | 'offline-webm' | 'realtime-webm';
export type ExportResolution = '1080p' | '720p' | '480p';
export type ExportFps = 24 | 30 | 60;

export interface ExportConfig {
  engine: ExportEngine;
  resolution: ExportResolution;
  fps: ExportFps;
  startSec: number;
  endSec: number;
  renderOptions: RenderOptions;
  includeAudio: boolean;
}

export interface ExportProgress {
  stage: 'preparing' | 'audio' | 'video' | 'finalizing' | 'recording' | 'done' | 'cancelled' | 'error';
  percent: number; // 0..100
  currentFrame: number;
  totalFrames: number;
  elapsedSec: number;
  etaSec: number | null;
  speedRatio: number | null;
  message: string;
  previewDataUrl?: string;
  warning?: string;
}

export interface ExportResult {
  blob: Blob;
  url: string;
  filename: string;
  mime: string;
  sizeBytes: number;
  durationSec: number;
  width: number;
  height: number;
  fps: number;
  hasAudio: boolean;
  codecLabel: string;
}

export interface ExportCapabilities {
  hasWebCodecsVideo: boolean;
  hasWebCodecsAudio: boolean;
  hasMediaRecorder: boolean;
  supportsMp4Avc: boolean;
  supportsMp4Aac: boolean;
  supportsWebmVp9: boolean;
  supportsOpus: boolean;
  recommendedEngine: ExportEngine;
}

const RES_MAP: Record<ExportResolution, { w: number; h: number; bitrateMbps: number }> = {
  '1080p': { w: 1920, h: 1080, bitrateMbps: 10 },
  '720p': { w: 1280, h: 720, bitrateMbps: 5.5 },
  '480p': { w: 854, h: 480, bitrateMbps: 2.8 },
};

const yieldToMain = () => new Promise<void>((resolve) => setTimeout(resolve, 0));

export function getResolutionDims(res: ExportResolution): { w: number; h: number; bitrate: number } {
  const r = RES_MAP[res];
  return { w: r.w, h: r.h, bitrate: Math.round(r.bitrateMbps * 1_000_000) };
}

export async function detectExportCapabilities(): Promise<ExportCapabilities> {
  const hasWebCodecsVideo =
    typeof window !== 'undefined' &&
    typeof VideoEncoder !== 'undefined' &&
    typeof VideoFrame !== 'undefined';
  const hasWebCodecsAudio =
    typeof window !== 'undefined' &&
    typeof AudioEncoder !== 'undefined' &&
    typeof AudioData !== 'undefined';
  const hasMediaRecorder =
    typeof window !== 'undefined' && typeof MediaRecorder !== 'undefined';

  let supportsMp4Avc = false;
  let supportsMp4Aac = false;
  let supportsWebmVp9 = false;
  let supportsOpus = false;

  if (hasWebCodecsVideo) {
    for (const codec of ['avc1.64002a', 'avc1.640028', 'avc1.4d002a', 'avc1.42001f']) {
      try {
        const res = await VideoEncoder.isConfigSupported({
          codec,
          width: 1280,
          height: 720,
          bitrate: 4_000_000,
          framerate: 30,
        });
        if (res.supported) {
          supportsMp4Avc = true;
          break;
        }
      } catch {
        // try next
      }
    }
    for (const codec of ['vp09.00.41.08', 'vp8']) {
      try {
        const res = await VideoEncoder.isConfigSupported({
          codec,
          width: 1280,
          height: 720,
          bitrate: 4_000_000,
          framerate: 30,
        });
        if (res.supported) {
          supportsWebmVp9 = true;
          break;
        }
      } catch {
        // try next
      }
    }
  }

  if (hasWebCodecsAudio) {
    try {
      const aac = await AudioEncoder.isConfigSupported({
        codec: 'mp4a.40.2',
        numberOfChannels: 2,
        sampleRate: 48000,
        bitrate: 192_000,
      });
      supportsMp4Aac = !!aac.supported;
    } catch {
      supportsMp4Aac = false;
    }
    try {
      const op = await AudioEncoder.isConfigSupported({
        codec: 'opus',
        numberOfChannels: 2,
        sampleRate: 48000,
        bitrate: 192_000,
      });
      supportsOpus = !!op.supported;
    } catch {
      supportsOpus = false;
    }
  }

  let recommendedEngine: ExportEngine = 'realtime-webm';
  if (supportsMp4Avc && (supportsMp4Aac || supportsOpus)) {
    recommendedEngine = 'offline-mp4';
  } else if (supportsWebmVp9 && supportsOpus) {
    recommendedEngine = 'offline-webm';
  } else if (supportsMp4Avc) {
    recommendedEngine = 'offline-mp4';
  }

  return {
    hasWebCodecsVideo,
    hasWebCodecsAudio,
    hasMediaRecorder,
    supportsMp4Avc,
    supportsMp4Aac,
    supportsWebmVp9,
    supportsOpus,
    recommendedEngine,
  };
}

function buildFilename(ext: string, res: ExportResolution, fps: number, startSec: number, endSec: number): string {
  const isFull = startSec <= 0.1 && endSec >= SONG_DURATION - 0.5;
  const tag = isFull
    ? 'full'
    : `${Math.floor(startSec)}s-${Math.ceil(endSec)}s`;
  return `铸魂者_TheSoulforger_${res}_${fps}fps_${tag}.${ext}`;
}

async function encodeAudioRange(
  audioBuffer: AudioBuffer,
  startSec: number,
  endSec: number,
  codec: 'mp4a.40.2' | 'opus',
  onChunk: (chunk: EncodedAudioChunk, meta?: EncodedAudioChunkMetadata) => void,
  signal?: AbortSignal
): Promise<void> {
  const sr = audioBuffer.sampleRate;
  const channels = Math.min(2, audioBuffer.numberOfChannels);
  const startSample = Math.max(0, Math.floor(startSec * sr));
  const endSample = Math.min(audioBuffer.length, Math.ceil(endSec * sr));
  const totalSamples = Math.max(0, endSample - startSample);
  if (totalSamples === 0) return;

  let encoderError: Error | null = null;
  const encoder = new AudioEncoder({
    output: (chunk, meta) => onChunk(chunk, meta),
    error: (err) => {
      encoderError = err instanceof Error ? err : new Error(String(err));
    },
  });

  encoder.configure({
    codec,
    numberOfChannels: channels,
    sampleRate: sr,
    bitrate: 192_000,
  });

  const leftSrc = audioBuffer.getChannelData(0);
  const rightSrc = channels > 1 ? audioBuffer.getChannelData(1) : leftSrc;
  const chunkFrames = codec === 'opus' ? 960 * 4 : 4096; // 80ms opus / ~85ms AAC

  let offset = 0;
  let chunkIdx = 0;
  while (offset < totalSamples) {
    if (signal?.aborted) {
      encoder.close();
      throw new DOMException('Export cancelled', 'AbortError');
    }
    if (encoderError) throw encoderError;

    const frames = Math.min(chunkFrames, totalSamples - offset);
    const planar = new Float32Array(frames * channels);
    planar.set(leftSrc.subarray(startSample + offset, startSample + offset + frames), 0);
    if (channels > 1) {
      planar.set(rightSrc.subarray(startSample + offset, startSample + offset + frames), frames);
    }

    const timestampUs = Math.round((offset / sr) * 1_000_000);
    const audioData = new AudioData({
      format: 'f32-planar',
      sampleRate: sr,
      numberOfFrames: frames,
      numberOfChannels: channels,
      timestamp: timestampUs,
      data: planar,
    });
    encoder.encode(audioData);
    audioData.close();

    offset += frames;
    chunkIdx++;
    while (encoder.encodeQueueSize > 16) {
      await yieldToMain();
    }
    if (chunkIdx % 60 === 0) {
      await yieldToMain();
    }
  }

  await encoder.flush();
  encoder.close();
  if (encoderError) throw encoderError;
}

/** Main offline deterministic WebCodecs export (MP4 or WebM) */
async function runOfflineExport(
  config: ExportConfig,
  images: SceneImageMap,
  onProgress: (p: ExportProgress) => void,
  signal?: AbortSignal
): Promise<ExportResult> {
  const isMp4 = config.engine === 'offline-mp4';
  const { w, h, bitrate } = getResolutionDims(config.resolution);
  const fps = config.fps;
  const startSec = Math.max(0, Math.min(SONG_DURATION - 0.5, config.startSec));
  const endSec = Math.max(startSec + 0.5, Math.min(SONG_DURATION, config.endSec));
  const durationSec = endSec - startSec;
  const totalFrames = Math.max(1, Math.ceil(durationSec * fps));
  const t0 = performance.now();

  onProgress({
    stage: 'preparing',
    percent: 1,
    currentFrame: 0,
    totalFrames,
    elapsedSec: 0,
    etaSec: null,
    speedRatio: null,
    message: '正在准备字体与硬件编码器…',
  });

  if (document.fonts && document.fonts.ready) {
    await document.fonts.ready;
  }

  // Pick supported video codec
  const videoCandidates = isMp4
    ? [
        { web: 'avc1.64002a', mux: 'avc' as const, label: 'H.264 High' },
        { web: 'avc1.640028', mux: 'avc' as const, label: 'H.264 High' },
        { web: 'avc1.4d002a', mux: 'avc' as const, label: 'H.264 Main' },
        { web: 'avc1.420028', mux: 'avc' as const, label: 'H.264 Baseline' },
        { web: 'avc1.42001f', mux: 'avc' as const, label: 'H.264 Baseline' },
        { web: 'vp09.00.41.08', mux: 'vp9' as const, label: 'VP9' },
      ]
    : [
        { web: 'vp09.00.41.08', mux: 'V_VP9' as const, label: 'VP9' },
        { web: 'vp8', mux: 'V_VP8' as const, label: 'VP8' },
      ];

  let chosenVideo: (typeof videoCandidates)[number] | null = null;
  for (const cand of videoCandidates) {
    try {
      const check = await VideoEncoder.isConfigSupported({
        codec: cand.web,
        width: w,
        height: h,
        bitrate,
        framerate: fps,
      });
      if (check.supported) {
        chosenVideo = cand;
        break;
      }
    } catch {
      // try next
    }
  }
  if (!chosenVideo) {
    throw new Error('当前浏览器 WebCodecs 暂不支持该视频编码器，请切换为“实时录制 WebM”模式。');
  }

  // Decode & probe audio
  let audioBuffer: AudioBuffer | null = null;
  let audioCodecWeb: 'mp4a.40.2' | 'opus' | null = null;
  let audioCodecMux: 'aac' | 'opus' | 'A_OPUS' | null = null;
  let warning: string | undefined;

  if (config.includeAudio && typeof AudioEncoder !== 'undefined' && typeof AudioData !== 'undefined') {
    onProgress({
      stage: 'preparing',
      percent: 3,
      currentFrame: 0,
      totalFrames,
      elapsedSec: (performance.now() - t0) / 1000,
      etaSec: null,
      speedRatio: null,
      message: '正在解码原曲 48kHz 立体声音轨…',
    });
    audioBuffer = await decodeSongAudioBuffer();
    const audioCandidates: Array<{ web: 'mp4a.40.2' | 'opus'; mux: 'aac' | 'opus' | 'A_OPUS' }> = isMp4
      ? [
          { web: 'mp4a.40.2', mux: 'aac' },
          { web: 'opus', mux: 'opus' },
        ]
      : [{ web: 'opus', mux: 'A_OPUS' }];

    for (const ac of audioCandidates) {
      try {
        const res = await AudioEncoder.isConfigSupported({
          codec: ac.web,
          numberOfChannels: Math.min(2, audioBuffer.numberOfChannels),
          sampleRate: audioBuffer.sampleRate,
          bitrate: 192_000,
        });
        if (res.supported) {
          audioCodecWeb = ac.web;
          audioCodecMux = ac.mux;
          break;
        }
      } catch {
        // try next
      }
    }

    if (!audioCodecWeb) {
      warning = '当前浏览器不支持离线音频编码，将导出静音视频（建议改用“实时录制 WebM”含音轨）。';
      audioBuffer = null;
    } else if (isMp4 && audioCodecWeb === 'opus') {
      warning = '当前环境未启用 AAC，已使用 MP4 + Opus 音频封装（VLC/Chrome 完美播放）。';
    }
  }

  // Create muxer
  const mp4Target = isMp4 ? new Mp4Target() : null;
  const webmTarget = !isMp4 ? new WebmTarget() : null;

  const mp4Muxer = isMp4
    ? new Mp4Muxer({
        target: mp4Target!,
        video: {
          codec: chosenVideo.mux as 'avc' | 'vp9',
          width: w,
          height: h,
          frameRate: fps,
        },
        audio:
          audioBuffer && audioCodecMux
            ? {
                codec: audioCodecMux as 'aac' | 'opus',
                numberOfChannels: Math.min(2, audioBuffer.numberOfChannels),
                sampleRate: audioBuffer.sampleRate,
              }
            : undefined,
        fastStart: 'in-memory',
        firstTimestampBehavior: 'offset',
      })
    : null;

  const webmMuxer = !isMp4
    ? new WebmMuxer({
        target: webmTarget!,
        video: {
          codec: chosenVideo.mux as string,
          width: w,
          height: h,
          frameRate: fps,
        },
        audio:
          audioBuffer && audioCodecMux
            ? {
                codec: 'A_OPUS',
                numberOfChannels: Math.min(2, audioBuffer.numberOfChannels),
                sampleRate: audioBuffer.sampleRate,
              }
            : undefined,
        firstTimestampBehavior: 'offset',
      })
    : null;

  // Offscreen main render canvas + tiny live preview thumbnail canvas
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d', { alpha: false, willReadFrequently: false });
  if (!ctx) throw new Error('无法创建离屏 Canvas 渲染上下文。');

  const thumbCanvas = document.createElement('canvas');
  thumbCanvas.width = 256;
  thumbCanvas.height = 144;
  const thumbCtx = thumbCanvas.getContext('2d');

  let encoderError: Error | null = null;
  const videoEncoder = new VideoEncoder({
    output: (chunk, meta) => {
      if (mp4Muxer) mp4Muxer.addVideoChunk(chunk, meta);
      else if (webmMuxer) webmMuxer.addVideoChunk(chunk, meta);
    },
    error: (err) => {
      encoderError = err instanceof Error ? err : new Error(String(err));
    },
  });

  videoEncoder.configure({
    codec: chosenVideo.web,
    width: w,
    height: h,
    bitrate,
    framerate: fps,
    bitrateMode: 'variable',
    latencyMode: 'quality',
  });

  // Render & encode all frames deterministically
  const renderOpts: RenderOptions = {
    ...config.renderOptions,
    ambientTime: undefined,
    suppressIntroTitle: false,
  };

  let lastPreviewUrl: string | undefined;
  const keyFrameInterval = Math.max(15, fps * 2);
  const videoWeight = audioBuffer ? 88 : 96;

  try {
    for (let i = 0; i < totalFrames; i++) {
      if (signal?.aborted) {
        throw new DOMException('Export cancelled', 'AbortError');
      }
      if (encoderError) throw encoderError;

      const timeSec = Math.min(endSec, startSec + i / fps);
      renderMVFrame(ctx, w, h, timeSec, images, renderOpts);

      const timestampUs = Math.round((i * 1_000_000) / fps);
      const durationUs = Math.round(1_000_000 / fps);
      const frame = new VideoFrame(canvas, {
        timestamp: timestampUs,
        duration: durationUs,
      });

      videoEncoder.encode(frame, { keyFrame: i % keyFrameInterval === 0 });
      frame.close();

      // Backpressure wait so RAM stays flat on full 4:13 1080p renders
      while (videoEncoder.encodeQueueSize >= 6) {
        await yieldToMain();
      }

      const updateEvery = fps >= 60 ? 10 : 6;
      if (i % updateEvery === 0 || i === totalFrames - 1) {
        if (thumbCtx && (i % (updateEvery * 2) === 0 || i === totalFrames - 1)) {
          thumbCtx.drawImage(canvas, 0, 0, thumbCanvas.width, thumbCanvas.height);
          lastPreviewUrl = thumbCanvas.toDataURL('image/jpeg', 0.68);
        }
        const elapsed = (performance.now() - t0) / 1000;
        const doneRatio = (i + 1) / totalFrames;
        const eta = doneRatio > 0.02 ? (elapsed / doneRatio) * (1 - doneRatio) : null;
        const mediaDone = (i + 1) / fps;
        const speedRatio = elapsed > 0.25 ? mediaDone / elapsed : null;

        onProgress({
          stage: 'video',
          percent: Math.min(92, 4 + doneRatio * videoWeight),
          currentFrame: i + 1,
          totalFrames,
          elapsedSec: elapsed,
          etaSec: eta,
          speedRatio,
          message: `逐帧渲染画面 ${i + 1} / ${totalFrames}`,
          previewDataUrl: lastPreviewUrl,
          warning,
        });
        await yieldToMain();
      }
    }

    onProgress({
      stage: 'video',
      percent: audioBuffer ? 92 : 97,
      currentFrame: totalFrames,
      totalFrames,
      elapsedSec: (performance.now() - t0) / 1000,
      etaSec: 2,
      speedRatio: null,
      message: '正在刷新视频编码缓冲…',
      previewDataUrl: lastPreviewUrl,
      warning,
    });
    await videoEncoder.flush();
    videoEncoder.close();
  } catch (err) {
    try {
      videoEncoder.close();
    } catch {
      // ignore
    }
    throw err;
  }

  // Encode & mux full-quality sliced audio track
  let hasAudio = false;
  if (audioBuffer && audioCodecWeb) {
    onProgress({
      stage: 'audio',
      percent: 94,
      currentFrame: totalFrames,
      totalFrames,
      elapsedSec: (performance.now() - t0) / 1000,
      etaSec: 1.5,
      speedRatio: null,
      message: `正在编码混入原曲音轨 (${audioCodecWeb === 'opus' ? 'Opus 192k' : 'AAC 192k'})…`,
      previewDataUrl: lastPreviewUrl,
      warning,
    });
    await encodeAudioRange(
      audioBuffer,
      startSec,
      endSec,
      audioCodecWeb,
      (chunk, meta) => {
        if (mp4Muxer) mp4Muxer.addAudioChunk(chunk, meta);
        else if (webmMuxer) webmMuxer.addAudioChunk(chunk, meta);
      },
      signal
    );
    hasAudio = true;
  }

  onProgress({
    stage: 'finalizing',
    percent: 98,
    currentFrame: totalFrames,
    totalFrames,
    elapsedSec: (performance.now() - t0) / 1000,
    etaSec: 0.4,
    speedRatio: null,
    message: isMp4 ? '正在封装 MP4 容器 (fastStart)…' : '正在封装 WebM 容器…',
    previewDataUrl: lastPreviewUrl,
    warning,
  });
  await yieldToMain();

  let buffer: ArrayBuffer;
  if (mp4Muxer && mp4Target) {
    mp4Muxer.finalize();
    buffer = mp4Target.buffer;
  } else {
    webmMuxer!.finalize();
    buffer = webmTarget!.buffer;
  }

  const ext = isMp4 ? 'mp4' : 'webm';
  const mime = isMp4 ? 'video/mp4' : 'video/webm';
  const blob = new Blob([buffer], { type: mime });
  const url = URL.createObjectURL(blob);
  const filename = buildFilename(ext, config.resolution, fps, startSec, endSec);
  const codecLabel = `${chosenVideo.label}${hasAudio ? ` + ${audioCodecWeb === 'opus' ? 'Opus' : 'AAC'}` : ' (无音轨)'}`;

  onProgress({
    stage: 'done',
    percent: 100,
    currentFrame: totalFrames,
    totalFrames,
    elapsedSec: (performance.now() - t0) / 1000,
    etaSec: 0,
    speedRatio: durationSec / Math.max(0.1, (performance.now() - t0) / 1000),
    message: '导出完成！文件已准备下载。',
    previewDataUrl: lastPreviewUrl,
    warning,
  });

  return {
    blob,
    url,
    filename,
    mime,
    sizeBytes: blob.size,
    durationSec,
    width: w,
    height: h,
    fps,
    hasAudio,
    codecLabel,
  };
}

/** Universal MediaRecorder real-time capture fallback (includes Web Audio mix) */
async function runRealtimeExport(
  config: ExportConfig,
  images: SceneImageMap,
  onProgress: (p: ExportProgress) => void,
  signal?: AbortSignal
): Promise<ExportResult> {
  const { w, h, bitrate } = getResolutionDims(config.resolution);
  const fps = config.fps;
  const startSec = Math.max(0, Math.min(SONG_DURATION - 0.5, config.startSec));
  const endSec = Math.max(startSec + 0.5, Math.min(SONG_DURATION, config.endSec));
  const durationSec = endSec - startSec;
  const totalFrames = Math.max(1, Math.ceil(durationSec * fps));

  if (document.fonts && document.fonts.ready) {
    await document.fonts.ready;
  }

  onProgress({
    stage: 'preparing',
    percent: 1,
    currentFrame: 0,
    totalFrames,
    elapsedSec: 0,
    etaSec: durationSec,
    speedRatio: 1,
    message: '正在准备实时录制画布与音频总线…',
  });

  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d', { alpha: false });
  if (!ctx) throw new Error('无法创建录制 Canvas 上下文。');

  const thumbCanvas = document.createElement('canvas');
  thumbCanvas.width = 256;
  thumbCanvas.height = 144;
  const thumbCtx = thumbCanvas.getContext('2d');

  const videoStream = canvas.captureStream(fps);
  const combinedStream = new MediaStream();
  videoStream.getVideoTracks().forEach((tr) => combinedStream.addTrack(tr));

  let audioCtx: AudioContext | null = null;
  let audioSource: AudioBufferSourceNode | null = null;
  let hasAudio = false;

  if (config.includeAudio) {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    audioCtx = new AudioCtx({ sampleRate: 48000 });
    const decoded = await decodeSongAudioBuffer();
    const dest = audioCtx.createMediaStreamDestination();
    audioSource = audioCtx.createBufferSource();
    audioSource.buffer = decoded;
    audioSource.connect(dest);
    dest.stream.getAudioTracks().forEach((tr) => combinedStream.addTrack(tr));
    hasAudio = true;
  }

  const mimeCandidates = [
    'video/webm;codecs=vp9,opus',
    'video/webm;codecs=vp8,opus',
    'video/mp4;codecs=avc1,mp4a.40.2',
    'video/webm',
    'video/mp4',
  ];
  const chosenMime = mimeCandidates.find((m) => MediaRecorder.isTypeSupported(m)) ?? '';
  const isMp4 = chosenMime.startsWith('video/mp4');

  const recorder = new MediaRecorder(combinedStream, {
    mimeType: chosenMime || undefined,
    videoBitsPerSecond: bitrate,
    audioBitsPerSecond: 192_000,
  });

  const chunks: BlobPart[] = [];
  recorder.ondataavailable = (ev) => {
    if (ev.data && ev.data.size > 0) chunks.push(ev.data);
  };

  const renderOpts: RenderOptions = {
    ...config.renderOptions,
    ambientTime: undefined,
    suppressIntroTitle: false,
  };

  // Pre-render first frame cleanly before starting capture
  renderMVFrame(ctx, w, h, startSec, images, renderOpts);

  return await new Promise<ExportResult>((resolve, reject) => {
    let rafId = 0;
    let stopped = false;
    let lastThumbMs = 0;
    let lastPreviewUrl: string | undefined;

    const cleanup = () => {
      cancelAnimationFrame(rafId);
      try {
        audioSource?.stop();
      } catch {
        // ignore
      }
      audioCtx?.close().catch(() => {});
      combinedStream.getTracks().forEach((tr) => tr.stop());
    };

    const onAbort = () => {
      if (stopped) return;
      stopped = true;
      try {
        if (recorder.state !== 'inactive') recorder.stop();
      } catch {
        // ignore
      }
      cleanup();
      reject(new DOMException('Export cancelled', 'AbortError'));
    };
    signal?.addEventListener('abort', onAbort, { once: true });

    recorder.onerror = () => {
      if (stopped) return;
      stopped = true;
      cleanup();
      reject(new Error('MediaRecorder 录制发生错误。'));
    };

    recorder.onstop = () => {
      signal?.removeEventListener('abort', onAbort);
      if (stopped) return;
      stopped = true;
      cleanup();

      const mime = chosenMime || 'video/webm';
      const ext = isMp4 ? 'mp4' : 'webm';
      const blob = new Blob(chunks, { type: mime });
      const url = URL.createObjectURL(blob);
      const filename = buildFilename(ext, config.resolution, fps, startSec, endSec);

      onProgress({
        stage: 'done',
        percent: 100,
        currentFrame: totalFrames,
        totalFrames,
        elapsedSec: durationSec,
        etaSec: 0,
        speedRatio: 1,
        message: '实时录制完成！文件已准备下载。',
        previewDataUrl: lastPreviewUrl,
      });

      resolve({
        blob,
        url,
        filename,
        mime,
        sizeBytes: blob.size,
        durationSec,
        width: w,
        height: h,
        fps,
        hasAudio,
        codecLabel: isMp4 ? 'MediaRecorder MP4' : 'MediaRecorder WebM',
      });
    };

    const startWall = performance.now();
    recorder.start(250);
    if (audioCtx && audioSource) {
      audioCtx.resume().catch(() => {});
      audioSource.start(0, startSec, durationSec);
    }

    const tick = (now: number) => {
      if (stopped) return;
      const elapsed = (now - startWall) / 1000;
      const curT = Math.min(endSec, startSec + elapsed);
      renderMVFrame(ctx, w, h, curT, images, renderOpts);

      if (now - lastThumbMs > 280) {
        lastThumbMs = now;
        if (thumbCtx) {
          thumbCtx.drawImage(canvas, 0, 0, thumbCanvas.width, thumbCanvas.height);
          lastPreviewUrl = thumbCanvas.toDataURL('image/jpeg', 0.65);
        }
        const pct = Math.min(99, (elapsed / durationSec) * 100);
        onProgress({
          stage: 'recording',
          percent: pct,
          currentFrame: Math.min(totalFrames, Math.floor(elapsed * fps)),
          totalFrames,
          elapsedSec: elapsed,
          etaSec: Math.max(0, durationSec - elapsed),
          speedRatio: 1,
          message: `实时静音录屏中 ${elapsed.toFixed(1)}s / ${durationSec.toFixed(1)}s`,
          previewDataUrl: lastPreviewUrl,
        });
      }

      if (elapsed >= durationSec) {
        if (recorder.state !== 'inactive') recorder.stop();
        return;
      }
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
  });
}

export async function exportMVVideo(
  config: ExportConfig,
  images: SceneImageMap,
  onProgress: (p: ExportProgress) => void,
  signal?: AbortSignal
): Promise<ExportResult> {
  if (config.engine === 'realtime-webm') {
    return runRealtimeExport(config, images, onProgress, signal);
  }
  return runOfflineExport(config, images, onProgress, signal);
}

/** Export crisp 1920x1080 PNG still frame at exact timestamp */
export async function exportSnapshotPng(
  timeSec: number,
  images: SceneImageMap,
  options: RenderOptions
): Promise<void> {
  if (document.fonts && document.fonts.ready) {
    await document.fonts.ready;
  }
  const c = document.createElement('canvas');
  c.width = 1920;
  c.height = 1080;
  const ctx = c.getContext('2d', { alpha: false });
  if (!ctx) return;
  renderMVFrame(ctx, 1920, 1080, timeSec, images, {
    ...options,
    ambientTime: undefined,
    suppressIntroTitle: false,
  });
  const dataUrl = c.toDataURL('image/png');
  const mm = String(Math.floor(timeSec / 60)).padStart(2, '0');
  const ss = String(Math.floor(timeSec % 60)).padStart(2, '0');
  triggerDownload(dataUrl, `铸魂者_剧照_${mm}m${ss}s_1080p.png`);
}

function fmtSrtTime(sec: number): string {
  const ms = Math.max(0, Math.round(sec * 1000));
  const h = Math.floor(ms / 3_600_000);
  const m = Math.floor((ms % 3_600_000) / 60_000);
  const s = Math.floor((ms % 60_000) / 1000);
  const r = ms % 1000;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')},${String(r).padStart(3, '0')}`;
}

function fmtLrcTime(sec: number): string {
  const cs = Math.max(0, Math.round(sec * 100));
  const m = Math.floor(cs / 6000);
  const s = Math.floor((cs % 6000) / 100);
  const r = cs % 100;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}.${String(r).padStart(2, '0')}`;
}

export function exportSubtitlesFile(format: 'srt' | 'lrc', mode: SubtitleMode): void {
  const includeZh = mode !== 'original';
  let content = '';
  if (format === 'srt') {
    content = LYRIC_LINES.map((ln, idx) => {
      const body = includeZh ? `${ln.text}\n${ln.zh}` : ln.text;
      return `${idx + 1}\n${fmtSrtTime(ln.start)} --> ${fmtSrtTime(ln.end + 0.12)}\n${body}\n`;
    }).join('\n');
  } else {
    const header = [
      '[ti:铸魂者 (The Soulforger)]',
      '[by:Suno Alignment Export]',
      '[length:04:13.25]',
      '',
    ].join('\n');
    content =
      header +
      LYRIC_LINES.map((ln) => {
        const line = `[${fmtLrcTime(ln.start)}]${ln.text}`;
        return includeZh ? `${line}\n[${fmtLrcTime(ln.start)}]${ln.zh}` : line;
      }).join('\n') +
      '\n';
  }

  const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  triggerDownload(url, `铸魂者_TheSoulforger_${includeZh ? '双语' : '原文'}.${format}`);
  setTimeout(() => URL.revokeObjectURL(url), 5000);
}

export function triggerDownload(url: string, filename: string): void {
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.rel = 'noopener';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}
