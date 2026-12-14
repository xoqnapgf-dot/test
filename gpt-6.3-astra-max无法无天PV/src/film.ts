import { compose, DURATION, type Frame } from './sequence';
import { loadMaterials, type Materials } from './materials';
import { Transport } from './transport';
import { gpu } from './gpu';
import { canvas2d } from './canvas';
import markUrl from './plates/mark.webp';

interface Bindings {
  screen: HTMLDivElement;
  counter: HTMLSpanElement;
  track: HTMLInputElement;
  tag: HTMLDivElement;
}

interface Renderer {
  draw: (frame: Frame) => void;
  dispose: () => void;
}

export type Film = ReturnType<typeof mountFilm>;

const timecode = (time: number) => `00:${String(Math.floor(time)).padStart(2, '0')}`;
const plates = loadMaterials();

export function mountFilm({ screen, counter, track, tag }: Bindings, play: boolean) {
  const clock = new Transport();
  screen.style.setProperty('--print', `url("${markUrl}")`);
  if (!play) clock.seek(2.25);
  let playing = play;
  let seeking = false;
  let active = false;
  let disposed = false;
  let renderer: Renderer | undefined;
  let canvas = document.createElement('canvas');
  let request = 0;
  let x = 0, y = 0, targetX = 0, targetY = 0;
  let w = 0, h = 0;

  function draw() {
    request = 0;
    if (!renderer || !w || !h || document.hidden) return;
    if (active) {
      x += (targetX - x) * 0.072;
      y += (targetY - y) * 0.072;
    }
    const time = clock.time;
    const frame = compose(w, h, time, x, y);
    renderer.draw(frame);
    const { tag: caption } = frame;
    tag.style.opacity = String(caption.opacity);
    tag.style.transform = `translate3d(${caption.x}px, ${caption.y}px, 0) translate(-50%, -50%) scaleX(${1.09 - caption.opacity * 0.09})`;
    tag.classList.toggle('reversed', frame.red > 0.5);
    if (!seeking) track.value = String(time);
    track.style.setProperty('--played', `${time / DURATION * 100}%`);
    const display = timecode(time);
    if (counter.textContent !== display) {
      counter.textContent = display;
      track.setAttribute('aria-valuetext', `${display} / ${timecode(DURATION)}`);
    }
    if (active) request = requestAnimationFrame(draw);
  }

  function update() {
    active = playing && !seeking && !document.hidden && !!renderer;
    clock.play(active);
    if (!request && renderer) request = requestAnimationFrame(draw);
  }

  function resize() {
    w = screen.clientWidth;
    h = screen.clientHeight;
    if (!w || !h || !renderer) return;
    const scale = Math.min(window.devicePixelRatio, 2.25, Math.sqrt(3_300_000 / (w * h)));
    canvas.width = Math.round(w * scale);
    canvas.height = Math.round(h * scale);
    update();
  }

  function init(materials: Materials) {
    if (disposed) return;
    screen.style.removeProperty('--print');

    function fallback() {
      if (disposed) return;
      renderer?.dispose();
      canvas = document.createElement('canvas');
      renderer = canvas2d(canvas.getContext('2d', { alpha: false })!, materials);
      screen.replaceChildren(canvas);
      resize();
    }

    const gl = canvas.getContext('webgl2', {
      alpha: false, antialias: false, depth: false, stencil: false, failIfMajorPerformanceCaveat: true,
    });
    if (!gl) return fallback();
    // A software rasterizer is much faster scaling the preprinted plates
    // directly than emulating a whole-screen fragment shader on the CPU.
    const info = gl.getExtension('WEBGL_debug_renderer_info');
    if (info && /swiftshader|llvmpipe|software rasterizer/i.test(gl.getParameter(info.UNMASKED_RENDERER_WEBGL))) {
      gl.getExtension('WEBGL_lose_context')?.loseContext();
      return fallback();
    }
    try {
      renderer = gpu(gl, materials);
    } catch (error) {
      console.warn('Using the 2D projection:', error);
      return fallback();
    }
    canvas.addEventListener('webglcontextlost', fallback, { once: true });
    screen.replaceChildren(canvas);
    resize();
  }

  plates.then(init);
  const observer = new ResizeObserver(resize);
  observer.observe(screen);
  document.addEventListener('visibilitychange', update);
  window.addEventListener('resize', resize);
  return {
    play(on: boolean) { playing = on; update(); },
    sound(on: boolean) { return clock.sound(on); },
    scrub(on: boolean) { seeking = on; update(); },
    seek(time: number) { clock.seek(time); update(); },
    skip(delta: number) { clock.seek(clock.time + delta); update(); },
    pan(mx: number, my: number) {
      targetX = mx;
      targetY = my;
    },
    dispose() {
      disposed = true;
      cancelAnimationFrame(request);
      observer.disconnect();
      document.removeEventListener('visibilitychange', update);
      window.removeEventListener('resize', resize);
      renderer?.dispose();
      clock.dispose();
      canvas.remove();
    },
  };
}