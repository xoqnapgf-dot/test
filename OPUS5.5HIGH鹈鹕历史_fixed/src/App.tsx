import { useCallback, useEffect, useRef, useState } from 'react';
import p5 from 'p5';
import { renderAt } from './main/director';
import { TOTAL, META, sceneStart, sectionLabel, INTRO, OUTRO_START, BAR } from './beat/timeline';
import { loadFonts } from './fonts/loadFonts';
import { warmTextures } from './kit/textures';
import { warmThumbs } from './main/outro';
import { loadBust } from './scenes/s18_vapor';
import { renderSoundtrack, encodeWav, LivePlayer, type MixResult } from './audio/mix';

const params = new URLSearchParams(location.search);
const RENDER_MODE = params.has('render');

const fmt = (t: number) => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}.${String(Math.floor((t % 1) * 10))}`;
const MARKS = [0, ...META.map((_, i) => sceneStart(i)), OUTRO_START];
const MARK_COLORS = ['#c9b38a', '#b8642a', '#e2b54a', '#888', '#3a3a3a', '#6b7a5a', '#8aa0a8', '#3f93a8', '#d4af55', '#222', '#f6c47a', '#c8402e', '#2f5fb0', '#e8782a', '#777', '#3cff7a', '#f83800', '#2f62c0', '#ff6ad5', '#ff2a5a', '#5ad8ff', '#c8a860'];

declare global {
  interface Window {
    __pelican?: {
      ready: boolean;
      renderFrame: (t: number) => string;
      setSize: (w: number, h: number) => void;
      wav: () => Promise<string>;
      stats: () => unknown;
    };
  }
}

export default function App() {
  const hostRef = useRef<HTMLDivElement>(null);
  const timeRef = useRef(Number(params.get('t') ?? 0) || 0);
  const playingRef = useRef(false);
  const lastPerf = useRef(0);
  const player = useRef(new LivePlayer());
  const mixRef = useRef<MixResult | null>(null);
  const p5Ref = useRef<p5 | null>(null);
  const [stage, setStage] = useState<'loading' | 'ready' | 'started'>('loading');
  const [progress, setProgress] = useState({ p: 0, label: '装订卷轴' });
  const [now, setNow] = useState(timeRef.current);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(false);
  const [quality, setQuality] = useState<'auto' | '1080'>('auto');
  const [hover, setHover] = useState<{ x: number; t: number } | null>(null);
  const [audioOk, setAudioOk] = useState(true);

  // 加载：字体 → 图片 → 纹理/缩略图预热 → 离线渲染配乐
  useEffect(() => {
    let alive = true;
    (async () => {
      setProgress({ p: 0.02, label: '研墨（字体）' });
      await loadFonts();
      await loadBust();
      setProgress({ p: 0.06, label: '裱纸（纹理）' });
      await new Promise((r) => setTimeout(r, 20));
      warmTextures();
      setProgress({ p: 0.1, label: '临摹二十个时代' });
      await new Promise((r) => setTimeout(r, 20));
      warmThumbs();
      if (!alive) return;
      if (RENDER_MODE) {
        setStage('ready');
        return;
      }
      try {
        const mix = await renderSoundtrack((p, label) => alive && setProgress({ p: 0.15 + p * 0.85, label: `谱曲 · 第 ${label} 段` }));
        mixRef.current = mix;
        player.current.setMix(mix);
        (window as unknown as { __audioStats: unknown }).__audioStats = mix.stats;
      } catch (e) {
        console.warn('audio failed', e);
        setAudioOk(false);
      }
      if (alive) setStage('ready');
    })();
    return () => {
      alive = false;
    };
  }, []);

  // p5 主循环（画面是时间 t 的纯函数）
  useEffect(() => {
    if (stage === 'loading' || !hostRef.current) return;
    const host = hostRef.current;
    const sketch = (p: p5) => {
      const size = () => {
        const r = host.getBoundingClientRect();
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        let w = quality === '1080' || RENDER_MODE ? 1920 : Math.round(Math.min(1280, Math.max(640, r.width * dpr)));
        if (RENDER_MODE) w = 1920;
        return [w, Math.round((w * 9) / 16)];
      };
      p.setup = () => {
        const [w, h] = size();
        const c = p.createCanvas(w, h);
        c.elt.style.width = '100%';
        c.elt.style.height = '100%';
        p.pixelDensity(1);
        p.frameRate(60);
        if (RENDER_MODE) p.noLoop();
      };
      p.windowResized = () => {
        const [w, h] = size();
        if (w !== p.width) {
          p.resizeCanvas(w, h);
          (p as unknown as { canvas: HTMLCanvasElement }).canvas.style.width = '100%';
          (p as unknown as { canvas: HTMLCanvasElement }).canvas.style.height = '100%';
        }
      };
      p.draw = () => {
        if (playingRef.current) {
          let t: number;
          if (player.current.playing) t = player.current.time();
          else {
            const n = performance.now();
            t = timeRef.current + (n - lastPerf.current) / 1000;
            lastPerf.current = n;
          }
          if (t >= TOTAL) {
            t = TOTAL - 0.001;
            playingRef.current = false;
            player.current.pause();
            setPlaying(false);
          }
          timeRef.current = t;
        }
        renderAt(p.drawingContext as CanvasRenderingContext2D, timeRef.current, p.width, p.height);
        if (p.frameCount % 6 === 0) setNow(timeRef.current);
      };
    };
    const inst = new p5(sketch, host);
    p5Ref.current = inst;
    if (RENDER_MODE) {
      window.__pelican = {
        ready: true,
        renderFrame: (t: number) => {
          const c = (inst as unknown as { canvas: HTMLCanvasElement }).canvas;
          renderAt(c.getContext('2d')!, t, c.width, c.height);
          return c.toDataURL('image/png');
        },
        setSize: (w: number, h: number) => inst.resizeCanvas(w, h),
        wav: async () => {
          const mix = mixRef.current ?? (await renderSoundtrack());
          mixRef.current = mix;
          const blob = encodeWav(mix.L, mix.R);
          const buf = new Uint8Array(await blob.arrayBuffer());
          let s = '';
          for (let i = 0; i < buf.length; i += 0x8000) s += String.fromCharCode(...buf.subarray(i, i + 0x8000));
          return btoa(s);
        },
        stats: () => mixRef.current && { stats: mixRef.current.stats, clipped: mixRef.current.clipped },
      };
    }
    return () => {
      inst.remove();
      p5Ref.current = null;
    };
  }, [stage, quality]);

  const play = useCallback(() => {
    if (timeRef.current >= TOTAL - 0.05) timeRef.current = 0;
    playingRef.current = true;
    lastPerf.current = performance.now();
    if (mixRef.current && !player.current.play(timeRef.current)) setAudioOk(false);
    setPlaying(true);
  }, []);
  const pause = useCallback(() => {
    playingRef.current = false;
    player.current.pause();
    setPlaying(false);
  }, []);
  const seek = useCallback((t: number) => {
    const c = Math.max(0, Math.min(TOTAL - 0.001, t));
    timeRef.current = c;
    lastPerf.current = performance.now();
    player.current.seek(c);
    setNow(c);
  }, []);
  const start = () => {
    setStage('started');
    play();
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (stage !== 'started') return;
      if (e.code === 'Space') {
        e.preventDefault();
        if (playingRef.current) pause();
        else play();
      } else if (e.code === 'ArrowRight') seek(timeRef.current + (e.shiftKey ? 6 : BAR));
      else if (e.code === 'ArrowLeft') seek(timeRef.current - (e.shiftKey ? 6 : BAR));
      else if (e.key === '.') seek(timeRef.current + 1 / 60);
      else if (e.key === ',') seek(timeRef.current - 1 / 60);
      else if (e.key === 'f') toggleFs();
      else if (e.key === 'm') toggleMute();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const toggleMute = () => {
    const m = !muted;
    setMuted(m);
    player.current.setMuted(m);
  };
  const stageRef = useRef<HTMLDivElement>(null);
  const toggleFs = () => {
    if (document.fullscreenElement) document.exitFullscreen();
    else stageRef.current?.requestFullscreen?.();
  };
  const exportWav = () => {
    if (!mixRef.current) return;
    const url = URL.createObjectURL(encodeWav(mixRef.current.L, mixRef.current.R));
    const a = document.createElement('a');
    a.href = url;
    a.download = 'pelican-test-soundtrack.wav';
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
  };
  const exportPng = () => {
    const c = document.createElement('canvas');
    c.width = 1920;
    c.height = 1080;
    renderAt(c.getContext('2d')!, timeRef.current, 1920, 1080);
    const a = document.createElement('a');
    a.href = c.toDataURL('image/png');
    a.download = `pelican-${timeRef.current.toFixed(2)}s.png`;
    a.click();
  };

  const lab = sectionLabel(now);
  const barRef = useRef<HTMLDivElement>(null);
  const tFromEvent = (clientX: number) => {
    const r = barRef.current!.getBoundingClientRect();
    return ((clientX - r.left) / r.width) * TOTAL;
  };
  const dragging = useRef(false);

  return (
    <div className="min-h-screen w-full bg-[#0b0a09] text-[#efe6d2] flex flex-col items-center justify-center select-none" style={{ fontFamily: '"Noto Serif SC", "Songti SC", serif' }}>
      <div ref={stageRef} className="relative w-full max-w-[min(100vw,calc((100vh-132px)*16/9))] bg-black shadow-[0_30px_80px_rgba(0,0,0,0.6)]">
        <div ref={hostRef} className="pelican-host relative w-full aspect-video overflow-hidden bg-black" onClick={() => stage === 'started' && (playing ? pause() : play())} />
        {stage !== 'started' && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-[radial-gradient(ellipse_at_center,rgba(40,30,20,0.55),rgba(5,4,3,0.92))] backdrop-blur-[1px]">
            <div className="text-[clamp(28px,5vw,64px)] font-black tracking-[0.35em] text-[#f3e7cc] drop-shadow">鹈鹕测试</div>
            <div className="mt-2 text-[clamp(11px,1.4vw,16px)] tracking-[0.3em] text-[#c9b38a] italic" style={{ fontFamily: '"Cormorant Garamond", serif' }}>
              THE PELICAN TEST · A BRIEF HISTORY OF PELICANS ON BICYCLES
            </div>
            <div className="mt-6 text-[clamp(12px,1.5vw,17px)] text-[#d8ccb0]">人类自古以来就痴迷于画鹈鹕骑自行车。</div>
            {stage === 'loading' ? (
              <div className="mt-8 w-[min(420px,70%)]">
                <div className="h-[3px] w-full bg-[#3a3228] overflow-hidden rounded">
                  <div className="h-full bg-[#c9a35a] transition-all duration-200" style={{ width: `${Math.round(progress.p * 100)}%` }} />
                </div>
                <div className="mt-3 text-center text-xs tracking-[0.2em] text-[#a8987a]">{progress.label} · {Math.round(progress.p * 100)}%</div>
              </div>
            ) : (
              <button onClick={start} className="mt-8 px-8 py-3 border border-[#c9a35a] text-[#f3e7cc] tracking-[0.4em] text-sm hover:bg-[#c9a35a] hover:text-black transition-colors">
                ▶ 开始放映
              </button>
            )}
            <div className="absolute bottom-4 text-[11px] text-[#7d705a] tracking-widest">约 2:17 · 20 个时代 · 全部画面与声音由代码实时生成 · 建议开启声音</div>
          </div>
        )}
      </div>
      {/* 控制条 */}
      <div className="w-full max-w-[min(100vw,calc((100vh-132px)*16/9))] px-3 sm:px-4 pt-3 pb-3 flex flex-col gap-2">
        <div
          ref={barRef}
          className="relative h-5 cursor-pointer group"
          onPointerDown={(e) => {
            if (stage !== 'started') return;
            dragging.current = true;
            (e.target as HTMLElement).setPointerCapture(e.pointerId);
            seek(tFromEvent(e.clientX));
          }}
          onPointerMove={(e) => {
            const r = barRef.current!.getBoundingClientRect();
            setHover({ x: e.clientX - r.left, t: tFromEvent(e.clientX) });
            if (dragging.current) seek(tFromEvent(e.clientX));
          }}
          onPointerUp={() => (dragging.current = false)}
          onPointerLeave={() => setHover(null)}
        >
          <div className="absolute top-1/2 -translate-y-1/2 left-0 right-0 h-[4px] rounded bg-[#2a251e] flex overflow-hidden">
            {MARKS.map((m, i) => {
              const end = i < MARKS.length - 1 ? MARKS[i + 1] : TOTAL;
              return <div key={i} style={{ width: `${((end - m) / TOTAL) * 100}%`, background: MARK_COLORS[i], opacity: 0.35 }} className="h-full border-r border-black/60" />;
            })}
          </div>
          <div className="absolute top-1/2 -translate-y-1/2 left-0 h-[4px] rounded bg-[#e8c98a] pointer-events-none" style={{ width: `${(now / TOTAL) * 100}%` }} />
          <div className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-3 h-3 rounded-full bg-[#f6e3b4] shadow pointer-events-none" style={{ left: `${(now / TOTAL) * 100}%` }} />
          {hover && (
            <div className="absolute -top-8 -translate-x-1/2 whitespace-nowrap text-[11px] px-2 py-1 bg-black/85 border border-[#5a4a32] text-[#efe0c0] pointer-events-none" style={{ left: hover.x }}>
              {sectionLabel(Math.max(0, Math.min(TOTAL - 0.01, hover.t))).no} · {sectionLabel(Math.max(0, Math.min(TOTAL - 0.01, hover.t))).zh} · {fmt(Math.max(0, hover.t))}
            </div>
          )}
        </div>
        <div className="flex items-center gap-3 text-sm">
          <button disabled={stage !== 'started'} onClick={() => (playing ? pause() : play())} className="w-9 h-9 flex items-center justify-center rounded-full border border-[#6a5a40] hover:bg-[#c9a35a] hover:text-black disabled:opacity-40 transition-colors" aria-label="播放/暂停">
            {playing ? '❚❚' : '▶'}
          </button>
          <div className="tabular-nums whitespace-nowrap text-[#c9b38a] text-xs sm:text-sm w-[132px] sm:w-[150px]" style={{ fontFamily: '"JetBrains Mono", monospace' }}>
            {fmt(now)} / {fmt(TOTAL)}
          </div>
          <div className="flex-1 min-w-0 truncate">
            <span className="text-[#e8c98a] font-bold mr-2">{lab.no}</span>
            <span className="font-bold">{lab.zh}</span>
            <span className="ml-2 text-[#9a8a6a] italic hidden sm:inline" style={{ fontFamily: '"Cormorant Garamond", serif' }}>{lab.en}</span>
          </div>
          <div className="hidden md:flex items-center gap-1">
            {[['序', 0], ['01', INTRO], ['10', sceneStart(9)], ['15', sceneStart(14)], ['20', sceneStart(19)], ['终', OUTRO_START]].map(([l, t]) => (
              <button key={String(l)} disabled={stage !== 'started'} onClick={() => seek(Number(t))} className="px-2 py-1 text-[11px] border border-[#3a3228] hover:border-[#c9a35a] disabled:opacity-40">{l}</button>
            ))}
          </div>
          <button onClick={toggleMute} className="px-2 py-1 text-xs border border-[#3a3228] hover:border-[#c9a35a]">{muted ? '静音' : '声音'}</button>
          <button onClick={() => setQuality(quality === 'auto' ? '1080' : 'auto')} className="px-2 py-1 text-xs border border-[#3a3228] hover:border-[#c9a35a] hidden sm:block">{quality === 'auto' ? '自适应' : '1080p'}</button>
          <button onClick={exportPng} disabled={stage === 'loading'} className="px-2 py-1 text-xs border border-[#3a3228] hover:border-[#c9a35a] hidden sm:block disabled:opacity-40">截帧</button>
          <button onClick={exportWav} disabled={!mixRef.current} className="px-2 py-1 text-xs border border-[#3a3228] hover:border-[#c9a35a] hidden lg:block disabled:opacity-40">导出 WAV</button>
          <button onClick={toggleFs} className="px-2 py-1 text-xs border border-[#3a3228] hover:border-[#c9a35a]">全屏</button>
        </div>
        <div className="text-[10px] sm:text-[11px] text-[#6d604a] tracking-wide">
          空格 播放/暂停 · ←/→ 一小节 · Shift+←/→ 一个版块 · , / . 逐帧 · F 全屏 · M 静音{!audioOk && ' · 当前浏览器无法初始化音频，仅播放画面'}
        </div>
      </div>
    </div>
  );
}
