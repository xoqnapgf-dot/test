import React, { useEffect, useRef, useState } from 'react';
import { SONG_META } from '../data/songData';
import { MVImageAssets } from '../engine/assets';
import { formatTimeShort } from '../engine/easings';
import { RenderOptions } from '../engine/stageRenderer';
import {
  EXPORT_PRESETS,
  ExportAspect,
  ExportController,
  ExportProgress,
  exportStillFramePNG,
  getResolutionForAspect,
  pickSupportedMimeType,
  startMVVideoExport,
} from '../engine/videoExporter';
import { CameraSnapIcon, CloseIcon, ExportVideoIcon } from './Icons';

interface ExportModalProps {
  open: boolean;
  currentTime: number;
  assets: MVImageAssets;
  defaultOpts: RenderOptions;
  onClose: () => void;
}

export const ExportModal: React.FC<ExportModalProps> = ({
  open,
  currentTime,
  assets,
  defaultOpts,
  onClose,
}) => {
  const [aspect, setAspect] = useState<ExportAspect>('16:9-1080');
  const [fps, setFps] = useState<30 | 60>(60);
  const [presetId, setPresetId] = useState<string>(EXPORT_PRESETS[0].id);
  const [customStart, setCustomStart] = useState<number>(54);
  const [customEnd, setCustomEnd] = useState<number>(82);
  const [includeChinese, setIncludeChinese] = useState<boolean>(defaultOpts.showChinese);
  const [includeTelemetry, setIncludeTelemetry] = useState<boolean>(defaultOpts.showTelemetry);
  const [monitorAudio, setMonitorAudio] = useState<boolean>(true);
  const [customAudioName, setCustomAudioName] = useState<string>('');
  const [customAudioBuf, setCustomAudioBuf] = useState<ArrayBuffer | null>(null);
  const [progress, setProgress] = useState<ExportProgress | null>(null);

  const previewRef = useRef<HTMLCanvasElement | null>(null);
  const controllerRef = useRef<ExportController | null>(null);

  const isFileProtocol = typeof window !== 'undefined' && window.location.protocol === 'file:';
  const supported = pickSupportedMimeType();

  useEffect(() => {
    if (!open) {
      controllerRef.current?.cancel();
      controllerRef.current = null;
      setProgress(null);
    }
  }, [open]);

  if (!open) return null;

  const isRecording = progress?.phase === 'preparing' || progress?.phase === 'recording' || progress?.phase === 'finalizing';

  const getRange = (): { startSec: number; endSec: number } => {
    if (presetId === 'custom') {
      const s = Math.max(0, Math.min(SONG_META.duration - 2, customStart));
      const e = Math.max(s + 2, Math.min(SONG_META.duration, customEnd));
      return { startSec: s, endSec: e };
    }
    const found = EXPORT_PRESETS.find((p) => p.id === presetId) ?? EXPORT_PRESETS[0];
    return { startSec: found.startSec, endSec: found.endSec };
  };

  const { startSec, endSec } = getRange();
  const res = getResolutionForAspect(aspect);

  const handleAudioUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const buf = await file.arrayBuffer();
    setCustomAudioBuf(buf);
    setCustomAudioName(file.name);
  };

  const handleStartExport = () => {
    controllerRef.current?.cancel();
    setProgress(null);
    controllerRef.current = startMVVideoExport(
      {
        aspect,
        fps,
        startSec,
        endSec,
        renderOpts: {
          showChinese: includeChinese,
          showTelemetry: includeTelemetry,
          reducedMotion: defaultOpts.reducedMotion,
          cinemaScope: defaultOpts.cinemaScope,
        },
        customAudioBuffer: customAudioBuf,
        monitorAudio,
      },
      assets,
      previewRef.current,
      (p) => setProgress(p)
    );
  };

  const handleCancel = () => {
    controllerRef.current?.cancel();
    controllerRef.current = null;
  };

  const handleClose = () => {
    if (isRecording) {
      handleCancel();
    }
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#040712]/80 p-3 sm:p-5 backdrop-blur-md"
      onClick={handleClose}
      role="dialog"
      aria-modal="true"
      aria-label="导出 MV 视频工作台"
    >
      <div
        className="relative flex max-h-[92vh] w-full max-w-[760px] flex-col overflow-hidden border border-[#00D8FF]/35 bg-[#090F20] text-white shadow-[0_24px_80px_rgba(0,0,0,0.75)]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top accent line */}
        <div className="h-1 w-full bg-gradient-to-r from-[#00D8FF] via-[#FF1F7A] to-[#D9FF00]" />

        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
          <div>
            <div className="font-mono text-xs font-bold tracking-[0.18em] text-[#00D8FF]">
              DIRECT RENDER &amp; EXPORT STUDIO
            </div>
            <h2 className="mt-0.5 font-zh text-lg sm:text-xl font-black tracking-wide">
              导出《光速アンコール》高清 MV 成片
            </h2>
          </div>
          <button
            type="button"
            onClick={handleClose}
            className="flex h-9 w-9 items-center justify-center border border-white/15 bg-white/5 text-white/80 transition hover:border-[#FF1F7A] hover:text-white cursor-pointer"
            aria-label="关闭导出弹窗"
          >
            <CloseIcon size={16} />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-5">
          {/* Live Export Monitor when recording or finished */}
          {progress && (
            <div className="border border-[#00D8FF]/35 bg-[#060A16] p-4">
              <div className="flex flex-col sm:flex-row gap-4 items-center">
                <canvas
                  ref={previewRef}
                  width={aspect === '9:16-1080' ? 144 : 256}
                  height={aspect === '9:16-1080' ? 256 : 144}
                  className="shrink-0 border border-white/15 bg-black object-contain"
                />
                <div className="flex-1 w-full space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-zh text-sm font-bold text-white">
                      {progress.phase === 'preparing' && '正在准备高清画布与音频流...'}
                      {progress.phase === 'recording' && '正在实时 1:1 渲染编码中...'}
                      {progress.phase === 'finalizing' && '正在封装下载视频文件...'}
                      {progress.phase === 'done' && '导出完成！文件已自动保存'}
                      {progress.phase === 'cancelled' && '已取消本次导出'}
                      {progress.phase === 'error' && '导出遇到异常'}
                    </span>
                    <span className="font-mono text-sm font-extrabold text-[#00D8FF]">
                      {Math.round(progress.progress * 100)}%
                    </span>
                  </div>

                  {/* Crisp progress bar */}
                  <div className="h-2.5 w-full overflow-hidden bg-white/10">
                    <div
                      className="h-full transition-all duration-150"
                      style={{
                        width: `${(progress.progress * 100).toFixed(1)}%`,
                        background:
                          progress.phase === 'done'
                            ? '#D9FF00'
                            : progress.phase === 'error'
                              ? '#FF1F7A'
                              : 'linear-gradient(90deg, #00D8FF, #FF1F7A)',
                      }}
                    />
                  </div>

                  <div className="flex flex-wrap gap-x-4 gap-y-1 font-mono text-xs text-white/70">
                    <span>
                      进度 {formatTimeShort(progress.currentSec)} / {formatTimeShort(progress.totalSec)}
                    </span>
                    <span>音频：{progress.audioModeLabel}</span>
                    <span>已写入：{progress.estimatedMB.toFixed(1)} MB</span>
                  </div>
                  {progress.message && (
                    <div className="font-zh text-xs font-medium text-[#D9FF00]">
                      {progress.message}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Resolution & Aspect */}
          <div>
            <div className="mb-2 flex items-center justify-between">
              <label className="font-zh text-xs font-bold uppercase tracking-wider text-white/75">
                画幅与分辨率
              </label>
              <span className="font-mono text-xs text-white/60">
                编码容器：{supported.ext.toUpperCase()} · {(res.bitrate / 1_000_000).toFixed(1)} Mbps
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              {[
                { id: '16:9-1080' as const, title: '1080p 宽屏剧场', sub: '1920 × 1080 · 16:9' },
                { id: '16:9-720' as const, title: '720p 轻快宽屏', sub: '1280 × 720 · 16:9' },
                { id: '9:16-1080' as const, title: '1080p 短视频竖屏', sub: '1080 × 1920 · 9:16' },
              ].map((item) => (
                <button
                  key={item.id}
                  type="button"
                  disabled={isRecording}
                  onClick={() => setAspect(item.id)}
                  className={`border px-3 py-2.5 text-left transition cursor-pointer disabled:opacity-50 ${
                    aspect === item.id
                      ? 'border-[#00D8FF] bg-[#00D8FF]/15 text-white'
                      : 'border-white/12 bg-white/[0.03] text-white/75 hover:border-white/30'
                  }`}
                >
                  <div className="font-zh text-sm font-bold">{item.title}</div>
                  <div className="mt-0.5 font-mono text-xs text-white/60">{item.sub}</div>
                </button>
              ))}
            </div>
          </div>

          {/* Export Range */}
          <div>
            <label className="mb-2 block font-zh text-xs font-bold uppercase tracking-wider text-white/75">
              导出范围（实时等速录制，选精华段不到半分钟立得成片）
            </label>
            <div className="space-y-2">
              {EXPORT_PRESETS.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  disabled={isRecording}
                  onClick={() => setPresetId(p.id)}
                  className={`flex w-full items-center justify-between gap-3 border px-3.5 py-2.5 text-left transition cursor-pointer disabled:opacity-50 ${
                    presetId === p.id
                      ? 'border-[#FF1F7A] bg-[#FF1F7A]/15 text-white'
                      : 'border-white/12 bg-white/[0.03] text-white/75 hover:border-white/30'
                  }`}
                >
                  <div>
                    <div className="font-zh text-sm font-bold">{p.label}</div>
                    <div className="mt-0.5 font-zh text-xs text-white/60">{p.desc}</div>
                  </div>
                  <span className="shrink-0 font-mono text-xs font-extrabold text-[#D9FF00]">
                    {Math.round(p.endSec - p.startSec)}s
                  </span>
                </button>
              ))}

              {/* Custom range option */}
              <div
                onClick={() => !isRecording && setPresetId('custom')}
                className={`border px-3.5 py-2.5 transition cursor-pointer ${
                  presetId === 'custom'
                    ? 'border-[#FF1F7A] bg-[#FF1F7A]/15'
                    : 'border-white/12 bg-white/[0.03] hover:border-white/30'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-zh text-sm font-bold">自定义时间区间（秒）</span>
                  <div className="flex items-center gap-2 font-mono text-xs">
                    <input
                      type="number"
                      min={0}
                      max={200}
                      value={customStart}
                      disabled={isRecording}
                      onChange={(e) => {
                        setPresetId('custom');
                        setCustomStart(Number(e.target.value));
                      }}
                      className="w-20 border border-white/20 bg-black/40 px-2 py-1 text-center text-white focus:border-[#00D8FF] focus:outline-none"
                    />
                    <span className="text-white/50">至</span>
                    <input
                      type="number"
                      min={2}
                      max={203}
                      value={customEnd}
                      disabled={isRecording}
                      onChange={(e) => {
                        setPresetId('custom');
                        setCustomEnd(Number(e.target.value));
                      }}
                      className="w-20 border border-white/20 bg-black/40 px-2 py-1 text-center text-white focus:border-[#00D8FF] focus:outline-none"
                    />
                    <span className="text-white/50">秒</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Options row */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 border-t border-white/10 pt-4">
            <div className="flex items-center justify-between border border-white/10 bg-white/[0.02] px-3 py-2">
              <span className="font-zh text-xs font-bold text-white/80">帧率设置</span>
              <div className="flex gap-1.5">
                {([60, 30] as const).map((f) => (
                  <button
                    key={f}
                    type="button"
                    disabled={isRecording}
                    onClick={() => setFps(f)}
                    className={`px-2.5 py-1 font-mono text-xs font-bold transition cursor-pointer ${
                      fps === f ? 'bg-[#00D8FF] text-[#050814]' : 'bg-white/10 text-white/70 hover:bg-white/20'
                    }`}
                  >
                    {f} FPS
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 border border-white/10 bg-white/[0.02] px-3 py-2 text-xs font-zh">
              <label className="flex items-center gap-1.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={includeChinese}
                  disabled={isRecording}
                  onChange={(e) => setIncludeChinese(e.target.checked)}
                  className="accent-[#00D8FF]"
                />
                <span>中文译注</span>
              </label>
              <label className="flex items-center gap-1.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={includeTelemetry}
                  disabled={isRecording}
                  onChange={(e) => setIncludeTelemetry(e.target.checked)}
                  className="accent-[#00D8FF]"
                />
                <span>幕次角标</span>
              </label>
              <label className="flex items-center gap-1.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={monitorAudio}
                  disabled={isRecording}
                  onChange={(e) => setMonitorAudio(e.target.checked)}
                  className="accent-[#00D8FF]"
                />
                <span>导出监听</span>
              </label>
            </div>
          </div>

          {/* Optional File:// audio mux helper */}
          {isFileProtocol && (
            <div className="border border-[#FFB800]/35 bg-[#FFB800]/10 px-3.5 py-2.5 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="font-zh text-white/85">
                  当前为本地双击 <span className="font-mono text-[#FFB800]">file://</span> 模式：若浏览器限制自动混入音轨，可手动选择包内 <span className="font-mono">audio/kousoku-encore.mp3</span> 实现 100% 立体声无损混流。
                </div>
                <label className="shrink-0 border border-[#FFB800] bg-[#FFB800]/20 px-2.5 py-1 font-zh text-xs font-bold text-[#FFB800] hover:bg-[#FFB800] hover:text-[#050814] transition cursor-pointer">
                  {customAudioName ? `已载入：${customAudioName}` : '载入本地 MP3 混音'}
                  <input type="file" accept="audio/*" onChange={handleAudioUpload} className="hidden" />
                </label>
              </div>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 bg-[#060A16] px-5 py-3.5">
          <button
            type="button"
            disabled={isRecording}
            onClick={() =>
              exportStillFramePNG(currentTime, aspect, assets, {
                showChinese: includeChinese,
                showTelemetry: includeTelemetry,
                reducedMotion: defaultOpts.reducedMotion,
                cinemaScope: defaultOpts.cinemaScope,
              })
            }
            className="flex items-center gap-2 border border-white/20 bg-white/5 px-3.5 py-2 font-zh text-xs font-bold text-white/90 transition hover:border-[#00D8FF] hover:text-[#00D8FF] cursor-pointer disabled:opacity-40"
          >
            <CameraSnapIcon size={15} />
            <span>导出当前帧高清剧照 (PNG)</span>
          </button>

          <div className="flex items-center gap-2.5">
            {isRecording ? (
              <button
                type="button"
                onClick={handleCancel}
                className="border border-[#FF1F7A] bg-[#FF1F7A]/20 px-5 py-2 font-zh text-sm font-black text-[#FF1F7A] transition hover:bg-[#FF1F7A] hover:text-white cursor-pointer"
              >
                停止并取消录制
              </button>
            ) : (
              <button
                type="button"
                onClick={handleStartExport}
                className="flex items-center gap-2 bg-gradient-to-r from-[#00D8FF] to-[#FF1F7A] px-6 py-2.5 font-zh text-sm font-black text-white shadow-[0_0_24px_rgba(0,216,255,0.35)] transition hover:brightness-110 cursor-pointer"
              >
                <ExportVideoIcon size={16} />
                <span>
                  开始导出 {supported.ext.toUpperCase()}（{Math.round(endSec - startSec)}秒）
                </span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
