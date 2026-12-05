import { BACKFACE_WGSL, BACKGROUND_WGSL, BLIT_WGSL, JELLY_WGSL, LINES_WGSL, POST_WGSL, SHADOW_WGSL } from './shaders';
import type { RenderMesh, SimMesh } from './mesh';
import { invert, lookAt, mul, norm, ortho, perspective, sub, transformPoint, add, scale, type V3, type Mat4 } from './math';

const HDR: GPUTextureFormat = 'rgba16float';
const SHADOW_SIZE = 2048;
const MSAA = 4;
const SB_C: V3 = [0, 4.4, 0.7];

export type Look = { flesh: V3; pith: V3; rind: V3; density: number };

function buildSweep() {
  // Cyclorama paper sweep: floor → quarter cylinder → back wall. Profile in (z, y).
  const prof: { z: number; y: number; nz: number; ny: number }[] = [];
  const zc = -2.6, yc = 3.6, R = 3.6;
  for (let i = 0; i <= 12; i++) { const z = 14 - (14 - zc) * (i / 12); prof.push({ z, y: 0, nz: 0, ny: 1 }); }
  for (let i = 1; i <= 24; i++) {
    const f = (Math.PI / 2) * (i / 24);
    prof.push({ z: zc - R * Math.sin(f), y: yc - R * Math.cos(f), nz: Math.sin(f), ny: Math.cos(f) });
  }
  for (let i = 1; i <= 6; i++) prof.push({ z: zc - R, y: yc + (20 - yc) * (i / 6), nz: 1, ny: 0 });
  const xs: number[] = [];
  for (let i = 0; i <= 16; i++) xs.push(-18 + 36 * (i / 16));
  const pos: number[] = [], idx: number[] = [];
  for (const p of prof) for (const x of xs) pos.push(x, p.y, p.z, 0, p.ny, p.nz);
  const W = xs.length;
  for (let j = 0; j < prof.length - 1; j++) for (let i = 0; i < W - 1; i++) {
    const a = j * W + i, b = a + 1, c = a + W, d = c + 1;
    // facing the camera (+z / +y side)
    idx.push(a, b, d, a, d, c);
  }
  return { vtx: new Float32Array(pos), idx: new Uint32Array(idx) };
}

export class Renderer {
  device: GPUDevice;
  ctx: GPUCanvasContext;
  format: GPUTextureFormat;
  sim: SimMesh;
  mesh: RenderMesh;
  tetOf: Uint32Array;
  bary: Float32Array;

  width = 1; height = 1;
  viewProj: Mat4 = new Float32Array(16);
  invViewProj: Mat4 = new Float32Array(16);
  camPos: V3 = [0, 0, 0];
  camFwd: V3 = [0, 0, -1];
  shift: [number, number] = [0, 0];

  pos: Float32Array<ArrayBuffer>;
  nrm: Float32Array<ArrayBuffer>;
  simPos: Float32Array<ArrayBuffer>;

  private ubuf: GPUBuffer;
  private udata = new Float32Array(80);
  private posBuf: GPUBuffer; private nrmBuf: GPUBuffer; private restBuf: GPUBuffer; private idxBuf: GPUBuffer;
  private sweepBuf: GPUBuffer; private sweepIdx: GPUBuffer; private sweepCount: number;
  private simBuf: GPUBuffer; private edgeBuf: GPUBuffer;
  private shadowTex: GPUTexture;
  private pipes!: Record<string, GPURenderPipeline>;
  private targets: { scene: GPUTexture; back: GPUTexture; backDepth: GPUTexture; msaa: GPUTexture; msaaDepth: GPUTexture; hdr: GPUTexture } | null = null;
  private groups: Record<string, GPUBindGroup> = {};
  private linSamp: GPUSampler; private cmpSamp: GPUSampler;
  private lightVP: Float32Array;
  private lightHalf = 2.5;
  private lightRange = 15;

  constructor(device: GPUDevice, ctx: GPUCanvasContext, format: GPUTextureFormat, sim: SimMesh, mesh: RenderMesh, emb: { tet: Uint32Array; bary: Float32Array }) {
    this.device = device; this.ctx = ctx; this.format = format;
    this.sim = sim; this.mesh = mesh; this.tetOf = emb.tet; this.bary = emb.bary;
    this.pos = new Float32Array(mesh.n * 3);
    this.nrm = new Float32Array(mesh.n * 3);
    this.simPos = new Float32Array(sim.n * 3);

    const mk = (data: ArrayBufferView, usage: number) => {
      const b = device.createBuffer({ size: Math.ceil(data.byteLength / 4) * 4, usage: usage | GPUBufferUsage.COPY_DST });
      device.queue.writeBuffer(b, 0, data.buffer, data.byteOffset, data.byteLength);
      return b;
    };
    this.ubuf = device.createBuffer({ size: this.udata.byteLength, usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST });
    this.posBuf = mk(this.pos, GPUBufferUsage.VERTEX);
    this.nrmBuf = mk(this.nrm, GPUBufferUsage.VERTEX);
    this.restBuf = mk(mesh.rest, GPUBufferUsage.VERTEX);
    this.idxBuf = mk(mesh.index, GPUBufferUsage.INDEX);
    const sw = buildSweep();
    this.sweepBuf = mk(sw.vtx, GPUBufferUsage.VERTEX);
    this.sweepIdx = mk(sw.idx, GPUBufferUsage.INDEX);
    this.sweepCount = sw.idx.length;
    this.simBuf = mk(this.simPos, GPUBufferUsage.VERTEX);
    this.edgeBuf = mk(sim.edges, GPUBufferUsage.INDEX);

    this.shadowTex = device.createTexture({ size: [SHADOW_SIZE, SHADOW_SIZE], format: 'depth32float', usage: GPUTextureUsage.RENDER_ATTACHMENT | GPUTextureUsage.TEXTURE_BINDING });
    this.linSamp = device.createSampler({ magFilter: 'linear', minFilter: 'linear', addressModeU: 'clamp-to-edge', addressModeV: 'clamp-to-edge' });
    this.cmpSamp = device.createSampler({ compare: 'less-equal', magFilter: 'linear', minFilter: 'linear', addressModeU: 'clamp-to-edge', addressModeV: 'clamp-to-edge' });

    // key-light shadow camera (orthographic, from the overhead softbox)
    const target: V3 = [0, 0.45, 0];
    const dir = norm(sub(SB_C, target));
    const eye = add(target, scale(dir, 8));
    const lv = lookAt(eye, target, [0, 0, -1]);
    const lp = ortho(-this.lightHalf, this.lightHalf, -this.lightHalf, this.lightHalf, 1, 1 + this.lightRange);
    this.lightVP = mul(lp, lv);

    this.createPipelines();
  }

  private createPipelines() {
    const d = this.device;
    const mod = (code: string, label: string) => d.createShaderModule({ code, label });
    const jellyBuffers: GPUVertexBufferLayout[] = [
      { arrayStride: 12, attributes: [{ shaderLocation: 0, offset: 0, format: 'float32x3' }] },
      { arrayStride: 12, attributes: [{ shaderLocation: 1, offset: 0, format: 'float32x3' }] },
      { arrayStride: 12, attributes: [{ shaderLocation: 2, offset: 0, format: 'float32x3' }] },
    ];
    const shadowM = mod(SHADOW_WGSL, 'shadow');
    const bgM = mod(BACKGROUND_WGSL, 'background');
    const backM = mod(BACKFACE_WGSL, 'backface');
    const jellyM = mod(JELLY_WGSL, 'jelly');
    const blitM = mod(BLIT_WGSL, 'blit');
    const lineM = mod(LINES_WGSL, 'lines');
    const postM = mod(POST_WGSL, 'post');
    const msaa = { count: MSAA };
    const mainDepth: GPUDepthStencilState = { format: 'depth24plus', depthWriteEnabled: true, depthCompare: 'less' };
    this.pipes = {
      shadow: d.createRenderPipeline({
        layout: 'auto',
        vertex: { module: shadowM, entryPoint: 'vs', buffers: [jellyBuffers[0]] },
        primitive: { topology: 'triangle-list', cullMode: 'none' },
        depthStencil: { format: 'depth32float', depthWriteEnabled: true, depthCompare: 'less', depthBias: 2, depthBiasSlopeScale: 2.0 },
      }),
      bg: d.createRenderPipeline({
        layout: 'auto',
        vertex: { module: bgM, entryPoint: 'vs', buffers: [{ arrayStride: 24, attributes: [{ shaderLocation: 0, offset: 0, format: 'float32x3' }, { shaderLocation: 1, offset: 12, format: 'float32x3' }] }] },
        fragment: { module: bgM, entryPoint: 'fs', targets: [{ format: HDR }] },
        primitive: { topology: 'triangle-list', cullMode: 'none' },
      }),
      back: d.createRenderPipeline({
        layout: 'auto',
        vertex: { module: backM, entryPoint: 'vs', buffers: jellyBuffers },
        fragment: { module: backM, entryPoint: 'fs', targets: [{ format: 'rgba16float' }] },
        primitive: { topology: 'triangle-list', cullMode: 'front' },
        depthStencil: { format: 'depth32float', depthWriteEnabled: true, depthCompare: 'greater' },
      }),
      blit: d.createRenderPipeline({
        layout: 'auto',
        vertex: { module: blitM, entryPoint: 'vs' },
        fragment: { module: blitM, entryPoint: 'fs', targets: [{ format: HDR }] },
        primitive: { topology: 'triangle-list' },
        depthStencil: { format: 'depth24plus', depthWriteEnabled: false, depthCompare: 'always' },
        multisample: msaa,
      }),
      jelly: d.createRenderPipeline({
        layout: 'auto',
        vertex: { module: jellyM, entryPoint: 'vs', buffers: jellyBuffers },
        fragment: { module: jellyM, entryPoint: 'fs', targets: [{ format: HDR }] },
        primitive: { topology: 'triangle-list', cullMode: 'back' },
        depthStencil: mainDepth,
        multisample: msaa,
      }),
      lines: d.createRenderPipeline({
        layout: 'auto',
        vertex: { module: lineM, entryPoint: 'vs', buffers: [jellyBuffers[0]] },
        fragment: {
          module: lineM, entryPoint: 'fs',
          targets: [{ format: HDR, blend: { color: { srcFactor: 'src-alpha', dstFactor: 'one-minus-src-alpha', operation: 'add' }, alpha: { srcFactor: 'one', dstFactor: 'one-minus-src-alpha', operation: 'add' } } }],
        },
        primitive: { topology: 'line-list' },
        depthStencil: { format: 'depth24plus', depthWriteEnabled: false, depthCompare: 'always' },
        multisample: msaa,
      }),
      post: d.createRenderPipeline({
        layout: 'auto',
        vertex: { module: postM, entryPoint: 'vs' },
        fragment: { module: postM, entryPoint: 'fs', targets: [{ format: this.format }] },
        primitive: { topology: 'triangle-list' },
      }),
    };
    const bg = (p: string, entries: GPUBindGroupEntry[]) => d.createBindGroup({ layout: this.pipes[p].getBindGroupLayout(0), entries });
    this.groups.shadow = bg('shadow', [{ binding: 0, resource: { buffer: this.ubuf } }]);
    this.groups.bg = bg('bg', [
      { binding: 0, resource: { buffer: this.ubuf } },
      { binding: 1, resource: this.shadowTex.createView() },
      { binding: 2, resource: this.cmpSamp },
    ]);
    this.groups.back = bg('back', [{ binding: 0, resource: { buffer: this.ubuf } }]);
    this.groups.lines = bg('lines', [{ binding: 0, resource: { buffer: this.ubuf } }]);
  }

  resize(w: number, h: number) {
    w = Math.max(1, Math.floor(w)); h = Math.max(1, Math.floor(h));
    if (this.targets && w === this.width && h === this.height) return;
    this.width = w; this.height = h;
    if (this.targets) Object.values(this.targets).forEach((t) => t.destroy());
    const d = this.device;
    const tex = (format: GPUTextureFormat, usage: number, sampleCount = 1) => d.createTexture({ size: [w, h], format, usage, sampleCount });
    const RA = GPUTextureUsage.RENDER_ATTACHMENT, TB = GPUTextureUsage.TEXTURE_BINDING;
    this.targets = {
      scene: tex(HDR, RA | TB),
      back: tex('rgba16float', RA | TB),
      backDepth: tex('depth32float', RA),
      msaa: tex(HDR, RA, MSAA),
      msaaDepth: tex('depth24plus', RA, MSAA),
      hdr: tex(HDR, RA | TB),
    };
    const t = this.targets;
    this.groups.blit = d.createBindGroup({ layout: this.pipes.blit.getBindGroupLayout(0), entries: [{ binding: 0, resource: t.scene.createView() }] });
    this.groups.jelly = d.createBindGroup({
      layout: this.pipes.jelly.getBindGroupLayout(0),
      entries: [
        { binding: 0, resource: { buffer: this.ubuf } },
        { binding: 1, resource: t.back.createView() },
        { binding: 2, resource: t.scene.createView() },
        { binding: 3, resource: this.linSamp },
      ],
    });
    this.groups.post = d.createBindGroup({
      layout: this.pipes.post.getBindGroupLayout(0),
      entries: [{ binding: 0, resource: t.hdr.createView() }, { binding: 1, resource: { buffer: this.ubuf } }],
    });
  }

  /** Camera: fixed 3/4 studio view; distance adapts to aspect, lens shift keeps the
   *  slice clear of the UI panel. */
  updateCamera() {
    const aspect = this.width / this.height;
    const fov = (30 * Math.PI) / 180;
    const target: V3 = [0, 0.58, 0];
    const dir = norm([0.42, 0.25, 1.0]);
    const halfW = 1.85, halfH = 1.45;
    const tanY = Math.tan(fov / 2);
    const effAspect = aspect * (1 - Math.abs(this.shift[0]));
    const effY = 1 - Math.abs(this.shift[1]);
    let dist = Math.max(halfH / (tanY * effY), halfW / (tanY * effAspect));
    dist = Math.max(dist, 5.4);
    const eye = add(target, scale(dir, dist));
    this.camPos = eye;
    this.camFwd = norm(sub(target, eye));
    const view = lookAt(eye, target, [0, 1, 0]);
    const proj = perspective(fov, aspect, 0.1, 60);
    // lens shift in NDC: clip.xy += shift * clip.w
    const sx = this.shift[0], sy = this.shift[1];
    for (let c = 0; c < 4; c++) { proj[c * 4 + 0] += sx * proj[c * 4 + 3]; proj[c * 4 + 1] += sy * proj[c * 4 + 3]; }
    this.viewProj = mul(proj, view);
    this.invViewProj = invert(this.viewProj);
  }

  /** Embed the render mesh into the simulated tets and rebuild smooth normals. */
  updateMesh(x: Float64Array) {
    const { pos, nrm, tetOf, bary } = this;
    const tets = this.sim.tets;
    const nv = this.mesh.n;
    for (let v = 0; v < nv; v++) {
      const t = tetOf[v];
      const a = tets[4 * t], b = tets[4 * t + 1], c = tets[4 * t + 2], d = tets[4 * t + 3];
      const w0 = bary[4 * v], w1 = bary[4 * v + 1], w2 = bary[4 * v + 2], w3 = bary[4 * v + 3];
      pos[3 * v] = w0 * x[3 * a] + w1 * x[3 * b] + w2 * x[3 * c] + w3 * x[3 * d];
      pos[3 * v + 1] = w0 * x[3 * a + 1] + w1 * x[3 * b + 1] + w2 * x[3 * c + 1] + w3 * x[3 * d + 1];
      pos[3 * v + 2] = w0 * x[3 * a + 2] + w1 * x[3 * b + 2] + w2 * x[3 * c + 2] + w3 * x[3 * d + 2];
    }
    nrm.fill(0);
    const I = this.mesh.index;
    for (let i = 0; i < I.length; i += 3) {
      const a = I[i], b = I[i + 1], c = I[i + 2];
      const ux = pos[3 * b] - pos[3 * a], uy = pos[3 * b + 1] - pos[3 * a + 1], uz = pos[3 * b + 2] - pos[3 * a + 2];
      const vx = pos[3 * c] - pos[3 * a], vy = pos[3 * c + 1] - pos[3 * a + 1], vz = pos[3 * c + 2] - pos[3 * a + 2];
      const nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
      nrm[3 * a] += nx; nrm[3 * a + 1] += ny; nrm[3 * a + 2] += nz;
      nrm[3 * b] += nx; nrm[3 * b + 1] += ny; nrm[3 * b + 2] += nz;
      nrm[3 * c] += nx; nrm[3 * c + 1] += ny; nrm[3 * c + 2] += nz;
    }
    for (let v = 0; v < nv; v++) {
      const l = Math.hypot(nrm[3 * v], nrm[3 * v + 1], nrm[3 * v + 2]) || 1;
      nrm[3 * v] /= l; nrm[3 * v + 1] /= l; nrm[3 * v + 2] /= l;
    }
    for (let i = 0; i < this.simPos.length; i++) this.simPos[i] = x[i];
    const q = this.device.queue;
    q.writeBuffer(this.posBuf, 0, pos);
    q.writeBuffer(this.nrmBuf, 0, nrm);
    q.writeBuffer(this.simBuf, 0, this.simPos);
  }

  /** Ray from canvas pixel (CSS px relative to canvas, given css size). */
  ray(px: number, py: number, cssW: number, cssH: number): { o: V3; d: V3 } {
    const nx = (px / cssW) * 2 - 1, ny = 1 - (py / cssH) * 2;
    const a = transformPoint(this.invViewProj, [nx, ny, 0]);
    const b = transformPoint(this.invViewProj, [nx, ny, 1]);
    const pa: V3 = [a[0] / a[3], a[1] / a[3], a[2] / a[3]];
    const pb: V3 = [b[0] / b[3], b[1] / b[3], b[2] / b[3]];
    return { o: pa, d: norm(sub(pb, pa)) };
  }

  /** Möller–Trumbore against the deformed render mesh. */
  pick(o: V3, d: V3): V3 | null {
    const P = this.pos, I = this.mesh.index;
    let best = Infinity;
    for (let i = 0; i < I.length; i += 3) {
      const a = I[i], b = I[i + 1], c = I[i + 2];
      const e1x = P[3 * b] - P[3 * a], e1y = P[3 * b + 1] - P[3 * a + 1], e1z = P[3 * b + 2] - P[3 * a + 2];
      const e2x = P[3 * c] - P[3 * a], e2y = P[3 * c + 1] - P[3 * a + 1], e2z = P[3 * c + 2] - P[3 * a + 2];
      const px = d[1] * e2z - d[2] * e2y, py = d[2] * e2x - d[0] * e2z, pz = d[0] * e2y - d[1] * e2x;
      const det = e1x * px + e1y * py + e1z * pz;
      if (Math.abs(det) < 1e-12) continue;
      const inv = 1 / det;
      const tx = o[0] - P[3 * a], ty = o[1] - P[3 * a + 1], tz = o[2] - P[3 * a + 2];
      const u = (tx * px + ty * py + tz * pz) * inv;
      if (u < 0 || u > 1) continue;
      const qx = ty * e1z - tz * e1y, qy = tz * e1x - tx * e1z, qz = tx * e1y - ty * e1x;
      const v = (d[0] * qx + d[1] * qy + d[2] * qz) * inv;
      if (v < 0 || u + v > 1) continue;
      const t = (e2x * qx + e2y * qy + e2z * qz) * inv;
      if (t > 0 && t < best) best = t;
    }
    return best < Infinity ? add(o, scale(d, best)) : null;
  }

  /** Debug/verification: render one frame offscreen and return RGBA8 pixels. */
  async capture(look: Look, time: number, debug: boolean): Promise<{ w: number; h: number; data: Uint8Array; bgra: boolean }> {
    const w = this.width, h = this.height;
    const tex = this.device.createTexture({ size: [w, h], format: this.format, usage: GPUTextureUsage.RENDER_ATTACHMENT | GPUTextureUsage.COPY_SRC });
    this.render(look, time, debug, 1.08, tex.createView());
    const bpr = Math.ceil((w * 4) / 256) * 256;
    const buf = this.device.createBuffer({ size: bpr * h, usage: GPUBufferUsage.COPY_DST | GPUBufferUsage.MAP_READ });
    const enc = this.device.createCommandEncoder();
    enc.copyTextureToBuffer({ texture: tex }, { buffer: buf, bytesPerRow: bpr }, [w, h]);
    this.device.queue.submit([enc.finish()]);
    await buf.mapAsync(GPUMapMode.READ);
    const src = new Uint8Array(buf.getMappedRange());
    const out = new Uint8Array(w * h * 4);
    for (let y = 0; y < h; y++) out.set(src.subarray(y * bpr, y * bpr + w * 4), y * w * 4);
    buf.unmap(); buf.destroy(); tex.destroy();
    return { w, h, data: out, bgra: this.format === 'bgra8unorm' };
  }

  render(look: Look, time: number, debug: boolean, exposure = 1.0, outView?: GPUTextureView) {
    if (!this.targets) return;
    const u = this.udata;
    u.set(this.viewProj, 0);
    u.set(this.invViewProj, 16);
    u.set(this.lightVP, 32);
    u.set([...this.camPos, time], 48);
    u.set([...look.flesh, look.density], 52);
    u.set([...look.pith, 1], 56);
    u.set([...look.rind, 1], 60);
    u.set([this.width, this.height, 1 / this.width, 1 / this.height], 64);
    u.set([exposure, debug ? 1 : 0, 0, 0.92], 68);
    const ld = norm(sub(SB_C, [0, 0.45, 0]));
    u.set([...ld, this.lightHalf], 72);
    u.set([SHADOW_SIZE, this.lightRange, 0.55, 0], 76);
    this.device.queue.writeBuffer(this.ubuf, 0, u);

    const t = this.targets;
    const enc = this.device.createCommandEncoder();
    const nIdx = this.mesh.index.length;
    {
      const p = enc.beginRenderPass({ colorAttachments: [], depthStencilAttachment: { view: this.shadowTex.createView(), depthClearValue: 1, depthLoadOp: 'clear', depthStoreOp: 'store' } });
      p.setPipeline(this.pipes.shadow); p.setBindGroup(0, this.groups.shadow);
      p.setVertexBuffer(0, this.posBuf); p.setIndexBuffer(this.idxBuf, 'uint32'); p.drawIndexed(nIdx);
      p.end();
    }
    {
      const p = enc.beginRenderPass({ colorAttachments: [{ view: t.scene.createView(), clearValue: [0.5, 0.5, 0.5, 1], loadOp: 'clear', storeOp: 'store' }] });
      p.setPipeline(this.pipes.bg); p.setBindGroup(0, this.groups.bg);
      p.setVertexBuffer(0, this.sweepBuf); p.setIndexBuffer(this.sweepIdx, 'uint32'); p.drawIndexed(this.sweepCount);
      p.end();
    }
    {
      const p = enc.beginRenderPass({
        colorAttachments: [{ view: t.back.createView(), clearValue: [0, 0, 0, 0], loadOp: 'clear', storeOp: 'store' }],
        depthStencilAttachment: { view: t.backDepth.createView(), depthClearValue: 0, depthLoadOp: 'clear', depthStoreOp: 'store' },
      });
      p.setPipeline(this.pipes.back); p.setBindGroup(0, this.groups.back);
      p.setVertexBuffer(0, this.posBuf); p.setVertexBuffer(1, this.nrmBuf); p.setVertexBuffer(2, this.restBuf);
      p.setIndexBuffer(this.idxBuf, 'uint32'); p.drawIndexed(nIdx);
      p.end();
    }
    {
      const p = enc.beginRenderPass({
        colorAttachments: [{ view: t.msaa.createView(), resolveTarget: t.hdr.createView(), clearValue: [0, 0, 0, 1], loadOp: 'clear', storeOp: 'discard' }],
        depthStencilAttachment: { view: t.msaaDepth.createView(), depthClearValue: 1, depthLoadOp: 'clear', depthStoreOp: 'discard' },
      });
      p.setPipeline(this.pipes.blit); p.setBindGroup(0, this.groups.blit); p.draw(3);
      p.setPipeline(this.pipes.jelly); p.setBindGroup(0, this.groups.jelly);
      p.setVertexBuffer(0, this.posBuf); p.setVertexBuffer(1, this.nrmBuf); p.setVertexBuffer(2, this.restBuf);
      p.setIndexBuffer(this.idxBuf, 'uint32'); p.drawIndexed(nIdx);
      if (debug) {
        p.setPipeline(this.pipes.lines); p.setBindGroup(0, this.groups.lines);
        p.setVertexBuffer(0, this.simBuf); p.setIndexBuffer(this.edgeBuf, 'uint32'); p.drawIndexed(this.sim.edges.length);
      }
      p.end();
    }
    {
      const p = enc.beginRenderPass({ colorAttachments: [{ view: outView ?? this.ctx.getCurrentTexture().createView(), clearValue: [0, 0, 0, 1], loadOp: 'clear', storeOp: 'store' }] });
      p.setPipeline(this.pipes.post); p.setBindGroup(0, this.groups.post); p.draw(3);
      p.end();
    }
    this.device.queue.submit([enc.finish()]);
  }
}
