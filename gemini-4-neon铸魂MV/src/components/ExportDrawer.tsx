import React, { useEffect, useRef, useState } from 'react';
import {
  Camera,
  CheckCircle2,
  Download,
  FileText,
  Film,
  Loader2,
  Square,
  AlertTriangle,
  X,
} from 'lucide-react';
import { SONG_DURATION } from '../data/songData';
import { formatTimecode } from '../engine/midiSampler';
import type { RenderOptions, SceneImageMap, SubtitleMode } from '../engine/mvRenderer';
import {
  detectExportCapabilities,
  exportMVVideo,
  exportSnapshotPng,
  exportSubtitlesFile,
  formatFileSize,
  triggerDownload,
  type ExportCapabilities,
  type ExportEngine,
  type ExportFps,
  type ExportProgress,
  type ExportResolution,
  type ExportResult,
} from '../engine/videoExporter';

interface ExportDrawerProps {
  open: boolean;
  onClose: () => void;
  currentTime: number;
  images: SceneImageMap;
  renderOptions: RenderOptions;
  onPausePlayback: () => void;
}

interface RangePreset {
  id: string;
  label: string;
  desc: string;
  start: number;
  end: number;
}

const RANGE_PRESETS: RangePreset[] = [
  { id: 'full', label: '完整全曲', desc: '04:13', start: 0, end: SONG_DURATION },
  { id: 'bridge', label: '间奏双声对决', desc: '21秒精华', start: 156.28, end: 177.28 },
  { id: 'finale', label: '终章副歌', desc: '33秒高潮', start: 198.51, end: 231.573 },
  { id: 'intro', label: '雾起伦敦序幕', desc: '32秒', start: 0, end: 31.865 },
  { id: 'verse1', label: '马克思·门前蓝书', desc: '30秒', start: 31.865, end: 62.067 },
  { id: 'verse2', label: '德米特里·涅瓦冰算', desc: '32秒', start: 84.59, end: 116.71 },
  { id: 'verse3', label: '熔炉与阿特拉斯', desc: '29秒', start: 127.63, end: 156.28 },
  { id: 'custom', label: '自定义区间', desc: '手动', start: 0, end: 30 },
];

export const ExportDrawer: React.FC<ExportDrawerProps> = ({
  open,
  onClose,
  currentTime,
  images,
  renderOptions,
  onPausePlayback,
}) => {
  const [caps, setCaps] = useState<ExportCapabilities | null>(null);
  const [engine, setEngine] = useState<ExportEngine>('offline-mp4');
  const [resolution, setResolution] = useState<ExportResolution>('1080p');
  const [fps, setFps] = useState<ExportFps>(30);
  const [presetId, setPresetId] = useState<string>('full');
  const [startSec, setStartSec] = useState<number>(0);
  const [endSec, setEndSec] = useState<number>(SONG_DURATION);
  const [subtitleMode, setSubtitleMode] = useState<SubtitleMode>(renderOptions.subtitleMode);
  const [includeAudio, setIncludeAudio] = useState<boolean>(true);

  const [exporting, setExporting] = useState(false);
  const [progress, setProgress] = useState<ExportProgress | null>(null);
  const [result, setResult] = useState<ExportResult | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    setSubtitleMode(renderOptions.subtitleMode);
  }, [renderOptions.subtitleMode]);

  useEffect(() => {
    if (!open || caps) return;
    detectExportCapabilities().then((detected) => {
      setCaps(detected);
      setEngine(detected.recommendedEngine);
    });
  }, [open, caps]);

  // Revoke previous export blob URL on unmount or replacement
  useEffect(() => {
    return () => {
      if (result?.url) URL.revokeObjectURL(result.url);
    };
  }, [result]);

  if (!open) return null;

  const selectPreset = (p: RangePreset) => {
    setPresetId(p.id);
    if (p.id !== 'custom') {
      setStartSec(p.start);
      setEndSec(p.end);
    } else {
      const s = Math.max(0, Math.floor(currentTime));
      setStartSec(s);
      setEndSec(Math.min(Math.round(SONG_DURATION), s + 20));
    }
  };

  const clipDur = Math.max(1, endSec - startSec);
  const estFrames = Math.ceil(clipDur * fps);
  const estMbps = resolution === '1080p' ? 10.2 : resolution === '720p' ? 5.7 : 3.0;
  const estMB = ((clipDur * estMbps) / 8).toFixed(1);

  const handleStartExport = async () => {
    if (exporting) return;
    onPausePlayback();
    setErrorMsg(null);
    if (result?.url) {
      URL.revokeObjectURL(result.url);
      setResult(null);
    }

    const ac = new AbortController();
    abortRef.current = ac;
    setExporting(true);

    try {
      const res = await exportMVVideo(
        {
          engine,
          resolution,
          fps,
          startSec,
          endSec,
          includeAudio,
          renderOptions: {
            ...renderOptions,
            subtitleMode,
          },
        },
        images,
        (p) => setProgress(p),
        ac.signal
      );
      setResult(res);
      triggerDownload(res.url, res.filename);
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        setProgress(null);
        setErrorMsg('已取消导出。');
      } else {
        setErrorMsg(err instanceof Error ? err.message : '导出失败，请尝试切换为“实时录制 WebM”。');
      }
    } finally {
      setExporting(false);
      abortRef.current = null;
    }
  };

  const handleCancel = () => {
    abortRef.current?.abort();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-[2px]"
      onClick={() => {
        if (!exporting) onClose();
      }}
    >
      <aside
        role="dialog"
        aria-label="直接导出 MV 视频"
        onClick={(e) => e.stopPropagation()}
        className="flex h-full w-full max-w-[440px] flex-col border-l border-white/15 bg-[#080b11]/98 text-[#ebe5da] shadow-2xl"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/12 px-5 py-4">
          <div>
            <div className="font-mono-draft text-[11px] uppercase tracking-[0.2em] text-[#e6a54b]">
              OFFLINE RENDER ENGINE
            </div>
            <h2 className="mt-0.5 font-serif-zh text-lg font-bold tracking-wide text-[#f5f0e6]">
              直接导出 MV 视频
            </h2>
          </div>
          <button
            type="button"
            disabled={exporting}
            onClick={onClose}
            aria-label="关闭导出面板"
            className="flex h-8 w-8 items-center justify-center border border-white/15 text-white/70 transition-colors hover:border-white/40 hover:text-white disabled:opacity-35 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Scrollable body */}
        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-5 custom-scroll">
          {/* Active export monitor */}
          {exporting && progress && (
            <div className="border border-[#7ad3f7]/45 bg-[#0a1420] p-4 space-y-3">
              <div className="flex items-center justify-between text-[12px]">
                <span className="flex items-center gap-2 font-serif-zh font-bold text-[#e6f6ff]">
                  <Loader2 className="h-4 w-4 animate-spin text-[#7ad3f7]" />
                  {progress.message}
                </span>
                <span className="font-mono-draft text-[12px] font-semibold text-[#7ad3f7]">
                  {progress.percent.toFixed(1)}%
                </span>
              </div>

              {progress.previewDataUrl && (
                <div className="overflow-hidden border border-white/12 bg-black">
                  <img
                    src={progress.previewDataUrl}
                    alt="导出帧实时预览"
                    className="block aspect-video w-full object-cover"
                  />
                </div>
              )}

              <div className="h-2 w-full overflow-hidden bg-white/10">
                <div
                  className="h-full bg-gradient-to-r from-[#e6a54b] via-[#f5f8fc] to-[#7ad3f7] transition-all duration-150"
                  style={{ width: `${Math.min(100, Math.max(2, progress.percent))}%` }}
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 font-mono-draft text-[11px] text-white/65">
                <span>已用 {progress.elapsedSec.toFixed(1)}s</span>
                {progress.speedRatio !== null && (
                  <span>速率 {progress.speedRatio.toFixed(2)}×</span>
                )}
                {progress.etaSec !== null && (
                  <span>预计剩余 {Math.ceil(progress.etaSec)}s</span>
                )}
              </div>

              {progress.warning && (
                <p className="border-l-2 border-[#e6a54b] pl-2.5 text-[12px] text-[#f0cfa0]">
                  {progress.warning}
                </p>
              )}

              <button
                type="button"
                onClick={handleCancel}
                className="flex w-full items-center justify-center gap-2 border border-[#c43a2e]/70 bg-[#c43a2e]/15 py-2 text-[12px] font-serif-zh text-[#ffbab3] hover:bg-[#c43a2e]/25 cursor-pointer"
              >
                <Square className="h-3.5 w-3.5 fill-current" />
                停止并取消导出
              </button>
            </div>
          )}

          {/* Export success card */}
          {!exporting && result && (
            <div className="border border-[#7ad3f7]/55 bg-[#0a1824] p-4 space-y-2.5">
              <div className="flex items-start gap-2.5">
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#7ad3f7]" />
                <div className="min-w-0 flex-1">
                  <div className="font-serif-zh text-[14px] font-bold text-white">
                    视频导出成功
                  </div>
                  <div className="mt-0.5 truncate font-mono-draft text-[11px] text-white/70">
                    {result.filename}
                  </div>
                  <div className="mt-1 font-mono-draft text-[11px] text-[#a9d8f0]">
                    {result.width}×{result.height} · {result.fps}fps · {result.durationSec.toFixed(1)}s · {formatFileSize(result.sizeBytes)}
                  </div>
                  <div className="mt-0.5 font-mono-draft text-[10px] text-white/50">
                    编码：{result.codecLabel}
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => triggerDownload(result.url, result.filename)}
                className="flex w-full items-center justify-center gap-2 border border-[#7ad3f7] bg-[#7ad3f7]/15 py-2 font-serif-zh text-[13px] font-bold text-[#eef9ff] hover:bg-[#7ad3f7]/25 cursor-pointer"
              >
                <Download className="h-4 w-4" />
                重新保存视频文件
              </button>
            </div>
          )}

          {/* Error banner */}
          {errorMsg && (
            <div className="flex items-start gap-2 border border-[#c43a2e]/60 bg-[#230c0b] px-3 py-2.5 text-[12px] text-[#ffd0cb]">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#e6695e]" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* 1. Export Engine */}
          <fieldset disabled={exporting} className="space-y-2 disabled:opacity-50">
            <legend className="font-mono-draft text-[11px] uppercase tracking-[0.16em] text-white/55">
              01 · 封装格式与渲染引擎
            </legend>
            <div className="space-y-1.5">
              {(
                [
                  {
                    id: 'offline-mp4' as ExportEngine,
                    title: '离线逐帧 MP4（推荐）',
                    sub: caps?.supportsMp4Avc
                      ? `H.264 + ${caps.supportsMp4Aac ? 'AAC 立体声' : caps.supportsOpus ? 'Opus 音轨' : '静音'} · 零丢帧高速`
                      : '需 Chrome/Edge/Safari WebCodecs',
                    available: caps ? caps.hasWebCodecsVideo : true,
                  },
                  {
                    id: 'offline-webm' as ExportEngine,
                    title: '离线逐帧 WebM',
                    sub: 'VP9 + Opus 48kHz · 零丢帧开源封装',
                    available: caps ? caps.supportsWebmVp9 : true,
                  },
                  {
                    id: 'realtime-webm' as ExportEngine,
                    title: '实时录制 WebM（通用兼容）',
                    sub: 'MediaRecorder + 原曲音频 · 1× 时长录制',
                    available: caps ? caps.hasMediaRecorder : true,
                  },
                ]
              ).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  disabled={!item.available}
                  onClick={() => setEngine(item.id)}
                  className={`flex w-full items-center justify-between border px-3 py-2.5 text-left transition-colors cursor-pointer disabled:opacity-35 disabled:cursor-not-allowed ${
                    engine === item.id
                      ? 'border-[#e6a54b] bg-[#e6a54b]/12 text-[#fff5e2]'
                      : 'border-white/12 bg-white/[0.02] text-white/75 hover:border-white/30'
                  }`}
                >
                  <div>
                    <div className="font-serif-zh text-[13px] font-bold">{item.title}</div>
                    <div className="mt-0.5 font-mono-draft text-[11px] text-white/52">{item.sub}</div>
                  </div>
                  <span
                    className={`h-2.5 w-2.5 border ${
                      engine === item.id ? 'border-[#e6a54b] bg-[#e6a54b]' : 'border-white/30'
                    }`}
                  />
                </button>
              ))}
            </div>
          </fieldset>

          {/* 2. Resolution & FPS */}
          <fieldset disabled={exporting} className="grid grid-cols-2 gap-3 disabled:opacity-50">
            <div>
              <div className="mb-1.5 font-mono-draft text-[11px] uppercase tracking-[0.14em] text-white/55">
                02 · 分辨率
              </div>
              <div className="grid grid-cols-1 gap-1">
                {(['1080p', '720p', '480p'] as ExportResolution[]).map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => setResolution(r)}
                    className={`flex items-center justify-between border px-2.5 py-1.5 font-mono-draft text-[12px] transition-colors cursor-pointer ${
                      resolution === r
                        ? 'border-[#7ad3f7] bg-[#7ad3f7]/14 text-white'
                        : 'border-white/12 text-white/62 hover:border-white/30'
                    }`}
                  >
                    <span className="font-semibold">{r}</span>
                    <span className="text-[10px] opacity-70">
                      {r === '1080p' ? '1920×1080' : r === '720p' ? '1280×720' : '854×480'}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <div className="mb-1.5 font-mono-draft text-[11px] uppercase tracking-[0.14em] text-white/55">
                03 · 帧率 FPS
              </div>
              <div className="grid grid-cols-1 gap-1">
                {([24, 30, 60] as ExportFps[]).map((f) => (
                  <button
                    key={f}
                    type="button"
                    onClick={() => setFps(f)}
                    className={`flex items-center justify-between border px-2.5 py-1.5 font-mono-draft text-[12px] transition-colors cursor-pointer ${
                      fps === f
                        ? 'border-[#7ad3f7] bg-[#7ad3f7]/14 text-white'
                        : 'border-white/12 text-white/62 hover:border-white/30'
                    }`}
                  >
                    <span className="font-semibold">{f} fps</span>
                    <span className="text-[10px] opacity-70">
                      {f === 24 ? '电影胶片' : f === 30 ? '均衡推荐' : '丝滑高帧'}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </fieldset>

          {/* 3. Range Selector */}
          <fieldset disabled={exporting} className="space-y-2 disabled:opacity-50">
            <legend className="font-mono-draft text-[11px] uppercase tracking-[0.16em] text-white/55">
              04 · 导出片段（支持全曲或单乐章速出）
            </legend>
            <div className="grid grid-cols-2 gap-1.5">
              {RANGE_PRESETS.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => selectPreset(p)}
                  className={`flex items-center justify-between border px-2.5 py-1.5 text-left transition-colors cursor-pointer ${
                    presetId === p.id
                      ? 'border-[#e6a54b] bg-[#e6a54b]/12 text-[#fff5e2]'
                      : 'border-white/12 text-white/68 hover:border-white/30'
                  }`}
                >
                  <span className="truncate font-serif-zh text-[12px] font-bold">{p.label}</span>
                  <span className="ml-1 shrink-0 font-mono-draft text-[10px] opacity-65">{p.desc}</span>
                </button>
              ))}
            </div>

            {presetId === 'custom' && (
              <div className="grid grid-cols-2 gap-2 pt-1">
                <label className="block border border-white/15 bg-black/40 px-2.5 py-1.5">
                  <span className="block font-mono-draft text-[10px] text-white/50">起始 (秒)</span>
                  <input
                    type="number"
                    min={0}
                    max={Math.floor(SONG_DURATION - 1)}
                    step={0.5}
                    value={startSec}
                    onChange={(e) => {
                      const v = Math.max(0, Math.min(endSec - 1, Number(e.target.value) || 0));
                      setStartSec(v);
                    }}
                    className="mt-0.5 w-full bg-transparent font-mono-draft text-[13px] text-white focus:outline-none"
                  />
                </label>
                <label className="block border border-white/15 bg-black/40 px-2.5 py-1.5">
                  <span className="block font-mono-draft text-[10px] text-white/50">结束 (秒)</span>
                  <input
                    type="number"
                    min={1}
                    max={Math.ceil(SONG_DURATION)}
                    step={0.5}
                    value={endSec}
                    onChange={(e) => {
                      const v = Math.max(startSec + 1, Math.min(SONG_DURATION, Number(e.target.value) || 10));
                      setEndSec(v);
                    }}
                    className="mt-0.5 w-full bg-transparent font-mono-draft text-[13px] text-white focus:outline-none"
                  />
                </label>
              </div>
            )}
          </fieldset>

          {/* 4. Subtitles & Audio mix */}
          <fieldset disabled={exporting} className="space-y-2.5 disabled:opacity-50">
            <legend className="font-mono-draft text-[11px] uppercase tracking-[0.16em] text-white/55">
              05 · 字幕与音轨
            </legend>
            <div className="grid grid-cols-3 gap-1.5">
              {(
                [
                  ['bilingual', '双语内嵌'],
                  ['original', '仅德俄英'],
                  ['clean', '无字纯净'],
                ] as Array<[SubtitleMode, string]>
              ).map(([m, label]) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setSubtitleMode(m)}
                  className={`border py-1.5 font-serif-zh text-[12px] transition-colors cursor-pointer ${
                    subtitleMode === m
                      ? 'border-[#7ad3f7] bg-[#7ad3f7]/14 text-white font-bold'
                      : 'border-white/12 text-white/60 hover:border-white/30'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
            <label className="flex items-center justify-between border border-white/12 px-3 py-2 cursor-pointer">
              <span className="font-serif-zh text-[13px] text-white/82">
                混入原曲 48kHz 立体声音轨
              </span>
              <input
                type="checkbox"
                checked={includeAudio}
                onChange={(e) => setIncludeAudio(e.target.checked)}
                className="h-4 w-4 accent-[#7ad3f7]"
              />
            </label>
          </fieldset>

          {/* Summary bar */}
          <div className="flex items-center justify-between border-y border-white/12 py-2.5 font-mono-draft text-[11px] text-white/65">
            <span>
              区间 {formatTimecode(startSec)} – {formatTimecode(endSec)}
            </span>
            <span>
              {estFrames.toLocaleString()} 帧 · 约 {estMB} MB
            </span>
          </div>

          {/* Primary Export Trigger */}
          <button
            type="button"
            disabled={exporting}
            onClick={handleStartExport}
            className="flex w-full items-center justify-center gap-2.5 border border-[#e6a54b] bg-gradient-to-r from-[#2c1d0c] via-[#131822] to-[#0c2134] py-3 font-serif-zh text-[15px] font-bold tracking-wider text-[#f8f3ea] transition-all hover:border-[#ffd58a] hover:brightness-115 disabled:opacity-40 cursor-pointer"
          >
            <Film className="h-4 w-4 text-[#e6a54b]" />
            <span>
              {exporting
                ? '正在离线渲染中…'
                : `开始导出 ${engine === 'offline-mp4' ? 'MP4' : 'WebM'} 视频`}
            </span>
          </button>

          {/* Bonus instant exports: 1080p PNG still + SRT/LRC */}
          <div className="space-y-2 pt-1">
            <div className="font-mono-draft text-[11px] uppercase tracking-[0.16em] text-white/48">
              快捷衍生导出（瞬时完成）
            </div>
            <div className="grid grid-cols-3 gap-1.5">
              <button
                type="button"
                onClick={() => exportSnapshotPng(currentTime, images, { ...renderOptions, subtitleMode })}
                className="flex flex-col items-center justify-center gap-1 border border-white/14 bg-white/[0.02] py-2.5 text-white/78 transition-colors hover:border-[#e6a54b]/70 hover:text-white cursor-pointer"
              >
                <Camera className="h-4 w-4 text-[#e6a54b]" />
                <span className="font-serif-zh text-[12px]">1080p 剧照</span>
              </button>
              <button
                type="button"
                onClick={() => exportSubtitlesFile('srt', subtitleMode)}
                className="flex flex-col items-center justify-center gap-1 border border-white/14 bg-white/[0.02] py-2.5 text-white/78 transition-colors hover:border-[#7ad3f7]/70 hover:text-white cursor-pointer"
              >
                <FileText className="h-4 w-4 text-[#7ad3f7]" />
                <span className="font-mono-draft text-[12px]">.SRT 字幕</span>
              </button>
              <button
                type="button"
                onClick={() => exportSubtitlesFile('lrc', subtitleMode)}
                className="flex flex-col items-center justify-center gap-1 border border-white/14 bg-white/[0.02] py-2.5 text-white/78 transition-colors hover:border-[#7ad3f7]/70 hover:text-white cursor-pointer"
              >
                <FileText className="h-4 w-4 text-[#e8c47a]" />
                <span className="font-mono-draft text-[12px]">.LRC 歌词</span>
              </button>
            </div>
          </div>

          <p className="text-[12px] leading-relaxed text-white/45 font-serif-zh">
            全部音视频与字体资源均已本地内联，支持离线与双击 <span className="font-mono-draft text-[11px]">file://</span> 直接渲染，不上传任何服务器。若需快速检验成片效果，可先导出「间奏双声对决 (21秒)」。
          </p>
        </div>
      </aside>
    </div>
  );
};
