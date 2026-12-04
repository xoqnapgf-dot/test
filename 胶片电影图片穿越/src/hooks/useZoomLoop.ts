import { useCallback, useEffect, useRef, useState } from "react";
import { loadAllAssets, type LoadedImages } from "../scene/assets";
import { DEFAULT_TOGGLES, ZoomRenderer, type LayerToggles } from "../scene/renderer";
import { LOOP_SEC, STAGES, stageAt } from "../scene/stages";
import { MusicEngine } from "../audio/music";

export const CANVAS_W = 1920;
export const CANVAS_H = 1080;

export type ExportState =
  | { status: "idle" }
  | { status: "recording"; progress: number }
  | { status: "done"; url: string; mime: string; sizeMB: number }
  | { status: "error"; message: string };

export function useZoomLoop() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const rendererRef = useRef<ZoomRenderer | null>(null);
  const musicRef = useRef<MusicEngine | null>(null);
  const rafRef = useRef<number | null>(null);
  const scrubRef = useRef<number | null>(null); // manual preview time while dragging timeline
  const togglesRef = useRef<LayerToggles>(DEFAULT_TOGGLES);

  const [ready, setReady] = useState(false);
  const [loadProgress, setLoadProgress] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [progress, setProgress] = useState(0); // 0..1 across the 20s loop
  const [currentStageIndex, setCurrentStageIndex] = useState(0);
  const [toggles, setToggles] = useState<LayerToggles>(DEFAULT_TOGGLES);
  const [volume, setVolumeState] = useState(0.85);
  const [exportState, setExportState] = useState<ExportState>({ status: "idle" });

  useEffect(() => {
    togglesRef.current = toggles;
  }, [toggles]);

  // Load assets + build renderer + music engine once the canvas exists.
  useEffect(() => {
    let cancelled = false;
    (async () => {
      const images: LoadedImages = await loadAllAssets((loaded, total) => {
        if (!cancelled) setLoadProgress(loaded / total);
      });
      if (cancelled || !canvasRef.current) return;
      canvasRef.current.width = CANVAS_W;
      canvasRef.current.height = CANVAS_H;
      rendererRef.current = new ZoomRenderer(canvasRef.current, images);
      musicRef.current = new MusicEngine();
      musicRef.current.setVolume(volume);
      // paint a nice poster frame before playback starts
      rendererRef.current.draw(1.1, togglesRef.current);
      setReady(true);
    })();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Render loop
  useEffect(() => {
    const loop = () => {
      const renderer = rendererRef.current;
      const music = musicRef.current;
      if (renderer) {
        const t = scrubRef.current != null ? scrubRef.current : music ? music.progressSeconds : 0;
        renderer.draw(t, togglesRef.current);
        const p = (t % LOOP_SEC) / LOOP_SEC;
        setProgress(p);
        setCurrentStageIndex(stageAt(t).stage.index);
      }
      rafRef.current = requestAnimationFrame(loop);
    };
    rafRef.current = requestAnimationFrame(loop);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const play = useCallback(async () => {
    if (!musicRef.current) return;
    scrubRef.current = null;
    await musicRef.current.play();
    setPlaying(true);
  }, []);

  const pause = useCallback(async () => {
    if (!musicRef.current) return;
    await musicRef.current.pause();
    setPlaying(false);
  }, []);

  const togglePlay = useCallback(() => {
    playing ? pause() : play();
  }, [playing, pause, play]);

  const scrub = useCallback((p: number) => {
    scrubRef.current = ((p % 1) + 1) % 1 * LOOP_SEC;
  }, []);

  const commitScrub = useCallback(
    (p: number) => {
      const clamped = ((p % 1) + 1) % 1;
      musicRef.current?.seek(clamped);
      scrubRef.current = null;
      if (!playing) {
        // keep showing the chosen frame while paused
        scrubRef.current = clamped * LOOP_SEC;
      }
    },
    [playing]
  );

  const setVolume = useCallback((v: number) => {
    setVolumeState(v);
    musicRef.current?.setVolume(v);
  }, []);

  const setToggle = useCallback((key: keyof LayerToggles, value: boolean) => {
    setToggles((prev) => ({ ...prev, [key]: value }));
  }, []);

  const exportLoop = useCallback(async () => {
    const canvas = canvasRef.current;
    const music = musicRef.current;
    if (!canvas || !music) return;
    try {
      setExportState({ status: "recording", progress: 0 });
      music.seek(0);
      scrubRef.current = null;
      await music.play();
      setPlaying(true);

      const canvasStream = (canvas as HTMLCanvasElement & { captureStream: (fps?: number) => MediaStream }).captureStream(30);
      const audioTracks = music.recordStream.getAudioTracks();
      const combined = new MediaStream([...canvasStream.getVideoTracks(), ...audioTracks]);

      const candidates = [
        "video/mp4;codecs=avc1.42E01E,mp4a.40.2",
        "video/mp4",
        "video/webm;codecs=vp9,opus",
        "video/webm;codecs=vp8,opus",
        "video/webm",
      ];
      const mime = candidates.find((c) => typeof MediaRecorder !== "undefined" && MediaRecorder.isTypeSupported?.(c)) ?? "video/webm";

      const recorder = new MediaRecorder(combined, { mimeType: mime, videoBitsPerSecond: 4_500_000 });
      const chunks: BlobPart[] = [];
      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunks.push(e.data);
      };

      const startedAt = performance.now();
      const progressTimer = window.setInterval(() => {
        const elapsed = (performance.now() - startedAt) / 1000;
        setExportState({ status: "recording", progress: Math.min(1, elapsed / LOOP_SEC) });
      }, 100);

      const stopped = new Promise<void>((resolve) => {
        recorder.onstop = () => resolve();
      });

      recorder.start();
      await new Promise((r) => setTimeout(r, LOOP_SEC * 1000));
      recorder.stop();
      await stopped;
      window.clearInterval(progressTimer);

      const blob = new Blob(chunks, { type: mime.split(";")[0] });
      const url = URL.createObjectURL(blob);
      setExportState({ status: "done", url, mime, sizeMB: blob.size / (1024 * 1024) });
    } catch (err) {
      setExportState({ status: "error", message: err instanceof Error ? err.message : String(err) });
    }
  }, []);

  return {
    canvasRef,
    ready,
    loadProgress,
    playing,
    progress,
    currentStageIndex,
    stages: STAGES,
    toggles,
    setToggle,
    volume,
    setVolume,
    play,
    pause,
    togglePlay,
    scrub,
    commitScrub,
    exportLoop,
    exportState,
  };
}
