import { useEffect, useRef } from "react";
import type { Theme } from "../lib/hooks";

const VERT = `attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}`;

const FRAG = `
precision mediump float;
uniform vec2 u_res;
uniform float u_time;
uniform float u_theme;
uniform float u_cage;
uniform float u_break;
uniform float u_scroll;
uniform vec2 u_mouse;

float hash(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
float noise(vec2 p){
  vec2 i=floor(p), f=fract(p);
  vec2 u=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1.,0.)),u.x), mix(hash(i+vec2(0.,1.)),hash(i+vec2(1.,1.)),u.x), u.y);
}
float fbm(vec2 p){
  float v=0., a=.5;
  mat2 m=mat2(1.6,1.2,-1.2,1.6);
  for(int i=0;i<5;i++){ v+=a*noise(p); p=m*p; a*=.5; }
  return v;
}

void main(){
  vec2 uv=gl_FragCoord.xy/u_res;
  float asp=u_res.x/u_res.y;
  vec2 p=vec2(uv.x*asp, uv.y);
  float t=u_time*.035;
  vec2 sp=p+vec2(0., u_scroll*.00006);

  // 域扭曲 fBm（The Book of Shaders · Domain Warping）
  vec2 q=vec2(fbm(sp*1.5+vec2(0.,t)), fbm(sp*1.5+vec2(5.2,1.3-t)));
  vec2 r=vec2(fbm(sp*1.7+1.8*q+vec2(1.7,9.2)+t*.4), fbm(sp*1.7+1.8*q+vec2(8.3,2.8)-t*.3));
  float n=fbm(sp*1.8+2.2*r);

  // ───── 暗色：原始之夜 ─────
  vec3 dBase=vec3(.040,.033,.030);
  vec3 ember=vec3(1.,.45,.18);
  float smoke=smoothstep(.32,.98,n);
  float low=smoothstep(1.05,0.,uv.y);
  vec3 dark=dBase+vec3(.085,.052,.04)*smoke;
  dark+=ember*pow(smoke,3.2)*.30*(.35+.65*low)*(1.-u_cage*.45);
  dark+=vec3(.25,.09,.03)*pow(low,3.)*.10;
  // 鼠标附近的微光
  float md=length((uv-u_mouse)*vec2(asp,1.));
  dark+=ember*.05*smoothstep(.45,0.,md);
  // 上升的火星
  float sparks=0.;
  for(int k=0;k<3;k++){
    float fk=float(k);
    vec2 g=p*vec2(9.+fk*5.,5.+fk*3.)+vec2(fk*13.1, -u_time*(.18+fk*.07));
    vec2 id=floor(g); vec2 f=fract(g);
    float h=hash(id+fk*7.);
    vec2 c=vec2(.2+.6*h, .2+.6*fract(h*17.3));
    c.x+=.12*sin(u_time*.7+h*20.);
    float d=length(f-c);
    float on=step(.86,h);
    sparks+=on*smoothstep(.07-fk*.015,0.,d)*(.6+.4*sin(u_time*3.+h*40.));
  }
  dark+=ember*sparks*(.25+.75*low)*.9*(1.-u_cage*.7);
  dark*=mix(1., smoothstep(1.25,.25,length((uv-.5)*vec2(asp*.8,1.))), .65);

  // ───── 亮色：宣纸与墨 ─────
  vec3 paper=vec3(.937,.910,.862);
  float fiber=noise(p*vec2(420.,60.))*.5+noise(p*vec2(60.,420.))*.5;
  float blot=fbm(p*6.+3.);
  vec3 light=paper;
  light-=vec3(.035,.045,.06)*smoothstep(.42,1.,n);
  light-=vec3(.02,.03,.04)*smoothstep(.55,.9,blot)*.6;
  light+= (fiber-.5)*.022;
  light=mix(light, vec3(.68,.62,.56), smoothstep(.66,1.,n)*.22);
  float edge=length((uv-.5)*vec2(1.,1.1));
  light-=vec3(.05,.06,.075)*pow(edge*1.25,3.);

  vec3 col=mix(dark, light, u_theme);

  // ───── 樊笼：竖栏与横箍 ─────
  if(u_cage>.001){
    float cells=asp>1.? 11.: 6.;
    float bend=u_break*.55*sign(uv.x-.5)*pow(abs(uv.y-.5)*2.,2.)*(1.-abs(uv.x-.5)*.6);
    float wob=(noise(vec2(uv.y*4.,t*4.))-.5)*.004;
    float x=(uv.x+bend+wob)*cells;
    float px=u_res.x/cells;
    float dx=abs(fract(x)-.5)*px;
    float bar=1.-smoothstep(.5,1.6,dx);
    // 横箍（较疏）
    float hy=uv.y*4.+.5;
    float dy=abs(fract(hy)-.5)*(u_res.y/4.);
    float hoop=(1.-smoothstep(.4,1.3,dy))*.7;
    float lines=max(bar,hoop);
    // 撕裂：按段消失
    float seg=noise(vec2(floor(x)*3.7, uv.y*6.+floor(x)));
    float torn=smoothstep(u_break*1.15-.12, u_break*1.15, seg);
    lines*=mix(1., torn, step(.001,u_break));
    // 阅读区内减弱，保证正文清晰
    float centerMask=mix(.28,1.,smoothstep(.16,.42,abs(uv.x-.5)));
    float amt=u_cage*(1.-u_break*.8)*centerMask;
    vec3 darkLine=vec3(.95,.55,.30);
    vec3 lightLine=vec3(.15,.21,.34);
    vec3 lc=mix(darkLine, lightLine, u_theme);
    float alpha=mix(.11,.15,u_theme)*amt*lines;
    col=mix(col, lc, alpha);
    // 断口处的余烬（暗色）
    float rim=smoothstep(.1,0.,abs(seg-u_break*1.15+.06))*bar*u_break*(1.-u_theme);
    col+=ember*rim*.35*u_cage;
  }

  // 抖动，消除色带
  col+= (hash(gl_FragCoord.xy+u_time)-.5)/255.;
  gl_FragColor=vec4(col,1.);
}
`;

type Props = { theme: Theme };

export default function ShaderBackground({ theme }: Props) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const themeRef = useRef(theme === "light" ? 1 : 0);
  themeRef.current = theme === "light" ? 1 : 0;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let gl: WebGLRenderingContext | null = null;
    try {
      gl = (canvas.getContext("webgl", { antialias: false, alpha: false, powerPreference: "low-power" }) ||
        canvas.getContext("experimental-webgl")) as WebGLRenderingContext | null;
    } catch {
      gl = null;
    }
    if (!gl) {
      canvas.style.display = "none";
      return;
    }
    const g = gl;
    const compile = (type: number, src: string) => {
      const s = g.createShader(type)!;
      g.shaderSource(s, src);
      g.compileShader(s);
      if (!g.getShaderParameter(s, g.COMPILE_STATUS)) {
        console.warn(g.getShaderInfoLog(s));
        return null;
      }
      return s;
    };
    const vs = compile(g.VERTEX_SHADER, VERT);
    const fs = compile(g.FRAGMENT_SHADER, FRAG);
    if (!vs || !fs) {
      canvas.style.display = "none";
      return;
    }
    const prog = g.createProgram()!;
    g.attachShader(prog, vs);
    g.attachShader(prog, fs);
    g.linkProgram(prog);
    if (!g.getProgramParameter(prog, g.LINK_STATUS)) {
      canvas.style.display = "none";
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
    const uRes = U("u_res"),
      uTime = U("u_time"),
      uTheme = U("u_theme"),
      uCage = U("u_cage"),
      uBreak = U("u_break"),
      uScroll = U("u_scroll"),
      uMouse = U("u_mouse");

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let w = 0,
      h = 0;
    const resize = () => {
      const vw = window.innerWidth,
        vh = window.innerHeight;
      // 半分辨率渲染 + 像素上限，保证手机流畅
      let s = vw < 768 ? 0.5 : 0.6;
      const maxPx = 1_100_000;
      if (vw * vh * s * s > maxPx) s = Math.sqrt(maxPx / (vw * vh));
      w = Math.max(2, Math.round(vw * s));
      h = Math.max(2, Math.round(vh * s));
      canvas.width = w;
      canvas.height = h;
      g.viewport(0, 0, w, h);
    };
    resize();

    // 樊笼强度随章节推进
    const ramp = (a: number, b: number, x: number) => Math.min(1, Math.max(0, (x - a) / (b - a)));
    const docY = (id: string) => {
      const el = document.getElementById(id);
      return el ? el.getBoundingClientRect().top + window.scrollY : NaN;
    };
    let marks = { c2: NaN, c3: NaN, c5: NaN, fin: NaN };
    const measure = () => {
      marks = { c2: docY("ch-2"), c3: docY("ch-3"), c5: docY("ch-5"), fin: docY("finale") };
    };
    measure();
    const mt = window.setInterval(measure, 1500);

    let mouse = [0.5, 0.5],
      mouseT = [0.5, 0.5];
    const onMove = (e: PointerEvent) => {
      mouseT = [e.clientX / window.innerWidth, 1 - e.clientY / window.innerHeight];
    };
    window.addEventListener("pointermove", onMove, { passive: true });

    let cage = 0,
      brk = 0,
      th = themeRef.current;
    let raf = 0;
    const start = performance.now();
    let last = 0;
    let visible = true;
    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      if (!visible) return;
      if (now - last < 1000 / 40) return; // ≈40fps 足够流畅且省电
      last = now;
      const y = window.scrollY + window.innerHeight * 0.5;
      let cT = 0,
        bT = 0;
      if (!isNaN(marks.c2)) {
        cT = ramp(marks.c2 - window.innerHeight * 0.3, marks.c3, y);
        bT = ramp(marks.c5 + window.innerHeight * 0.4, marks.fin + window.innerHeight * 0.6, y);
      }
      cage += (cT - cage) * 0.06;
      brk += (bT - brk) * 0.06;
      th += (themeRef.current - th) * 0.08;
      mouse = [mouse[0] + (mouseT[0] - mouse[0]) * 0.05, mouse[1] + (mouseT[1] - mouse[1]) * 0.05];
      const tt = reduce ? 12 : (now - start) / 1000;
      g.uniform2f(uRes, w, h);
      g.uniform1f(uTime, tt);
      g.uniform1f(uTheme, th);
      g.uniform1f(uCage, cage);
      g.uniform1f(uBreak, brk);
      g.uniform1f(uScroll, window.scrollY);
      g.uniform2f(uMouse, mouse[0], mouse[1]);
      g.drawArrays(g.TRIANGLES, 0, 3);
    };
    raf = requestAnimationFrame(frame);
    const onVis = () => {
      visible = document.visibilityState !== "hidden";
    };
    document.addEventListener("visibilitychange", onVis);
    window.addEventListener("resize", resize);
    window.addEventListener("resize", measure);
    return () => {
      cancelAnimationFrame(raf);
      clearInterval(mt);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("resize", resize);
      window.removeEventListener("resize", measure);
      document.removeEventListener("visibilitychange", onVis);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden
      className="pointer-events-none fixed inset-0 z-0 h-full w-full"
      style={{ width: "100vw", height: "100lvh" }}
    />
  );
}
