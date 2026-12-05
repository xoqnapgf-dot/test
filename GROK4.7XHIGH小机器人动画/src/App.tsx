import { useEffect, useRef, useState } from "react";
import baseUrl from "./assets/plates/base.jpg";
import animeUrl from "./assets/plates/anime.jpg";
import clayUrl from "./assets/plates/clay.jpg";
import medievalUrl from "./assets/plates/medieval.jpg";
import brickUrl from "./assets/plates/brick.jpg";
import waterUrl from "./assets/plates/water.jpg";
import sketchUrl from "./assets/plates/sketch.jpg";
import benchUrl from "./assets/plates/bench.jpg";
import { FRAMES, FPS } from "./film/timeline";
import { renderFrame, renderLineup, type Plates } from "./render/scene";
import { renderScore } from "./audio/score";

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(src));
    img.src = src;
  });
}

export default function App() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const platesRef = useRef<Plates | null>(null);
  const [ready, setReady] = useState(false);
  const [sound, setSound] = useState(false);
  const [paused, setPaused] = useState(false);
  const soundRef = useRef(false);
  const pausedRef = useRef(false);
  const audioRef = useRef<AudioBuffer | null>(null);
  const ctxRef = useRef<AudioContext | null>(null);
  const sourceRef = useRef<AudioBufferSourceNode | null>(null);
  const playStartRef = useRef(0);
  const offsetRef = useRef(0);
  const frameRef = useRef(0);
  const accRef = useRef(0);
  const lastRef = useRef(0);

  useEffect(() => {
    let dead = false;
    Promise.all([
      loadImage(baseUrl),
      loadImage(animeUrl),
      loadImage(clayUrl),
      loadImage(medievalUrl),
      loadImage(brickUrl),
      loadImage(waterUrl),
      loadImage(sketchUrl),
      loadImage(benchUrl),
      document.fonts.ready,
    ]).then(([base, anime, clay, medieval, brick, water, sketch, bench]) => {
      if (dead) return;
      platesRef.current = { base, anime, clay, medieval, brick, water, sketch, bench };
      setReady(true);
    });
    return () => {
      dead = true;
    };
  }, []);

  useEffect(() => {
    if (!ready) return;
    const canvas = canvasRef.current;
    const plates = platesRef.current;
    if (!canvas || !plates) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    canvas.width = 1920;
    canvas.height = 1080;

    const lineup = window.location.hash === "#lineup";
    if (lineup) {
      renderLineup(ctx);
      return;
    }

    let raf = 0;
    lastRef.current = performance.now();
    const loop = (now: number) => {
      const audio = ctxRef.current;
      const seek = (window as unknown as { __pipSeek?: number }).__pipSeek;
      const audioOn = !pausedRef.current && soundRef.current && audio && audio.state === "running";
      let frame = frameRef.current;
      if (typeof seek === "number") {
        frame = ((seek % FRAMES) + FRAMES) % FRAMES;
      } else if (audioOn && audio) {
        const t = (audio.currentTime - playStartRef.current + offsetRef.current) % (FRAMES / FPS);
        frame = Math.floor(t * FPS) % FRAMES;
        accRef.current = (frame / FPS) * 1000;
      } else if (!pausedRef.current) {
        accRef.current += now - lastRef.current;
        frame = Math.floor((accRef.current / 1000) * FPS) % FRAMES;
      }
      lastRef.current = now;
      frameRef.current = frame;
      renderFrame(ctx, frame, plates);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [ready]);

  async function enableSound() {
    if (soundRef.current) {
      stopAudio();
      soundRef.current = false;
      setSound(false);
      return;
    }
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!ctxRef.current) ctxRef.current = new AudioCtx();
    const actx = ctxRef.current;
    if (actx.state === "suspended") await actx.resume();
    if (!audioRef.current) audioRef.current = await renderScore();
    startAudio(frameRef.current / FPS);
    soundRef.current = true;
    setSound(true);
  }

  function startAudio(offset: number) {
    const actx = ctxRef.current;
    const buffer = audioRef.current;
    if (!actx || !buffer) return;
    sourceRef.current?.stop();
    const src = actx.createBufferSource();
    src.buffer = buffer;
    src.loop = true;
    src.connect(actx.destination);
    const off = ((offset % (FRAMES / FPS)) + FRAMES / FPS) % (FRAMES / FPS);
    src.start(0, off);
    sourceRef.current = src;
    playStartRef.current = actx.currentTime;
    offsetRef.current = off;
  }

  function stopAudio() {
    const actx = ctxRef.current;
    if (actx && sourceRef.current) {
      const played = actx.currentTime - playStartRef.current;
      offsetRef.current = (offsetRef.current + played) % (FRAMES / FPS);
      frameRef.current = Math.floor(offsetRef.current * FPS) % FRAMES;
      try {
        sourceRef.current.stop();
      } catch {
        /* already stopped */
      }
      sourceRef.current = null;
    }
  }

  function togglePause() {
    if (window.location.hash === "#lineup") return;
    const next = !pausedRef.current;
    pausedRef.current = next;
    setPaused(next);
    if (next) {
      stopAudio();
    } else if (soundRef.current) {
      startAudio(offsetRef.current);
    }
  }

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.code === "Space") {
        e.preventDefault();
        togglePause();
      }
      if (e.key === "m" || e.key === "M") void enableSound();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  return (
    <div className="stage">
      <p className="sr">
        Pip, a tiny scrap-built robot, rolls through a world that keeps regenerating. A floating prompt box
        restyles his life until he climbs onto it and types let me out. The camera pulls back: his universe is a
        video on a phone, watched by another Pip, who is about to be prompted too.
      </p>
      <canvas
        ref={canvasRef}
        width={1920}
        height={1080}
        onClick={togglePause}
        aria-label="Pip, a 50 second animated short"
      />
      {!ready && <div className="loading">warming the visor</div>}
      <button className="sound" onClick={() => void enableSound()} type="button">
        {sound ? "sound on" : "sound"}
      </button>
      {paused && <div className="paused">paused</div>}
    </div>
  );
}
