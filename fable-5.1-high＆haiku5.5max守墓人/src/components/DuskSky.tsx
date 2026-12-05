import { useEffect, useRef } from "react";

/**
 * 实时 WebGL 黄昏天空：
 *  - 分层渐变天色（随时间缓慢下沉的太阳）
 *  - fbm 噪声生成的「鳞云」（cirrocumulus 鳞片阵列，由下方被余晖照亮）
 *  - 海面与反光带
 *  - 漂浮的沙尘粒子（在 2D 叠加层绘制）
 * WebGL 不可用时退化为 CSS 渐变。
 */

const VERT = `
attribute vec2 a;
void main(){ gl_Position = vec4(a,0.,1.); }
`;

const FRAG = `
precision highp float;
uniform vec2 u_res;
uniform float u_t;
uniform float u_scroll;
uniform vec2 u_mouse;

float hash(vec2 p){ p = fract(p*vec2(123.34,456.21)); p += dot(p,p+45.32); return fract(p.x*p.y); }
float noise(vec2 p){
  vec2 i = floor(p), f = fract(p);
  f = f*f*(3.-2.*f);
  float a = hash(i), b = hash(i+vec2(1,0)), c = hash(i+vec2(0,1)), d = hash(i+vec2(1,1));
  return mix(mix(a,b,f.x), mix(c,d,f.x), f.y);
}
float fbm(vec2 p){
  float v = 0., a = .5;
  mat2 m = mat2(1.6,1.2,-1.2,1.6);
  for(int i=0;i<5;i++){ v += a*noise(p); p = m*p; a *= .5; }
  return v;
}

// 鳞片阵列：交错排列的椭圆鳞，受噪声扰动
float scales(vec2 uv, float t){
  // 域扭曲：让鳞片排列沿着缓慢流动的曲线，而不是死板网格
  vec2 warp = vec2(fbm(uv*2.3 + t*0.008), fbm(uv*2.3 + 7.1 - t*0.006)) - 0.5;
  vec2 w = uv + warp*0.18;
  vec2 p = w * vec2(11., 22.);
  p.x += t*0.02;
  float row = floor(p.y);
  p.x += mod(row,2.)*0.5 + hash(vec2(row,3.))*0.3;
  vec2 f = fract(p) - 0.5;
  float d = length(f*vec2(1.,1.7));
  float n = fbm(w*7. + t*0.01);
  float s = smoothstep(0.58, 0.18, d + (n-0.5)*0.45);
  // 每片鳞随机的明暗，模拟厚薄不一
  s *= 0.75 + 0.25*hash(floor(p));
  return s;
}

void main(){
  vec2 uv = gl_FragCoord.xy / u_res.xy;
  float asp = u_res.x/u_res.y;
  float t = u_t;

  // 太阳位置：缓慢下沉并随滚动继续下沉
  float sunY = 0.30 - u_scroll*0.25 - 0.015*sin(t*0.05);
  vec2 sunPos = vec2(0.56 + (u_mouse.x-0.5)*0.03, sunY);
  float horizon = 0.26;

  // 天空基色（上深下暖）
  vec3 top = vec3(0.045,0.04,0.095);
  vec3 mid = vec3(0.24,0.12,0.29);
  vec3 low = vec3(0.78,0.40,0.23);
  vec3 glow = vec3(0.98,0.80,0.46);
  float h = clamp((uv.y-horizon)/(1.-horizon),0.,1.);
  vec3 sky = mix(low, mid, smoothstep(0.0,0.45,h));
  sky = mix(sky, top, smoothstep(0.35,1.0,h));

  // 太阳周围的暖晕
  vec2 d = (uv - sunPos) * vec2(asp,1.);
  float dist = length(d);
  sky += glow * exp(-dist*4.5) * 0.85;
  sky += vec3(1.0,0.52,0.22) * exp(-dist*1.9) * 0.28;

  // 鳞云：只在地平线上方一段高度出现，且底部被照亮
  float band = smoothstep(horizon+0.015, horizon+0.12, uv.y) * (1.-smoothstep(0.70,0.99,uv.y));
  vec2 cuv = vec2(uv.x*asp, uv.y);
  // 透视：越近地平线越密
  float persp = pow(max(uv.y-horizon,0.001), 0.55);
  vec2 puv = vec2(cuv.x/ (0.35+persp*1.2), persp*1.4);
  float sc = scales(puv, t);
  float cov = fbm(puv*1.6 + vec2(t*0.012,0.)) ;
  float cloud = sc * smoothstep(0.28,0.58,cov) * band;
  cloud = clamp(cloud*1.35, 0., 1.);
  // 云的光照：靠近太阳一侧偏橙，远处偏灰紫
  float lit = exp(-dist*1.6);
  float lit2 = exp(-dist*1.1);
  vec3 cloudCol = mix(vec3(0.30,0.22,0.38), vec3(0.95,0.50,0.36), lit2);
  cloudCol = mix(cloudCol, vec3(1.0,0.80,0.56), lit*0.9);
  // 鳞片下缘亮、上缘暗
  float shade = smoothstep(0.,1.,fract(puv.y*26.))*0.35;
  cloudCol *= (1.05 - shade);
  sky = mix(sky, cloudCol, cloud*0.92);

  // 太阳本体
  float sunR = 0.055;
  float sun = smoothstep(sunR, sunR-0.004, dist);
  float sunSoft = smoothstep(sunR+0.05, sunR-0.01, dist);
  vec3 col = sky;
  col = mix(col, vec3(1.0,0.93,0.78), sun*step(horizon,uv.y));
  col += vec3(1.0,0.75,0.45)*sunSoft*0.25*step(horizon,uv.y);

  // 海面
  if(uv.y < horizon){
    float depth = (horizon-uv.y)/horizon;
    vec3 sea = mix(vec3(0.16,0.14,0.25), vec3(0.05,0.06,0.11), depth);
    // 波纹噪声
    float w = fbm(vec2(uv.x*asp*40., (uv.y)*300. + t*0.6));
    float w2 = noise(vec2(uv.x*asp*120. + t*0.3, uv.y*800.));
    // 反光带：太阳正下方
    float lane = exp(-abs(uv.x - sunPos.x)*asp*(5.+depth*18.));
    float sparkle = pow(w*0.6+w2*0.4, 3.0);
    sea += vec3(1.0,0.72,0.42)*lane*(0.35+sparkle*1.4)*(1.-depth*0.7);
    sea += vec3(0.6,0.4,0.5)*sparkle*0.08;
    // 地平线雾
    sea = mix(sea, mix(low,glow,0.4)*0.9, exp(-depth*18.)*0.6);
    col = sea;
  }

  // 地平线处轻雾
  col = mix(col, vec3(0.95,0.66,0.42), exp(-abs(uv.y-horizon)*40.)*0.18);

  // 暗角
  vec2 q = uv-0.5;
  col *= 1.0 - dot(q,q)*1.25;

  // 轻微颗粒
  col += (hash(uv*u_res.xy + t)*2.-1.)*0.012;

  gl_FragColor = vec4(col,1.);
}
`;

export default function DuskSky() {
  const glRef = useRef<HTMLCanvasElement | null>(null);
  const dustRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = glRef.current;
    const dust = dustRef.current;
    if (!canvas || !dust) return;

    const gl = canvas.getContext("webgl", { antialias: false, alpha: false, powerPreference: "high-performance" });
    const dctx = dust.getContext("2d");
    let raf = 0;
    let running = true;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const mouse = { x: 0.5, y: 0.5 };

    // ---- 尘粒层 ----
    type P = { x: number; y: number; vx: number; vy: number; r: number; a: number; life: number };
    const parts: P[] = [];
    const makeP = (w: number, h: number): P => ({
      x: Math.random() * w,
      y: Math.random() * h,
      vx: (Math.random() - 0.5) * 0.12,
      vy: -0.05 - Math.random() * 0.18,
      r: 0.5 + Math.random() * 1.4,
      a: 0.15 + Math.random() * 0.45,
      life: Math.random(),
    });

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.6);
      const w = canvas.clientWidth, h = canvas.clientHeight;
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      dust.width = Math.floor(w * dpr);
      dust.height = Math.floor(h * dpr);
      if (dctx) dctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const target = Math.floor((w * h) / 9000);
      while (parts.length < target) parts.push(makeP(w, h));
      parts.length = Math.min(parts.length, target);
    };

    let prog: WebGLProgram | null = null;
    let uRes: WebGLUniformLocation | null = null;
    let uT: WebGLUniformLocation | null = null;
    let uScroll: WebGLUniformLocation | null = null;
    let uMouse: WebGLUniformLocation | null = null;

    if (gl) {
      const mk = (type: number, src: string) => {
        const s = gl.createShader(type)!;
        gl.shaderSource(s, src);
        gl.compileShader(s);
        if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
          console.warn(gl.getShaderInfoLog(s));
          return null;
        }
        return s;
      };
      const vs = mk(gl.VERTEX_SHADER, VERT);
      const fs = mk(gl.FRAGMENT_SHADER, FRAG);
      if (vs && fs) {
        prog = gl.createProgram()!;
        gl.attachShader(prog, vs);
        gl.attachShader(prog, fs);
        gl.linkProgram(prog);
        gl.useProgram(prog);
        const buf = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, buf);
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
        const loc = gl.getAttribLocation(prog, "a");
        gl.enableVertexAttribArray(loc);
        gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
        uRes = gl.getUniformLocation(prog, "u_res");
        uT = gl.getUniformLocation(prog, "u_t");
        uScroll = gl.getUniformLocation(prog, "u_scroll");
        uMouse = gl.getUniformLocation(prog, "u_mouse");
      }
    }
    if (!prog) canvas.style.display = "none";

    resize();
    window.addEventListener("resize", resize);
    const onMove = (e: PointerEvent) => {
      mouse.x = e.clientX / window.innerWidth;
      mouse.y = e.clientY / window.innerHeight;
    };
    window.addEventListener("pointermove", onMove, { passive: true });

    const io = new IntersectionObserver(([en]) => { running = en.isIntersecting; }, { threshold: 0.01 });
    io.observe(canvas);

    const start = performance.now();
    let last = start;
    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      if (!running) return;
      const dt = Math.min(48, now - last);
      last = now;
      const t = reduce ? 0 : (now - start) / 1000;
      const scroll = Math.min(1, window.scrollY / Math.max(1, window.innerHeight));

      if (gl && prog) {
        gl.viewport(0, 0, canvas.width, canvas.height);
        gl.uniform2f(uRes, canvas.width, canvas.height);
        gl.uniform1f(uT, t);
        gl.uniform1f(uScroll, scroll);
        gl.uniform2f(uMouse, mouse.x, mouse.y);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      }

      if (dctx) {
        const w = dust.clientWidth, h = dust.clientHeight;
        dctx.clearRect(0, 0, w, h);
        for (const p of parts) {
          if (!reduce) {
            p.x += p.vx * dt * 0.06 + Math.sin((p.y + t * 20) * 0.01) * 0.08;
            p.y += p.vy * dt * 0.06;
            p.life += dt * 0.0002;
            if (p.y < -5 || p.x < -5 || p.x > w + 5) { Object.assign(p, makeP(w, h)); p.y = h + 4; }
          }
          const tw = 0.6 + 0.4 * Math.sin(p.life * 6.28 + p.x);
          dctx.beginPath();
          dctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          dctx.fillStyle = `rgba(242, 212, 160, ${p.a * tw})`;
          dctx.fill();
        }
      }
    };
    raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onMove);
      io.disconnect();
    };
  }, []);

  return (
    <div className="absolute inset-0 overflow-hidden" aria-hidden>
      {/* CSS 退化背景 */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "linear-gradient(180deg,#0b0a12 0%,#2a1f3d 38%,#b86a6f 62%,#d9783f 72%,#16233a 74%,#0b0a12 100%)",
        }}
      />
      <canvas ref={glRef} className="absolute inset-0 h-full w-full" />
      <canvas ref={dustRef} className="absolute inset-0 h-full w-full mix-blend-screen" />
    </div>
  );
}
