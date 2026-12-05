import type { Mood } from "./core";

const VERT = `attribute vec2 p; void main(){ gl_Position = vec4(p,0.,1.); }`;

// 底层材质：乌金宣纸 + 流动墨云 + 金箔碎屑 + 朱砂雾 + 墨滴涟漪 + 转场墨潮
const FRAG = `precision mediump float;
uniform vec2 R; uniform float T;
uniform float uInk, uGold, uRed, uLight, uFog;
uniform vec3 uRip;    // xy 中心(0-1), z 起始时间
uniform float uStamp; // 落印冲击 0-1
uniform float uWipe;  // 转场墨潮 0-1-0
float h(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7)))*43758.5453); }
float n(vec2 p){ vec2 i=floor(p), f=fract(p); vec2 u=f*f*(3.-2.*f);
  float a=h(i), b=h(i+vec2(1.,0.)), c=h(i+vec2(0.,1.)), d=h(i+vec2(1.,1.));
  return mix(mix(a,b,u.x),mix(c,d,u.x),u.y); }
void main(){
  vec2 uv = gl_FragCoord.xy / R; vec2 q = (gl_FragCoord.xy - .5*R) / R.y;
  float t = T*.035;
  // 涟漪：墨滴落纸
  float rt = T - uRip.z; vec2 rc = (uRip.xy - .5) * vec2(R.x/R.y, 1.);
  float rd = length(q - rc);
  float ring = 0.;
  if(rt > 0. && rt < 9.){ float r = rt*.22; ring = exp(-pow((rd - r)*14., 2.)) * exp(-rt*.45); q += normalize(q-rc+1e-4)*ring*.012; }
  // 低成本双层值噪声：在小分辨率下仍保留墨云起伏与纸纤维
  float fiber = h(floor(gl_FragCoord.xy*.72));
  float cloud = n(q*2.1 + vec2(t*.8,-t*.45));
  cloud = cloud*.72 + n(q*5.2 + vec2(-t*.6,t*.9))*.28;
  float ink = smoothstep(.35, .85, cloud);
  float paper = n(q*8.);
  // 底色：乌墨
  vec3 base = vec3(.040,.046,.056) + vec3(.035,.030,.022)*paper;
  base += vec3(.018,.016,.012) * (fiber-.5) * 2.;
  // 雾：淡银
  vec3 fogc = vec3(.66,.62,.54);
  base = mix(base, fogc*.16, ink * uFog * .55);
  // 金色光晕（顶光）
  float glow = exp(-length((uv - vec2(.5,.62))*vec2(1.2,1.6))*2.2);
  base += vec3(.78,.60,.30) * glow * .10 * uGold * (.6 + .4*cloud);
  // 朱砂雾
  float redm = smoothstep(.55,.95,n(q*1.7 + vec2(t*.2,2.)));
  base += vec3(.55,.12,.07) * redm * .16 * uRed;
  // 墨色积聚
  base *= 1. - uInk * .45 * smoothstep(.4, .9, n(q*2.3 + vec2(9.,t*.15)));
  // 金箔碎屑
  vec2 g = gl_FragCoord.xy / 2.;
  float fl = h(floor(g)); float tw = .5+.5*sin(T*1.7 + fl*40.);
  float flake = step(.997, fl) * tw * smoothstep(.3,.8,cloud);
  base += vec3(1.,.82,.46) * flake * .55 * uGold;
  // 涟漪高光
  base += vec3(.9,.75,.45) * ring * .35;
  // 落印冲击：朱色闪
  base += vec3(.7,.14,.08) * uStamp * .22 * exp(-length(q)*1.5);
  // 转场墨潮：一道带毛边的墨幕扫过
  float edge = n(q*vec2(3.,6.) + vec2(T*.2)) * .35;
  float front = uWipe * 2.4 - 1.2;
  float wipeMask = (1. - smoothstep(front - .08, front + .08, q.x + edge - .1 + q.y*.25)) * smoothstep(front - 1.4, front - .9, q.x + edge + q.y*.25);
  base = mix(base, vec3(.012,.014,.018), wipeMask * .85 * sin(uWipe*3.14159));
  base += vec3(.8,.62,.32) * .12 * exp(-pow((q.x + edge - .1 + q.y*.25 - front)*12., 2.)) * sin(uWipe*3.14159);
  // 光度、暗角、颗粒
  base *= .75 + uLight*.6;
  float vig = smoothstep(1.25, .25, length((uv-.5)*vec2(1.25,1.)));
  base *= .45 + .55*vig;
  base += (h(floor(gl_FragCoord.xy + fract(T)*100.)) - .5) * .018;
  gl_FragColor = vec4(base, 1.);
}`;

export class InkBackground {
  gl: WebGLRenderingContext | null = null;
  prog: WebGLProgram | null = null;
  buffer: WebGLBuffer | null = null;
  loc: Record<string, WebGLUniformLocation | null> = {};
  mood: Mood = { ink: 0.8, gold: 0.4, red: 0, light: 0.4, fog: 0.4 };
  rip: [number, number, number] = [0.5, 0.5, -99];
  ok = false;
  lastDraw = 0;
  resolutionCap = 760;
  constructor(public canvas: HTMLCanvasElement) {
    try {
      const gl = canvas.getContext("webgl", { antialias: false, alpha: false, preserveDrawingBuffer: false });
      if (!gl) return;
      this.gl = gl;
      const debug = gl.getExtension("WEBGL_debug_renderer_info") as { UNMASKED_RENDERER_WEBGL: number } | null;
      const gpu = debug ? gl.getParameter(debug.UNMASKED_RENDERER_WEBGL) as string : gl.getParameter(gl.RENDERER) as string;
      if (/swiftshader|llvmpipe|software/i.test(gpu)) this.resolutionCap = 480;
      const mk = (type: number, src: string) => {
        const s = gl.createShader(type)!; gl.shaderSource(s, src); gl.compileShader(s);
        if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) || "shader");
        return s;
      };
      const p = gl.createProgram()!;
      gl.attachShader(p, mk(gl.VERTEX_SHADER, VERT)); gl.attachShader(p, mk(gl.FRAGMENT_SHADER, FRAG));
      gl.linkProgram(p); gl.useProgram(p); this.prog = p;
      const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b);
      this.buffer = b;
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      const a = gl.getAttribLocation(p, "p"); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
      for (const u of ["R", "T", "uInk", "uGold", "uRed", "uLight", "uFog", "uRip", "uStamp", "uWipe"]) this.loc[u] = gl.getUniformLocation(p, u);
      this.ok = true;
    } catch (e) {
      console.warn("WebGL 底层不可用，退回 CSS 底色", e);
      this.ok = false;
    }
  }
  resize() {
    // 底层是柔和纹理：封顶 760px 宽，由 CSS 放大，避免低端集显过载
    const cw = Math.max(1, this.canvas.clientWidth), ch = Math.max(1, this.canvas.clientHeight);
    const k = Math.min(1, this.resolutionCap / cw) * Math.min(window.devicePixelRatio || 1, 1);
    const w = Math.max(2, Math.floor(cw * k)), h = Math.max(2, Math.floor(ch * k));
    if (this.canvas.width !== w || this.canvas.height !== h) { this.canvas.width = w; this.canvas.height = h; }
  }
  render(t: number, target: Mood, stampK: number, wipe: number, dt: number) {
    const now = performance.now();
    if (!this.ok || !this.gl || now - this.lastDraw < 1000 / 24) return;
    this.lastDraw = now;
    const gl = this.gl;
    this.resize();
    const k = 1 - Math.exp(-dt * 1.6);
    const m = this.mood;
    (Object.keys(m) as (keyof Mood)[]).forEach((key) => { m[key] += (target[key] - m[key]) * k; });
    gl.viewport(0, 0, this.canvas.width, this.canvas.height);
    gl.uniform2f(this.loc.R, this.canvas.width, this.canvas.height);
    gl.uniform1f(this.loc.T, t);
    gl.uniform1f(this.loc.uInk, m.ink); gl.uniform1f(this.loc.uGold, m.gold); gl.uniform1f(this.loc.uRed, m.red);
    gl.uniform1f(this.loc.uLight, m.light); gl.uniform1f(this.loc.uFog, m.fog);
    gl.uniform3f(this.loc.uRip, this.rip[0], this.rip[1], this.rip[2]);
    gl.uniform1f(this.loc.uStamp, stampK); gl.uniform1f(this.loc.uWipe, wipe);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  dispose() {
    if (!this.gl) return;
    if (this.prog) this.gl.deleteProgram(this.prog);
    if (this.buffer) this.gl.deleteBuffer(this.buffer);
    this.ok = false;
  }
}
