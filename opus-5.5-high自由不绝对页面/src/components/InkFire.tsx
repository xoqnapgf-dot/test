import { useEffect, useRef } from "react";
import type { Theme } from "../hooks";

const VERT = `
attribute vec2 aPos;
void main(){ gl_Position = vec4(aPos, 0.0, 1.0); }
`;

const FRAG = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform vec2 uRes;
uniform float uTime;
uniform vec2 uMouse;
uniform float uTheme;
uniform float uIntro;

float hash(vec2 p){ p = fract(p*vec2(123.34, 456.21)); p += dot(p, p+45.32); return fract(p.x*p.y); }
float noise(vec2 p){
  vec2 i = floor(p); vec2 f = fract(p);
  vec2 u = f*f*(3.0-2.0*f);
  return mix(mix(hash(i), hash(i+vec2(1.0,0.0)), u.x), mix(hash(i+vec2(0.0,1.0)), hash(i+vec2(1.0,1.0)), u.x), u.y);
}
float fbm(vec2 p){
  float v = 0.0; float a = 0.5;
  mat2 m = mat2(1.6, 1.2, -1.2, 1.6);
  for (int i = 0; i < 5; i++){ v += a*noise(p); p = m*p; a *= 0.5; }
  return v;
}
float sparks(vec2 uv, float asp, float t, float scale, float speed, float seed){
  vec2 g = uv*vec2(asp,1.0)*scale;
  g.y -= t*speed;
  g.x += sin(g.y*0.6 + t*0.7 + seed)*0.35;
  vec2 id = floor(g); vec2 f = fract(g) - 0.5;
  float h = hash(id + seed);
  vec2 o = vec2(hash(id+1.3+seed)-0.5, hash(id+7.1+seed)-0.5)*0.6;
  float d = length(f - o);
  float on = step(0.86, h);
  float fl = 0.55 + 0.45*sin(t*9.0 + h*60.0);
  return on * smoothstep(0.09, 0.0, d) * fl * (h - 0.86)/0.14;
}

void main(){
  vec2 uv = gl_FragCoord.xy / uRes;
  float asp = uRes.x / uRes.y;
  vec2 p = (uv - 0.5) * vec2(asp, 1.0) * 2.0;
  vec2 m = (uMouse - 0.5) * vec2(asp, 1.0) * 2.0;
  float t = uTime * 0.045;

  vec2 dm = p - m;
  float md = exp(-dot(dm, dm) * 1.6);
  p += md * 0.28 * vec2(-dm.y, dm.x);

  vec2 q = vec2(fbm(p + vec2(0.0, t)), fbm(p + vec2(5.2, 1.3) - t*0.6));
  vec2 r = vec2(fbm(p + 3.4*q + vec2(1.7, 9.2) + t*1.2), fbm(p + 3.4*q + vec2(8.3, 2.8) - t*0.9));
  float f = fbm(p + 3.0*r);

  float centerMask = smoothstep(0.15, 0.85, length((uv - vec2(0.5, 0.55)) * vec2(1.25, 1.7)));

  /* ── 夜 · 火 ── */
  float below = smoothstep(1.05, -0.15, uv.y);
  vec3 bgD = vec3(0.043, 0.035, 0.031);
  float heat = f*f*1.75 * (0.25 + below*0.95) + length(q)*0.12*below;
  heat *= 0.45 + 0.55*centerMask;
  vec3 dark = bgD;
  dark = mix(dark, vec3(0.28, 0.065, 0.028), clamp(heat*1.25, 0.0, 1.0));
  dark = mix(dark, vec3(0.86, 0.32, 0.1), clamp((heat - 0.5)*1.5, 0.0, 1.0) * below);
  dark = mix(dark, vec3(1.0, 0.74, 0.42), clamp((heat - 0.85)*2.2, 0.0, 1.0) * below);
  dark += vec3(0.1, 0.045, 0.02) * r.x * r.x * 0.5;
  float sp = sparks(uv, asp, uTime*0.12, 9.0, 1.4, 0.0) + sparks(uv, asp, uTime*0.12, 16.0, 2.2, 3.7)*0.7;
  dark += vec3(1.0, 0.55, 0.22) * sp * (0.25 + below) * 1.4;
  dark *= 0.82 + 0.18*sin(uTime*1.7 + f*6.0) * below;

  /* ── 纸 · 墨 ── */
  vec3 paper = vec3(0.945, 0.918, 0.859);
  float fiber = noise(gl_FragCoord.xy * vec2(0.035, 0.4)) * 0.5 + noise(gl_FragCoord.xy*0.9);
  paper -= vec3(0.03, 0.035, 0.045) * fiber * 0.35;
  float field = f + 0.22*length(r) - 0.1 + (centerMask - 0.5)*0.42 - smoothstep(0.84, 1.0, uv.y)*0.38;
  float thr = 0.62;
  float dens = smoothstep(thr, thr + 0.16, field);
  float rim = 1.0 - smoothstep(0.0, 0.035, abs(field - thr));
  float gran = noise(gl_FragCoord.xy * 0.45);
  vec3 inkC = mix(vec3(0.11, 0.1, 0.09), vec3(0.17, 0.26, 0.33), clamp(q.y*1.3 - 0.2, 0.0, 1.0));
  float inkA = clamp(dens*0.62 + rim*0.32*smoothstep(0.3, 0.9, centerMask) + dens*gran*0.12, 0.0, 0.92);
  float wash = smoothstep(0.45, 0.75, field) * 0.18;
  vec2 sunC = vec2(asp < 1.0 ? 0.9 : 0.86, asp < 1.0 ? 0.885 : 0.76);
  float sd = length((uv - sunC) * vec2(asp, 1.0));
  float sun = smoothstep(0.125, 0.112, sd + (noise(uv*40.0)-0.5)*0.008);
  vec3 light = paper;
  light = mix(light, vec3(0.72, 0.2, 0.12), sun * 0.88);
  light = mix(light, inkC, wash);
  light = mix(light, inkC, inkA);
  float dust = sparks(uv, asp, uTime*0.05, 12.0, -0.6, 9.1);
  light = mix(light, inkC, dust*0.35);

  vec3 col = mix(dark, light, uTheme);
  vec2 vv = uv - 0.5;
  float vig = 1.0 - dot(vv, vv) * mix(1.1, 0.5, uTheme);
  col *= vig;
  vec3 pageBg = mix(bgD, vec3(0.945, 0.918, 0.859), uTheme);
  col = mix(pageBg, col, smoothstep(0.0, 0.28, uv.y));
  col = mix(pageBg, col, uIntro);
  gl_FragColor = vec4(col, 1.0);
}
`;

interface Props {
  theme: Theme;
  className?: string;
}

export default function InkFire({ theme, className }: Props) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const themeTarget = useRef(theme === "light" ? 1 : 0);

  useEffect(() => {
    themeTarget.current = theme === "light" ? 1 : 0;
  }, [theme]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let gl: WebGLRenderingContext | null = null;
    try {
      gl = (canvas.getContext("webgl", { antialias: false, premultipliedAlpha: false, powerPreference: "low-power" }) ||
        canvas.getContext("experimental-webgl")) as WebGLRenderingContext | null;
    } catch {
      gl = null;
    }
    if (!gl) {
      canvas.style.display = "none";
      return;
    }
    const compile = (type: number, src: string) => {
      const s = gl!.createShader(type)!;
      gl!.shaderSource(s, src);
      gl!.compileShader(s);
      if (!gl!.getShaderParameter(s, gl!.COMPILE_STATUS)) {
        console.warn(gl!.getShaderInfoLog(s));
        return null;
      }
      return s;
    };
    const vs = compile(gl.VERTEX_SHADER, VERT);
    const fs = compile(gl.FRAGMENT_SHADER, FRAG);
    if (!vs || !fs) {
      canvas.style.display = "none";
      return;
    }
    const prog = gl.createProgram()!;
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      canvas.style.display = "none";
      return;
    }
    gl.useProgram(prog);
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, "aPos");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const uRes = gl.getUniformLocation(prog, "uRes");
    const uTime = gl.getUniformLocation(prog, "uTime");
    const uMouse = gl.getUniformLocation(prog, "uMouse");
    const uTheme = gl.getUniformLocation(prog, "uTheme");
    const uIntro = gl.getUniformLocation(prog, "uIntro");

    let raf = 0;
    let frame: (now: number) => void = () => {};
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let w = 0,
      h = 0;
    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const small = rect.width < 720;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      let s = dpr * (small ? 0.5 : 0.62);
      const maxPx = 1_100_000;
      if (rect.width * rect.height * s * s > maxPx) s = Math.sqrt(maxPx / (rect.width * rect.height));
      w = Math.max(2, Math.round(rect.width * s));
      h = Math.max(2, Math.round(rect.height * s));
      canvas.width = w;
      canvas.height = h;
      gl!.viewport(0, 0, w, h);
    };
    resize();
    const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(resize) : null;
    ro?.observe(canvas);

    const mouse = { x: 0.5, y: 0.45, tx: 0.5, ty: 0.45 };
    const onMove = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      mouse.tx = (e.clientX - r.left) / r.width;
      mouse.ty = 1 - (e.clientY - r.top) / r.height;
    };
    window.addEventListener("pointermove", onMove, { passive: true });

    let visible = true;
    const io =
      typeof IntersectionObserver !== "undefined"
        ? new IntersectionObserver((es) => {
            visible = es[0]?.isIntersecting ?? true;
            if (visible && !raf) raf = requestAnimationFrame(frame);
          })
        : null;
    io?.observe(canvas);
    const onVis = () => {
      if (!document.hidden && visible && !raf) raf = requestAnimationFrame(frame);
    };
    document.addEventListener("visibilitychange", onVis);

    const start = performance.now();
    let themeV = themeTarget.current;
    let intro = 0;
    let last = start;
    frame = (now: number) => {
      raf = 0;
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      themeV += (themeTarget.current - themeV) * Math.min(1, dt * 3.2);
      intro = Math.min(1, intro + dt * 0.7);
      mouse.x += (mouse.tx - mouse.x) * Math.min(1, dt * 2.5);
      mouse.y += (mouse.ty - mouse.y) * Math.min(1, dt * 2.5);
      const time = reduce ? 12 : (now - start) / 1000 + 8;
      gl!.uniform2f(uRes, w, h);
      gl!.uniform1f(uTime, time);
      gl!.uniform2f(uMouse, mouse.x, mouse.y);
      gl!.uniform1f(uTheme, themeV);
      gl!.uniform1f(uIntro, reduce ? 1 : 1 - Math.pow(1 - intro, 3));
      gl!.drawArrays(gl!.TRIANGLES, 0, 3);
      const settling = Math.abs(themeTarget.current - themeV) > 0.002 || intro < 1;
      if (visible && !document.hidden && (!reduce || settling)) raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);

    // 主题切换时在 reduced-motion 下也要重绘
    const kick = window.setInterval(() => {
      if (!raf && visible && !document.hidden && Math.abs(themeTarget.current - themeV) > 0.002) raf = requestAnimationFrame(frame);
    }, 200);

    return () => {
      cancelAnimationFrame(raf);
      window.clearInterval(kick);
      ro?.disconnect();
      io?.disconnect();
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("visibilitychange", onVis);
      const ext = gl!.getExtension("WEBGL_lose_context");
      ext?.loseContext();
    };
  }, []);

  return <canvas ref={canvasRef} className={className} aria-hidden="true" />;
}
