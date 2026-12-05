import { useEffect, useRef } from "react";
import type { Sky as SkyParams } from "../meta";

/*
  一整片阴天，固定在所有文字后面。
  它不是装饰：云底高度、明度、云后透不透光，都由读到哪一节决定。
  帝君那两节云被抬高、有光渗下来；最后一节入夜。
  WebGL 不可用时，这块画布隐藏，露出各节自己的 CSS 底色（同一套明度），页面照常可读。
*/

const VERT = `attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}`;

const FRAG = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform vec2 u_res;
uniform float u_t;
uniform float u_lum;
uniform float u_lift;
uniform float u_glow;
uniform float u_y;
float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);vec2 u=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1.,0.)),u.x),mix(hash(i+vec2(0.,1.)),hash(i+vec2(1.,1.)),u.x),u.y);}
float fbm(vec2 p){float a=.5,s=0.;mat2 m=mat2(1.6,1.2,-1.2,1.6);
  for(int i=0;i<5;i++){s+=a*noise(p);p=m*p;a*=.5;}return s;}
void main(){
  vec2 uv=gl_FragCoord.xy/u_res;
  float asp=u_res.x/u_res.y;
  vec2 p=vec2(uv.x*asp,uv.y);
  // 云低：团块大、沉；云高：纹理细、薄
  float sc=mix(1.35,3.1,u_lift);
  vec2 q=p*sc+vec2(u_t*.010,-u_y*.32+u_t*.004);
  float w1=fbm(q+vec2(0.,u_t*.006));
  float w2=fbm(q*1.3+2.2*vec2(w1,-w1)+7.1);
  float n=fbm(q+1.8*vec2(w2,w1));
  float contrast=mix(.21,.12,u_lift)*(.4+.6*smoothstep(.05,.55,u_lum));
  float lum=u_lum+(n-.5)*contrast+(.5-uv.y)*.045;
  // 云后的光：永远看不见光源，只在云薄处渗一点
  vec2 lp=vec2(asp*.68,.82);
  float d=distance(p,lp);
  float thin=smoothstep(.56,.30,n);
  float glow=u_glow*(.085*exp(-d*d*1.3)+.15*thin*exp(-d*d*.85));
  vec3 col=vec3(lum)*vec3(1.,.995,.972)+glow*vec3(1.,.972,.89);
  gl_FragColor=vec4(col,1.);
}`;

type Props = {
  still: boolean; // 让天停住
  onState?: (ok: boolean) => void;
};

function smooth(a: number, b: number, x: number) {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
}
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

type Band = { top: number; bottom: number; sky: SkyParams; ramp: boolean };

export default function Sky({ still, onState }: Props) {
  const ref = useRef<HTMLCanvasElement>(null);
  const stillRef = useRef(still);
  stillRef.current = still;

  useEffect(() => {
    const canvas = ref.current!;
    let gl: WebGLRenderingContext | null = null;
    try {
      gl = (canvas.getContext("webgl", { antialias: false, alpha: false, powerPreference: "low-power" }) ||
        canvas.getContext("experimental-webgl")) as WebGLRenderingContext | null;
    } catch {
      gl = null;
    }
    if (!gl) {
      canvas.style.display = "none";
      onState?.(false);
      return;
    }
    const g = gl;
    const sh = (type: number, src: string) => {
      const s = g.createShader(type)!;
      g.shaderSource(s, src);
      g.compileShader(s);
      return s;
    };
    const prog = g.createProgram()!;
    g.attachShader(prog, sh(g.VERTEX_SHADER, VERT));
    g.attachShader(prog, sh(g.FRAGMENT_SHADER, FRAG));
    g.linkProgram(prog);
    if (!g.getProgramParameter(prog, g.LINK_STATUS)) {
      canvas.style.display = "none";
      onState?.(false);
      return;
    }
    g.useProgram(prog);
    const buf = g.createBuffer();
    g.bindBuffer(g.ARRAY_BUFFER, buf);
    g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW);
    const loc = g.getAttribLocation(prog, "a");
    g.enableVertexAttribArray(loc);
    g.vertexAttribPointer(loc, 2, g.FLOAT, false, 0, 0);
    const U = (n: string) => g.getUniformLocation(prog, n);
    const uRes = U("u_res"), uT = U("u_t"), uLum = U("u_lum"), uLift = U("u_lift"), uGlow = U("u_glow"), uY = U("u_y");
    onState?.(true);
    document.documentElement.classList.add("has-sky");

    let bands: Band[] = [];
    let vh = window.innerHeight;
    const measure = () => {
      vh = window.innerHeight;
      const els = Array.from(document.querySelectorAll<HTMLElement>("[data-lum]"));
      bands = els.map((el) => {
        const r = el.getBoundingClientRect();
        const top = r.top + window.scrollY;
        return {
          top,
          bottom: top + r.height,
          ramp: el.dataset.ramp === "1",
          sky: { lum: +el.dataset.lum!, lift: +(el.dataset.lift || 0), glow: +(el.dataset.glow || 0) },
        };
      });
      // 画布按半分辨率画再放大——云本来就是软的，省下的像素换帧率
      const w = window.innerWidth, h = window.innerHeight;
      const scale = Math.min(0.5, Math.sqrt(520000 / (w * h)));
      const cw = Math.max(2, Math.round(w * scale)), ch = Math.max(2, Math.round(h * scale));
      if (canvas.width !== cw || canvas.height !== ch) {
        canvas.width = cw;
        canvas.height = ch;
        g.viewport(0, 0, cw, ch);
      }
      dirty = true;
    };

    // 读到哪儿，天就是哪儿的天
    const target = (): SkyParams => {
      const c = window.scrollY + vh * 0.5;
      if (!bands.length) return { lum: 0.7, lift: 0.2, glow: 0 };
      let i = bands.findIndex((b) => c < b.bottom);
      if (i < 0) i = bands.length - 1;
      const b = bands[i];
      if (b.ramp && i > 0 && i < bands.length - 1) {
        // 入夜的那一段空白：前一节走出视口之后才开始暗，题词进来之前已经暗完
        const k = smooth(b.top + vh * 0.35, b.top + vh * 0.82, c);
        const A = bands[i - 1].sky, B = bands[i + 1].sky;
        return { lum: mix(A.lum, B.lum, k), lift: mix(A.lift, B.lift, k), glow: mix(A.glow, B.glow, k) };
      }
      const B = vh * 0.3;
      const nxt = bands[i + 1], prv = bands[i - 1];
      if (nxt && !nxt.ramp && c > b.bottom - B) {
        const k = smooth(b.bottom - B, b.bottom + B, c);
        return { lum: mix(b.sky.lum, nxt.sky.lum, k), lift: mix(b.sky.lift, nxt.sky.lift, k), glow: mix(b.sky.glow, nxt.sky.glow, k) };
      }
      if (prv && !prv.ramp && !b.ramp && c < b.top + B) {
        const k = smooth(b.top - B, b.top + B, c);
        return { lum: mix(prv.sky.lum, b.sky.lum, k), lift: mix(prv.sky.lift, b.sky.lift, k), glow: mix(prv.sky.glow, b.sky.glow, k) };
      }
      return b.sky;
    };

    const cur: SkyParams = { lum: 0.7, lift: 0.2, glow: 0 };
    let first = true;
    let dirty = true;
    let raf = 0;
    let last = 0;
    let t = 37.0; // 云的时间
    let lastY = window.scrollY;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");

    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      if (document.hidden) return;
      const frozen = stillRef.current || reduce.matches;
      const dt = now - last;
      if (!frozen && dt < 32) return; // 约 30 帧，云不需要更快
      const tg = target();
      // 一步跳出很远（目录跳转、带锚点打开、刷新后恢复位置）时，天直接到位，
      // 不让“夜里的浅色字压在还没暗下来的灰天上”这种瞬间出现
      const sy = window.scrollY;
      const jump = Math.abs(sy - lastY) > vh * 1.5;
      lastY = sy;
      const k = first || frozen || jump ? 1 : 0.16;
      const moved =
        Math.abs(tg.lum - cur.lum) + Math.abs(tg.lift - cur.lift) + Math.abs(tg.glow - cur.glow) > 0.0006;
      if (frozen && !dirty && !moved) return;
      cur.lum += (tg.lum - cur.lum) * k;
      cur.lift += (tg.lift - cur.lift) * k;
      cur.glow += (tg.glow - cur.glow) * k;
      first = false;
      if (!frozen) t += Math.min(dt, 100) / 1000;
      last = now;
      dirty = false;
      g.uniform2f(uRes, canvas.width, canvas.height);
      g.uniform1f(uT, t);
      g.uniform1f(uLum, cur.lum);
      g.uniform1f(uLift, cur.lift);
      g.uniform1f(uGlow, cur.glow);
      g.uniform1f(uY, window.scrollY / Math.max(1, vh));
      g.drawArrays(g.TRIANGLES, 0, 3);
    };

    const onScroll = () => {
      dirty = true;
    };
    measure();
    raf = requestAnimationFrame(frame);
    window.addEventListener("resize", measure);
    window.addEventListener("scroll", onScroll, { passive: true });
    const ro = new ResizeObserver(measure);
    ro.observe(document.body);
    const onLost = (e: Event) => {
      e.preventDefault();
      canvas.style.display = "none";
      document.documentElement.classList.remove("has-sky");
    };
    canvas.addEventListener("webglcontextlost", onLost);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", measure);
      window.removeEventListener("scroll", onScroll);
      ro.disconnect();
      canvas.removeEventListener("webglcontextlost", onLost);
      document.documentElement.classList.remove("has-sky");
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return <canvas ref={ref} className="sky" aria-hidden="true" />;
}
