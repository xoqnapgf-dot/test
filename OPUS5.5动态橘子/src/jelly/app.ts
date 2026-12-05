import { buildRenderMesh, buildSimMesh, embed } from './mesh';
import { SoftBody, STEP_DT } from './sim';
import { Renderer, type Look } from './renderer';
import { add, dot, hexToLinear, len, scale, sub, type V3 } from './math';

type Variety = { key: string; name: string; latin: string; flesh: string; pith: string; rind: string; density: number };

export const VARIETIES: Variety[] = [
  { key: 'orange', name: 'Orange', latin: 'Citrus × sinensis', flesh: '#F79A22', pith: '#FBEAD2', rind: '#F07C14', density: 1.2 },
  { key: 'blood', name: 'Blood Orange', latin: "Citrus × sinensis 'Moro'", flesh: '#B8172E', pith: '#F5DACB', rind: '#DD5F2A', density: 1.3 },
  { key: 'lemon', name: 'Lemon', latin: 'Citrus × limon', flesh: '#F3DD45', pith: '#FBF6DC', rind: '#ECCB16', density: 1.0 },
];

const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;

function showFallback(detail?: string) {
  const fb = $('fallback');
  fb.hidden = false;
  document.body.classList.add('no-gpu');
  if (detail) $('fallback-detail').textContent = detail;
}

export async function start() {
  const canvas = $<HTMLCanvasElement>('gl');
  if (!('gpu' in navigator) || !navigator.gpu) { showFallback(); return; }
  let adapter: GPUAdapter | null = null;
  try { adapter = await navigator.gpu.requestAdapter({ powerPreference: 'high-performance' }); } catch { adapter = null; }
  if (!adapter) { showFallback('No compatible GPU adapter was found.'); return; }
  let device: GPUDevice;
  try { device = await adapter.requestDevice(); } catch (e) { showFallback('Could not create a WebGPU device.'); return; }
  const ctx = canvas.getContext('webgpu');
  if (!ctx) { showFallback('Could not get a WebGPU canvas context.'); return; }
  const format = navigator.gpu.getPreferredCanvasFormat();
  ctx.configure({ device, format, alphaMode: 'opaque' });
  device.addEventListener('uncapturederror', (ev) => {
    console.error('WebGPU error:', (ev as GPUUncapturedErrorEvent).error.message);
  });
  device.lost.then((info) => { if (info.reason !== 'destroyed') showFallback('The GPU device was lost. Reload the page to try again.'); });

  // ---------------------------------------------------------------- setup
  const simMesh = buildSimMesh();
  const renderMesh = buildRenderMesh();
  const emb = embed(simMesh, renderMesh.rest);
  const sim = new SoftBody(simMesh);
  const renderer = new Renderer(device, ctx, format, simMesh, renderMesh, emb);

  const state = {
    paused: false,
    debug: false,
    variety: 0,
    look: lookOf(VARIETIES[0]),
    lookTarget: lookOf(VARIETIES[0]),
    grabbing: false,
    pointerId: -1,
    pointer: [0, 0] as [number, number],
    grabOrigin: [0, 0, 0] as V3,
    grabNormal: [0, 0, 1] as V3,
    time: 0,
    hold: false,
  };

  function lookOf(v: Variety): Look {
    return { flesh: hexToLinear(v.flesh), pith: hexToLinear(v.pith), rind: hexToLinear(v.rind), density: v.density };
  }

  // ---------------------------------------------------------------- UI
  const firm = $<HTMLInputElement>('firmness');
  const damp = $<HTMLInputElement>('damping');
  const firmOut = $('firmness-out');
  const dampOut = $('damping-out');
  const pauseBtn = $<HTMLButtonElement>('btn-pause');
  const meshBtn = $<HTMLButtonElement>('btn-mesh');
  const caption = $('caption-name');
  const captionLatin = $('caption-latin');
  const stats = $('stats');

  const applyFirm = () => {
    const f = Number(firm.value) / 100;
    sim.setFirmness(f);
    firmOut.textContent = `${Math.round(f * 100)}`;
    $('firmness-alpha').textContent = `α ${sim.edgeCompliance.toExponential(1)}`;
    firm.style.setProperty('--fill', `${f * 100}%`);
  };
  const applyDamp = () => {
    const d = Number(damp.value) / 100;
    sim.setDamping(d);
    dampOut.textContent = `${Math.round(d * 100)}`;
    $('damping-k').textContent = `k ${sim.edgeDamping.toFixed(3)}`;
    damp.style.setProperty('--fill', `${d * 100}%`);
  };
  firm.addEventListener('input', applyFirm);
  damp.addEventListener('input', applyDamp);
  applyFirm(); applyDamp();

  const swatches = Array.from(document.querySelectorAll<HTMLButtonElement>('.swatch'));
  const setVariety = (i: number) => {
    state.variety = i;
    state.lookTarget = lookOf(VARIETIES[i]);
    swatches.forEach((s, k) => { s.setAttribute('aria-checked', String(k === i)); s.classList.toggle('active', k === i); });
    caption.textContent = VARIETIES[i].name;
    captionLatin.textContent = VARIETIES[i].latin;
    document.documentElement.style.setProperty('--accent', VARIETIES[i].rind);
  };
  swatches.forEach((s, i) => s.addEventListener('click', () => setVariety(i)));
  setVariety(0);

  const setPaused = (p: boolean) => {
    state.paused = p;
    pauseBtn.textContent = p ? 'Resume' : 'Pause';
    pauseBtn.setAttribute('aria-pressed', String(p));
    document.body.classList.toggle('paused', p);
  };
  const nudge = () => { if (state.paused) setPaused(false); sim.nudge(); };
  const reset = () => { state.grabbing = false; sim.reset(0.18); };
  const toggleMesh = () => { state.debug = !state.debug; meshBtn.setAttribute('aria-pressed', String(state.debug)); };
  $('btn-nudge').addEventListener('click', nudge);
  $('btn-reset').addEventListener('click', reset);
  pauseBtn.addEventListener('click', () => setPaused(!state.paused));
  meshBtn.addEventListener('click', toggleMesh);

  window.addEventListener('keydown', (e) => {
    const tag = (e.target as HTMLElement)?.tagName;
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.code === 'Space') {
      if (tag === 'BUTTON') return; // let buttons keep native Space behaviour
      e.preventDefault(); setPaused(!state.paused);
    } else if (e.key === 'n' || e.key === 'N') nudge();
    else if (e.key === 'r' || e.key === 'R') reset();
    else if (e.key === 'm' || e.key === 'M') toggleMesh();
  });

  // ---------------------------------------------------------------- input
  const cssPos = (e: PointerEvent): [number, number] => {
    const r = canvas.getBoundingClientRect();
    return [e.clientX - r.left, e.clientY - r.top];
  };
  const rayAt = (p: [number, number]) => {
    const r = canvas.getBoundingClientRect();
    return renderer.ray(p[0], p[1], r.width, r.height);
  };
  canvas.addEventListener('pointerdown', (e) => {
    if (state.grabbing) return;
    const p = cssPos(e);
    const { o, d } = rayAt(p);
    const hit = renderer.pick(o, d);
    if (!hit) return;
    e.preventDefault();
    state.grabbing = true;
    state.pointerId = e.pointerId;
    state.pointer = p;
    state.grabOrigin = hit;
    state.grabNormal = scale(renderer.camFwd, -1);
    sim.beginGrab(hit);
    canvas.setPointerCapture(e.pointerId);
    document.body.classList.add('grabbing');
    document.body.classList.add('touched');
  });
  let hoverQueued = false;
  canvas.addEventListener('pointermove', (e) => {
    if (state.grabbing && e.pointerId === state.pointerId) { state.pointer = cssPos(e); return; }
    if (e.pointerType !== 'mouse' || hoverQueued) return;
    hoverQueued = true;
    const p = cssPos(e);
    requestAnimationFrame(() => {
      hoverQueued = false;
      const { o, d } = rayAt(p);
      canvas.classList.toggle('can-grab', !!renderer.pick(o, d));
    });
  });
  const release = (e: PointerEvent) => {
    if (!state.grabbing || e.pointerId !== state.pointerId) return;
    state.grabbing = false;
    sim.endGrab();
    document.body.classList.remove('grabbing');
    try { canvas.releasePointerCapture(e.pointerId); } catch { /* ignore */ }
  };
  canvas.addEventListener('pointerup', release);
  canvas.addEventListener('pointercancel', release);
  canvas.addEventListener('lostpointercapture', (e) => release(e));

  /** Bounded reach: the drag target saturates smoothly (tanh) around the grab origin. */
  const MAX_REACH = 1.3;
  const updateGrabTarget = () => {
    if (!state.grabbing) return;
    const { o, d } = rayAt(state.pointer);
    const n = state.grabNormal;
    const den = dot(d, n);
    if (Math.abs(den) < 1e-5) return;
    const t = dot(sub(state.grabOrigin, o), n) / den;
    if (t <= 0) return;
    const P = add(o, scale(d, t));
    const D = sub(P, state.grabOrigin);
    const L = len(D);
    const Lc = L > 1e-6 ? MAX_REACH * Math.tanh(L / MAX_REACH) : 0;
    const target = L > 1e-6 ? add(state.grabOrigin, scale(D, Lc / L)) : state.grabOrigin;
    sim.setGrabTarget([target[0], target[1], target[2]]);
  };

  // ---------------------------------------------------------------- layout
  const panel = $('panel');
  const masthead = $('masthead');
  const resize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const cw = canvas.clientWidth, ch = canvas.clientHeight;
    let w = cw * dpr, h = ch * dpr;
    const maxPx = 2560 * 1600;
    if (w * h > maxPx) { const k = Math.sqrt(maxPx / (w * h)); w *= k; h *= k; }
    canvas.width = Math.floor(w); canvas.height = Math.floor(h);
    renderer.resize(canvas.width, canvas.height);
    // lens shift so the slice sits in the free area beside / above the UI
    const pr = panel.getBoundingClientRect();
    const mr = masthead.getBoundingClientRect();
    const mobile = cw < 760;
    if (mobile) {
      const panelH = Math.max(0, ch - pr.top);
      const topH = Math.max(0, mr.bottom);
      renderer.shift = [0, Math.min(0.6, (panelH - topH * 0.6) / ch)];
    } else {
      const panelW = Math.max(0, cw - pr.left);
      renderer.shift = [-Math.min(0.5, (panelW * 0.85) / cw), 0.04];
    }
    renderer.updateCamera();
  };
  window.addEventListener('resize', resize);
  new ResizeObserver(resize).observe(document.body);
  resize();

  // ---------------------------------------------------------------- loop
  let last = performance.now();
  let acc = 0;
  let simTime = 0, simFrames = 0, fpsT = 0, fpsN = 0, fps = 60;
  document.addEventListener('visibilitychange', () => { last = performance.now(); acc = 0; });
  const lerp3 = (a: V3, b: V3, k: number): V3 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];

  const frame = (now: number) => {
    const dt = Math.min((now - last) / 1000, 0.1);
    last = now;
    if (!state.paused) {
      state.time += dt;
      acc += dt;
      let n = 0;
      const t0 = performance.now();
      while (acc >= STEP_DT && n < 3) { updateGrabTarget(); sim.step(); acc -= STEP_DT; n++; }
      if (n === 3) acc = 0;
      if (n > 0) { simTime += (performance.now() - t0) / n; simFrames++; }
      if (simFrames >= 45) {
        const avg = simTime / simFrames;
        if (avg > 9 && sim.substeps > 8) sim.substeps -= 2;
        else if (avg < 4 && sim.substeps < 16) sim.substeps += 2;
        simTime = 0; simFrames = 0;
      }
    }
    const k = 1 - Math.exp(-dt * 7);
    const L = state.look, T = state.lookTarget;
    state.look = { flesh: lerp3(L.flesh, T.flesh, k), pith: lerp3(L.pith, T.pith, k), rind: lerp3(L.rind, T.rind, k), density: L.density + (T.density - L.density) * k };
    renderer.updateMesh(sim.x);
    if (!state.hold) renderer.render(state.look, state.time, state.debug, 1.08);
    fpsT += dt; fpsN++;
    if (fpsT > 0.5) { fps = fpsN / fpsT; fpsT = 0; fpsN = 0; stats.textContent = `${simMesh.n} nodes · ${simMesh.nt} tets · ${sim.substeps} substeps · ${Math.round(fps)} fps`; }
    requestAnimationFrame(frame);
  };
  document.body.classList.add('ready');
  requestAnimationFrame(frame);
  (window as unknown as { __jelly: unknown }).__jelly = {
    sim, renderer, state,
    // verification helper: returns a PNG data URL of the current frame
    snapshot: async () => {
      state.hold = true;
      await device.queue.onSubmittedWorkDone();
      const { w, h, data, bgra } = await renderer.capture(state.look, state.time, state.debug);
      if (bgra) for (let i = 0; i < data.length; i += 4) { const t = data[i]; data[i] = data[i + 2]; data[i + 2] = t; }
      const c = document.createElement('canvas'); c.width = w; c.height = h;
      const g = c.getContext('2d')!; const img = g.createImageData(w, h); img.data.set(data); g.putImageData(img, 0, 0);
      state.hold = false;
      return c.toDataURL('image/png');
    },
  };
}
