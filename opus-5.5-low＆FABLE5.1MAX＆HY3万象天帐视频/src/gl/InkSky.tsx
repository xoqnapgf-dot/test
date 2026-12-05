import { useEffect, useRef } from 'react';

export interface SkyParams { grid: number; gold: number; flood: number; warm: number; red: number }

const VERT = `attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}`;
const FRAG = `precision highp float;
uniform vec2 uRes;uniform float uTime,uGrid,uGold,uFlood,uWarm,uRed;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float v=0.,a=.5;mat2 m=mat2(1.6,1.2,-1.2,1.6);for(int i=0;i<6;i++){v+=a*n(p);p=m*p;a*=.5;}return v;}
void main(){
 vec2 uv=gl_FragCoord.xy/uRes;vec2 q=(gl_FragCoord.xy-.5*uRes)/uRes.y;
 float t=uTime*.03;
 vec2 w=vec2(fbm(q*1.6+t),fbm(q*1.6-t+3.1));
 float ink=fbm(q*2.2+w*1.8+vec2(t*.6,-t*.4));
 vec3 paper=mix(vec3(.028,.024,.02),vec3(.085,.068,.05),smoothstep(.25,.85,ink));
 paper=mix(paper,paper*vec3(1.25,1.0,.8),uWarm);
 // wash bleeding edges
 float edge=smoothstep(.02,.0,abs(ink-.52));paper+=edge*vec3(.05,.04,.025);
 // ledger rules
 float colW=uRes.y/9.;float gx=abs(fract(gl_FragCoord.x/colW)-.5)*colW;float gy=abs(fract(gl_FragCoord.y/(colW*.25))-.5)*colW*.25;
 float rule=smoothstep(1.3,.0,gx)*.55+smoothstep(.8,.0,gy)*.12;
 paper+=rule*uGrid*vec3(.33,.07,.04)*(.5+.5*n(gl_FragCoord.xy*.01));
 // molten spine
 float sx=abs(q.x);float flow=fbm(vec2(q.x*7.,q.y*2.5-uTime*.35))*.9+fbm(vec2(q.x*16.,q.y*5.-uTime*.6))*.4;
 float band=smoothstep(.07,.0,sx-flow*.025);
 vec3 gold=mix(vec3(.55,.32,.08),vec3(1.,.82,.45),smoothstep(.45,1.,flow));
 paper=mix(paper,gold*(.7+.6*flow),band*uGold);
 paper+=uGold*vec3(.32,.2,.06)*exp(-sx*9.)*.5;
 // gold dust
 vec2 g=gl_FragCoord.xy/uRes.y*vec2(60.,60.);g.y-=uTime*.9;vec2 gi=floor(g);float r=h(gi);
 float tw=.5+.5*sin(uTime*2.+r*40.);float sp=smoothstep(.12,.0,length(fract(g)-.5-vec2(r-.5,0.)*.6))*step(.985,r)*tw;
 paper+=sp*vec3(1.,.78,.4)*.55;
 // vermilion haze
 paper+=uRed*vec3(.35,.04,.02)*smoothstep(.9,.1,length(q))*(.6+.4*ink);
 // ink flood transition
 float fl=fbm(q*3.+uTime*.2)*.55+length(q)*.9;float m=smoothstep(uFlood*1.6-.08,uFlood*1.6,fl);
 float rim=smoothstep(.05,0.,abs(fl-uFlood*1.6))*step(.01,uFlood)*step(uFlood,.98);
 paper=mix(vec3(.006,.005,.004),paper,m)+rim*vec3(.8,.55,.2)*.35;
 // vignette + grain
 paper*=smoothstep(1.25,.25,length(q*vec2(.85,1.1)));
 paper+=(h(gl_FragCoord.xy+fract(uTime))-.5)*.022;
 gl_FragColor=vec4(paper,1.);
}`;

export default function InkSky({ params, time }: { params: SkyParams; time: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const st = useRef<{ gl: WebGLRenderingContext; u: Record<string, WebGLUniformLocation | null> } | null>(null);
  const live = useRef({ params, time });
  live.current = { params, time };

  useEffect(() => {
    const cv = ref.current!;
    const gl = cv.getContext('webgl', { antialias: false, premultipliedAlpha: false });
    if (!gl) return;
    const sh = (type: number, src: string) => { const s = gl.createShader(type)!; gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.warn(gl.getShaderInfoLog(s)); return s; };
    const pr = gl.createProgram()!; gl.attachShader(pr, sh(gl.VERTEX_SHADER, VERT)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FRAG)); gl.linkProgram(pr); gl.useProgram(pr);
    const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const u: Record<string, WebGLUniformLocation | null> = {};
    ['uRes', 'uTime', 'uGrid', 'uGold', 'uFlood', 'uWarm', 'uRed'].forEach((k) => (u[k] = gl.getUniformLocation(pr, k)));
    st.current = { gl, u };
    const resize = () => { const s = Math.min(Math.min(window.devicePixelRatio || 1, 1.25) * 0.8, 1500 / innerWidth); cv.width = Math.round(innerWidth * s); cv.height = Math.round(innerHeight * s); gl.viewport(0, 0, cv.width, cv.height); };
    resize(); addEventListener('resize', resize);
    let raf = 0; const t0 = performance.now();
    const draw = () => {
      const { params: p, time: tt } = live.current;
      gl.uniform2f(u.uRes, cv.width, cv.height); gl.uniform1f(u.uTime, tt + (performance.now() - t0) / 1000 * 0.15);
      gl.uniform1f(u.uGrid, p.grid); gl.uniform1f(u.uGold, p.gold); gl.uniform1f(u.uFlood, p.flood); gl.uniform1f(u.uWarm, p.warm); gl.uniform1f(u.uRed, p.red);
      gl.drawArrays(gl.TRIANGLES, 0, 3); raf = requestAnimationFrame(draw);
    };
    draw();
    return () => { cancelAnimationFrame(raf); removeEventListener('resize', resize); };
  }, []);
  return <canvas ref={ref} className="fixed inset-0 w-full h-full" style={{ background: '#070605' }} />;
}
