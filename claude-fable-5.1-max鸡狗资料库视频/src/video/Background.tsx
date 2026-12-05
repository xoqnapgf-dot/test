import { useEffect, useRef } from 'react';
import { clock } from './clock';
import { bar, beatPulse, seg, lerp } from './timeline';

/* 情绪曲线：0 = MyGO（蓝 / 薰衣草），1 = Ave Mujica（绯红 / 紫） */
export function moodAt(t: number) {
  if (t < bar(18.5)) return 0;
  if (t < bar(19.3)) return seg(t, bar(18.5), bar(19.3));
  if (t < bar(23)) return 1;
  if (t < bar(24)) return lerp(1, 0.75, seg(t, bar(23), bar(24)));
  if (t < bar(29)) return 0.75;
  if (t < bar(30)) return lerp(0.75, 0.5, seg(t, bar(29), bar(30)));
  return 0.5;
}
export function energyAt(t: number) {
  const pts: [number, number][] = [
    [0, 0.12], [bar(2.5), 0.25], [bar(3), 1], [bar(3.6), 0.6], [bar(6), 0.5], [bar(11), 0.55], [bar(15), 0.85],
    [bar(18.6), 0.3], [bar(19), 1], [bar(19.6), 0.7], [bar(23), 0.35], [bar(29), 0.85], [bar(33), 0.4],
    [bar(36), 0.9], [bar(39), 0.6], [bar(40), 0.9], [bar(41), 0.25],
  ];
  for (let i = 1; i < pts.length; i++) if (t < pts[i][0]) return lerp(pts[i - 1][1], pts[i][1], seg(t, pts[i - 1][0], pts[i][0]));
  return pts[pts.length - 1][1];
}
export const HITS = [bar(3), bar(19), bar(36), bar(40)];
export function flashAt(t: number) {
  let f = 0;
  for (const h of HITS) if (t >= h) f = Math.max(f, Math.exp(-(t - h) * 7));
  return f;
}

const VERT = `attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}`;
const FRAG = `
precision highp float;
uniform float uTime,uMood,uEnergy,uPulse,uFlash;uniform vec2 uRes;
float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);float a=hash(i),b=hash(i+vec2(1,0)),c=hash(i+vec2(0,1)),d=hash(i+vec2(1,1));return mix(mix(a,b,f.x),mix(c,d,f.x),f.y);}
float fbm(vec2 p){float v=0.,a=.5;mat2 m=mat2(1.6,1.2,-1.2,1.6);for(int i=0;i<4;i++){v+=a*noise(p);p=m*p;a*=.5;}return v;}
void main(){
  vec2 p=(gl_FragCoord.xy-.5*uRes)/uRes.y;
  float t=uTime*.045;
  vec2 q=vec2(fbm(p*1.4+t),fbm(p*1.4-t*1.3+5.));
  float f=fbm(p*2.+q*1.6+t*.5);
  vec3 baseA=vec3(.025,.04,.085),fogA1=vec3(.20,.46,.66),fogA2=vec3(.42,.38,.72);
  vec3 baseB=vec3(.07,.018,.045),fogB1=vec3(.58,.09,.20),fogB2=vec3(.36,.11,.46);
  vec3 base=mix(baseA,baseB,uMood);vec3 fog1=mix(fogA1,fogB1,uMood),fog2=mix(fogA2,fogB2,uMood);
  vec3 col=base+fog1*f*(.32+.42*uEnergy)*smoothstep(.15,.9,q.x)+fog2*q.y*f*.38;
  float beams=0.;
  for(int i=0;i<3;i++){float fi=float(i);float cx=-.62+fi*.62+.16*sin(uTime*.27+fi*2.1);float ang=.38*sin(uTime*.19+fi*1.7);
    vec2 d=normalize(vec2(sin(ang),-1.));vec2 o=vec2(cx,.8);vec2 r=p-o;float al=dot(r,d);float pe=abs(dot(r,vec2(-d.y,d.x)));
    float w=.015+al*.13;beams+=(1.-smoothstep(0.,w,pe))*smoothstep(-.1,.45,al)*(1.-smoothstep(.5,1.7,al))*(.55+.45*noise(vec2(al*4.-uTime*.6,fi*7.)));}
  col+=mix(vec3(.5,.76,.96),vec3(.98,.6,.5),uMood)*beams*(.07+.26*uEnergy)*(.75+.5*uPulse);
  float vig=1.-smoothstep(.3,1.4,length(p*vec2(.82,1.08)));
  col*=mix(.5,1.,vig);
  col+=uFlash*vec3(.85,.92,1.)*.85;
  col+=(hash(gl_FragCoord.xy+fract(uTime)*100.)-.5)*.04;
  gl_FragColor=vec4(col,1.);
}`;

export default function Background() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current!;
    const gl = canvas.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'high-performance' });
    if (!gl) { canvas.style.background = 'radial-gradient(ellipse at 50% 30%, #182a44 0%, #0a0d16 60%, #06070b 100%)'; return; }
    const compile = (type: number, src: string) => { const s = gl.createShader(type)!; gl.shaderSource(s, src); gl.compileShader(s); return s; };
    const prog = gl.createProgram()!;
    gl.attachShader(prog, compile(gl.VERTEX_SHADER, VERT));
    gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      // No blank screen on older GPUs or browsers without highp fragment support.
      canvas.style.background = 'radial-gradient(ellipse at 50% 30%, #182a44 0%, #0a0d16 60%, #06070b 100%)';
      return;
    }
    gl.useProgram(prog);
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, 'a');
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const U = (n: string) => gl.getUniformLocation(prog, n);
    const uTime = U('uTime'), uMood = U('uMood'), uEnergy = U('uEnergy'), uPulse = U('uPulse'), uFlash = U('uFlash'), uRes = U('uRes');

    let w = 0, h = 0;
    const resize = () => {
      const scale = Math.min(1, 900 / Math.max(1, window.innerWidth)) * 0.75; // 雾气背景以低分辨率渲染，省电且更柔和
      w = Math.max(2, Math.floor(window.innerWidth * scale));
      h = Math.max(2, Math.floor(window.innerHeight * scale));
      canvas.width = w; canvas.height = h; gl.viewport(0, 0, w, h);
    };
    resize();
    window.addEventListener('resize', resize);
    let raf = 0; let idle = 0;
    const draw = () => {
      const t = clock.t;
      const live = clock.playing || clock.t === 0;
      const anim = live ? t : t + (idle += 1 / 60) * 0.6; // 暂停时背景继续缓慢呼吸
      gl.uniform1f(uTime, anim + 12);
      gl.uniform1f(uMood, moodAt(t));
      const e = energyAt(t);
      gl.uniform1f(uEnergy, e);
      gl.uniform1f(uPulse, clock.playing ? beatPulse(t) * e : 0);
      gl.uniform1f(uFlash, clock.playing || clock.ended ? flashAt(t) : 0);
      gl.uniform2f(uRes, w, h);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);
    return () => { cancelAnimationFrame(raf); window.removeEventListener('resize', resize); gl.getExtension('WEBGL_lose_context')?.loseContext(); };
  }, []);
  return <canvas ref={ref} className="bg-gl" aria-hidden="true" />;
}
