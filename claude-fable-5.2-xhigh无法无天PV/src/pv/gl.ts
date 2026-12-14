/**
 * WebGL2 渲染器：场景遍 → FBO → 后期遍 → 屏幕。
 * 不用任何库，一个全屏三角形走到底。
 */
import type { Frame } from "./director";
import type { SdfAtlas } from "./sdf";
import { POST_FRAG, SCENE_FRAG, VERT } from "./shaders";
import { hash } from "./timeline";

type GL = WebGL2RenderingContext;

function compile(gl: GL, type: number, src: string): WebGLShader {
  const sh = gl.createShader(type)!;
  gl.shaderSource(sh, src);
  gl.compileShader(sh);
  if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
    const log = gl.getShaderInfoLog(sh) || "shader compile failed";
    gl.deleteShader(sh);
    throw new Error(log);
  }
  return sh;
}

function link(gl: GL, vs: string, fs: string): WebGLProgram {
  const p = gl.createProgram()!;
  gl.attachShader(p, compile(gl, gl.VERTEX_SHADER, vs));
  gl.attachShader(p, compile(gl, gl.FRAGMENT_SHADER, fs));
  gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) {
    throw new Error(gl.getProgramInfoLog(p) || "program link failed");
  }
  return p;
}

function makeTex(gl: GL, filter: number): WebGLTexture {
  const t = gl.createTexture()!;
  gl.bindTexture(gl.TEXTURE_2D, t);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filter);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filter);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  return t;
}

export class Renderer {
  private gl: GL;
  private scene: WebGLProgram;
  private post: WebGLProgram;
  private vao: WebGLVertexArrayObject;
  private sdfTex: WebGLTexture;
  private layerTex: WebGLTexture;
  private fboTex: WebGLTexture;
  private fbo: WebGLFramebuffer;
  private locs = new Map<string, WebGLUniformLocation | null>();
  private w = 0;
  private h = 0;
  private gBuf = new Float32Array(16);

  constructor(canvas: HTMLCanvasElement) {
    const gl = canvas.getContext("webgl2", {
      antialias: false,
      alpha: false,
      depth: false,
      stencil: false,
      powerPreference: "high-performance",
    });
    if (!gl) throw new Error("WebGL2 unavailable");
    this.gl = gl;
    this.scene = link(gl, VERT, SCENE_FRAG);
    this.post = link(gl, VERT, POST_FRAG);

    this.vao = gl.createVertexArray()!;
    gl.bindVertexArray(this.vao);
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

    this.sdfTex = makeTex(gl, gl.LINEAR);
    this.layerTex = makeTex(gl, gl.LINEAR);
    this.fboTex = makeTex(gl, gl.LINEAR);
    this.fbo = gl.createFramebuffer()!;
    gl.disable(gl.DEPTH_TEST);
    gl.disable(gl.BLEND);
  }

  setSdf(atlas: SdfAtlas) {
    const gl = this.gl;
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, this.sdfTex);
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.R16F, atlas.size, atlas.size, 0, gl.RED, gl.FLOAT, atlas.data);
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4);
  }

  resize(w: number, h: number) {
    if (w === this.w && h === this.h) return;
    this.w = w;
    this.h = h;
    const gl = this.gl;
    gl.activeTexture(gl.TEXTURE2);
    gl.bindTexture(gl.TEXTURE_2D, this.fboTex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.fbo);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, this.fboTex, 0);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  }

  private u(prog: WebGLProgram, key: string, name: string) {
    const id = key + name;
    let l = this.locs.get(id);
    if (l === undefined) {
      l = this.gl.getUniformLocation(prog, name);
      this.locs.set(id, l);
    }
    return l;
  }

  render(layer: HTMLCanvasElement, f: Frame) {
    const gl = this.gl;
    const { w, h } = this;
    if (!w || !h) return;
    gl.bindVertexArray(this.vao);

    // the Canvas 2D layer becomes a texture
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, this.layerTex);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, layer);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, this.sdfTex);

    // ---- pass A: scene
    const s = this.scene;
    const S = (n: string) => this.u(s, "s:", n);
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.fbo);
    gl.viewport(0, 0, w, h);
    gl.useProgram(s);
    gl.uniform1i(S("uSdf"), 0);
    gl.uniform1i(S("uLayer"), 1);
    gl.uniform2f(S("uRes"), w, h);
    gl.uniform1f(S("uTime"), f.clock);
    gl.uniform1f(S("uLocal"), f.lt);
    gl.uniform1f(S("uBeatPh"), f.beatPh);
    gl.uniform1i(S("uScene"), f.sh);
    gl.uniform1i(S("uPal"), f.pal);
    gl.uniform3f(S("uBg"), f.bg[0], f.bg[1], f.bg[2]);
    for (let i = 0; i < 4; i++) {
      const g = f.G[i];
      this.gBuf[i * 4] = g.x;
      this.gBuf[i * 4 + 1] = g.y;
      this.gBuf[i * 4 + 2] = g.s;
      this.gBuf[i * 4 + 3] = g.r;
    }
    gl.uniform4fv(S("uG"), this.gBuf);
    gl.uniform4f(S("uRev"), f.rev[0], f.rev[1], f.rev[2], f.rev[3]);
    gl.uniform4f(S("uAge"), f.age[0], f.age[1], f.age[2], f.age[3]);
    gl.uniform4f(S("uMark"), f.mark.x, f.mark.y, f.mark.s, f.mark.r);
    gl.uniform4f(S("uP"), f.P[0], f.P[1], f.P[2], f.P[3]);
    gl.uniform3f(S("uCut"), f.cut[0], f.cut[1], f.cut[2]);
    gl.uniform3f(S("uMouse"), f.mouseX, f.mouseY, f.mouseAct);
    gl.uniform1f(S("uBurn"), f.burn);
    gl.drawArrays(gl.TRIANGLES, 0, 3);

    // ---- pass B: post
    const p = this.post;
    const Pp = (n: string) => this.u(p, "p:", n);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, w, h);
    gl.useProgram(p);
    gl.activeTexture(gl.TEXTURE2);
    gl.bindTexture(gl.TEXTURE_2D, this.fboTex);
    gl.uniform1i(Pp("uTex"), 2);
    gl.uniform1f(Pp("uTime"), f.clock);
    const k = Math.floor(f.clock * 50);
    const amp = f.fx.shake * 0.011;
    gl.uniform2f(Pp("uShake"), (hash(k) - 0.5) * 2 * amp, (hash(k + 7.7) - 0.5) * 2 * amp);
    gl.uniform1f(Pp("uRgb"), f.fx.rgb);
    gl.uniform1f(Pp("uGlitch"), f.fx.glitch);
    gl.uniform1f(Pp("uFlash"), f.fx.flash);
    gl.uniform1f(Pp("uPunch"), f.fx.punch);
    gl.uniform1f(Pp("uGrain"), 0.075);
    gl.uniform1f(Pp("uSeed"), Math.floor(f.clock * 20));
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.activeTexture(gl.TEXTURE0);
  }
}
