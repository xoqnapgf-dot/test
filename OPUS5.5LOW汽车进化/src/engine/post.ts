const VERT = `
attribute vec2 aPos;
varying vec2 vUv;
void main(){ vUv = aPos*0.5+0.5; gl_Position = vec4(aPos,0.0,1.0); }
`

const FRAG = `
precision highp float;
varying vec2 vUv;
uniform sampler2D uA;
uniform sampler2D uB;
uniform vec2 uRes;
uniform float uTime;
uniform float uSa;
uniform float uSb;
uniform float uMix;
uniform float uType;
uniform vec2 uCenter;

float hash(vec2 p){ p = fract(p*vec2(123.34,456.21)); p += dot(p,p+45.32); return fract(p.x*p.y); }
float noise(vec2 p){
  vec2 i=floor(p), f=fract(p);
  float a=hash(i), b=hash(i+vec2(1,0)), c=hash(i+vec2(0,1)), d=hash(i+vec2(1,1));
  vec2 u=f*f*(3.0-2.0*f);
  return mix(mix(a,b,u.x),mix(c,d,u.x),u.y);
}
float fbm(vec2 p){ float v=0.0, a=0.5; for(int i=0;i<4;i++){ v+=a*noise(p); p*=2.03; a*=0.5; } return v; }
float lum(vec3 c){ return dot(c, vec3(0.299,0.587,0.114)); }
vec3 sat(vec3 c, float s){ float l=lum(c); return mix(vec3(l), c, s); }

float sobel(sampler2D t, vec2 uv, float r){
  vec2 px = r/uRes;
  float tl=lum(texture2D(t,uv+px*vec2(-1, 1)).rgb);
  float  l=lum(texture2D(t,uv+px*vec2(-1, 0)).rgb);
  float bl=lum(texture2D(t,uv+px*vec2(-1,-1)).rgb);
  float  tp=lum(texture2D(t,uv+px*vec2( 0, 1)).rgb);
  float  bt=lum(texture2D(t,uv+px*vec2( 0,-1)).rgb);
  float tr=lum(texture2D(t,uv+px*vec2( 1, 1)).rgb);
  float  rr=lum(texture2D(t,uv+px*vec2( 1, 0)).rgb);
  float br=lum(texture2D(t,uv+px*vec2( 1,-1)).rgb);
  float gx = -tl-2.0*l-bl+tr+2.0*rr+br;
  float gy = -bl-2.0*bt-br+tl+2.0*tp+tr;
  return clamp(length(vec2(gx,gy)),0.0,1.0);
}
vec3 blur5(sampler2D t, vec2 uv, float r){
  vec2 px=r/uRes;
  return (texture2D(t,uv).rgb*2.0 + texture2D(t,uv+vec2(px.x,0.)).rgb + texture2D(t,uv-vec2(px.x,0.)).rgb
         + texture2D(t,uv+vec2(0.,px.y)).rgb + texture2D(t,uv-vec2(0.,px.y)).rgb)/6.0;
}
float paperTex(vec2 uv){
  vec2 a = uv*vec2(uRes.x/uRes.y,1.0);
  return 0.92 + 0.06*fbm(a*7.0) + 0.03*noise(uv*uRes*0.45) - 0.02*noise(vec2(uv.x*uRes.x*0.02, uv.y*uRes.y*0.9));
}

/* 0: charcoal & graphite on old paper */
vec3 sCharcoal(sampler2D t, vec2 uv){
  vec3 c = texture2D(t,uv).rgb;
  vec2 p = uv*uRes;
  float l = lum(c);
  float e = sobel(t,uv,1.3);
  float d = 1.0 - smoothstep(0.12, 0.95, l);
  float n = noise(p*0.03)*3.0;
  float h1 = abs(sin((p.x+p.y)*0.5 + n));
  float h2 = abs(sin((p.x-p.y)*0.5 + n*1.3));
  float ink = 0.0;
  ink += step(0.22,d)*(1.0-smoothstep(0.0,0.42,h1))*0.55;
  ink += step(0.5,d)*(1.0-smoothstep(0.0,0.42,h2))*0.55;
  ink += smoothstep(0.08,0.45,e)*(0.65+0.5*noise(p*0.35));
  ink = clamp(ink*(0.8+0.35*noise(p*0.6)),0.0,1.0);
  vec3 paper = vec3(0.95,0.89,0.76)*paperTex(uv);
  vec3 wash = mix(vec3(1.0), sat(c,0.55)*1.15, 0.35);
  vec3 col = paper*wash*(1.0 - ink*0.86);
  col = mix(col, col*vec3(0.92,0.85,0.75), smoothstep(0.55,0.8,fbm(uv*3.0))*0.35);
  return col;
}

/* 1: watercolour */
vec3 sWater(sampler2D t, vec2 uv){
  vec2 w = vec2(fbm(uv*5.0+uTime*0.03), fbm(uv*5.0+7.3-uTime*0.02)) - 0.5;
  vec2 uv2 = uv + w*0.009;
  vec3 c = mix(texture2D(t,uv2).rgb, blur5(t,uv2,3.0), 0.65);
  float e = sobel(t,uv2,2.0);
  c = 1.0 - (1.0-c)*0.82;
  c = mix(c, c*c*1.05, smoothstep(0.06,0.5,e)*0.75);
  c *= 0.9 + 0.14*noise(uv*uRes*0.22);
  c = mix(c, c*0.88, smoothstep(0.55,0.78,fbm(uv*3.2+2.0))*0.5);
  float pencil = smoothstep(0.25,0.6,sobel(t,uv,1.0));
  c *= 1.0 - pencil*0.22;
  return c*vec3(1.0,0.99,0.96)*paperTex(uv*1.3);
}

/* 2: woodcut / linocut */
vec3 sWood(sampler2D t, vec2 uv){
  vec2 p = uv*uRes;
  vec3 c = blur5(t,uv,1.5);
  float l = lum(c);
  float n = fbm(uv*vec2(4.0,3.0))*7.0;
  float g = sin(p.y*0.42 + n + sin(p.x*0.012)*3.0)*0.5+0.5;
  float dark = 1.0 - l;
  float ink = step(g, dark*1.25 - 0.12);
  float e = sobel(t,uv,1.6);
  ink = max(ink, smoothstep(0.18,0.4,e));
  ink *= step(0.1, noise(p*0.45));
  vec3 paper = vec3(0.96,0.9,0.78)*paperTex(uv);
  vec3 spot = floor(sat(c,1.3)*3.0+0.5)/3.0;
  float s = max(max(c.r,c.g),c.b) - min(min(c.r,c.g),c.b);
  vec3 base = mix(paper, paper*spot*1.1, clamp(s*1.6,0.0,0.7));
  return mix(base, vec3(0.13,0.08,0.07), ink*0.95);
}

/* 3: pop-art halftone */
vec3 sPop(sampler2D t, vec2 uv){
  vec2 p = uv*uRes;
  vec3 c;
  c.r = texture2D(t, uv + vec2(1.6,0.0)/uRes).r;
  c.g = texture2D(t, uv).g;
  c.b = texture2D(t, uv - vec2(1.2,0.6)/uRes).b;
  vec3 post = floor(sat(c,1.5)*4.0+0.5)/4.0;
  float l = lum(c);
  mat2 R = mat2(0.707,-0.707,0.707,0.707);
  vec2 g = R*p/9.0;
  float d = length(fract(g)-0.5);
  float r = sqrt(clamp(1.0-l,0.0,1.0))*0.6;
  float dots = smoothstep(r+0.07, r-0.07, d);
  vec3 col = mix(post, post*0.3, dots*0.8);
  vec2 g2 = p/6.0;
  float d2 = length(fract(g2)-0.5);
  col = mix(col, col*vec3(1.0,0.75,0.85), smoothstep(0.24,0.18,d2)*smoothstep(0.6,0.85,l)*0.6);
  float e = sobel(t,uv,2.0);
  col = mix(col, vec3(0.08,0.06,0.1), smoothstep(0.15,0.32,e));
  return col*vec3(1.0,0.98,0.92);
}

/* 4: wax crayon */
vec3 sCrayon(sampler2D t, vec2 uv){
  vec2 p = uv*uRes;
  mat2 R = mat2(0.877,-0.479,0.479,0.877);
  vec2 q = R*p;
  float n = noise(vec2(q.x*0.5, q.y*0.07));
  float n2 = noise(vec2(q.x*0.09, q.y*0.9)+3.0);
  float tooth = noise(p*0.55)*0.6 + noise(p*1.7)*0.4;
  vec3 c = texture2D(t, uv + (vec2(n,n2)-0.5)*2.5/uRes).rgb;
  vec3 col = sat(c,1.25)*(0.82+0.3*n);
  vec3 paper = vec3(0.99,0.96,0.9)*paperTex(uv);
  float m = smoothstep(0.58,0.9, tooth + lum(c)*0.25)*0.7;
  col = mix(col, paper, m);
  float e = sobel(t,uv,1.8);
  col = mix(col, c*0.42, smoothstep(0.1,0.45,e)*(0.55+0.6*n2));
  return col;
}

/* 5: pixel art + neon CRT */
vec3 sPixel(sampler2D t, vec2 uv){
  float bs = max(4.0, floor(uRes.y/170.0));
  vec2 cell = floor(uv*uRes/bs);
  vec2 uq = (cell+0.5)*bs/uRes;
  vec3 c;
  c.r = texture2D(t, uq + vec2(bs*0.35,0.0)/uRes).r;
  c.g = texture2D(t, uq).g;
  c.b = texture2D(t, uq - vec2(bs*0.35,0.0)/uRes).b;
  c = floor(pow(c, vec3(1.15))*5.0+0.5)/5.0;
  c *= vec3(1.0,0.9,1.15);
  float e = sobel(t,uq,bs);
  vec3 neon = mix(vec3(0.2,0.95,1.0), vec3(1.0,0.3,0.85), 0.5+0.5*sin(uv.x*6.0+uTime));
  c += e*neon*1.1;
  vec3 glow = vec3(0.0);
  for(int i=0;i<8;i++){
    float a = float(i)*0.785;
    vec3 s = texture2D(t, uv + vec2(cos(a),sin(a))*14.0/uRes).rgb;
    glow += max(s - 0.6, 0.0);
  }
  c += glow*0.35*vec3(1.0,0.6,1.0);
  vec2 f = fract(uv*uRes/bs);
  c *= 0.82 + 0.18*step(0.12, min(f.x,f.y));
  c *= 0.86 + 0.14*sin(uv.y*uRes.y*1.6);
  return c;
}

/* 6: holographic glass & light */
vec3 sGlass(sampler2D t, vec2 uv){
  vec2 dir = uv - 0.5;
  vec2 wob = vec2(noise(uv*6.0+uTime*0.4), noise(uv*6.0-uTime*0.35+4.0))-0.5;
  vec2 u2 = uv + wob*0.004;
  vec3 c;
  c.r = texture2D(t, u2 + dir*0.007).r;
  c.g = texture2D(t, u2).g;
  c.b = texture2D(t, u2 - dir*0.007).b;
  vec3 glow = vec3(0.0);
  for(int i=0;i<8;i++){
    float a = float(i)*0.785 + 0.3;
    glow += texture2D(t, uv + vec2(cos(a),sin(a))*7.0/uRes).rgb;
    glow += texture2D(t, uv + vec2(cos(a),sin(a))*18.0/uRes).rgb*0.6;
  }
  glow /= 12.8;
  float l = lum(c);
  float e = sobel(t,uv,1.2);
  vec3 irid = 0.5+0.5*cos(6.2831*(l*1.2 + uv.x*0.5 + uv.y*0.3 + uTime*0.08 + vec3(0.0,0.33,0.67)));
  vec3 col = mix(c, c*0.82 + irid*0.28, 0.45);
  col += max(glow-0.55,0.0)*0.9;
  col += smoothstep(0.1,0.5,e)*mix(irid, vec3(1.0), 0.4)*0.85;
  float sh = abs(fract(uv.x*0.7 - uv.y*0.4 - uTime*0.05)-0.5);
  col += smoothstep(0.06,0.0,sh-0.17)*0.08;
  col += 0.07*pow(noise(uv*9.0+uTime*0.25),3.0);
  return col;
}

/* 7: chalk pastel on midnight paper */
vec3 sChalk(sampler2D t, vec2 uv){
  vec2 p = uv*uRes;
  vec3 c = texture2D(t,uv).rgb;
  float e = sobel(t,uv,1.4);
  float grain = noise(p*0.6)*0.6 + noise(p*0.15)*0.4;
  vec3 col = sat(c,0.9)*0.92;
  float chalk = smoothstep(0.08,0.45,e)*smoothstep(0.25,0.75,grain);
  col = mix(col, vec3(0.97,0.94,0.85), chalk*0.9);
  col *= 0.88 + 0.16*grain;
  float s = abs(sin((p.x+p.y*0.3)*0.35 + noise(p*0.02)*4.0));
  col = mix(col, col*1.18, (1.0-smoothstep(0.0,0.3,s))*0.25);
  return col;
}

vec3 styleOf(float s, sampler2D t, vec2 uv){
  if (s < 0.5) return sCharcoal(t,uv);
  if (s < 1.5) return sWater(t,uv);
  if (s < 2.5) return sWood(t,uv);
  if (s < 3.5) return sPop(t,uv);
  if (s < 4.5) return sCrayon(t,uv);
  if (s < 5.5) return sPixel(t,uv);
  if (s < 6.5) return sGlass(t,uv);
  return sChalk(t,uv);
}

void main(){
  vec2 uv = vUv;
  float asp = uRes.x/uRes.y;
  vec3 col;
  if (uMix <= 0.0001) {
    col = styleOf(uSa, uA, uv);
  } else {
    float field; float edge; vec3 bandCol;
    if (uType < 0.5) {               // ink wash wipe from the road ahead
      field = (1.0-uv.x)*0.85 + (fbm(uv*vec2(3.0,4.0))-0.5)*0.5;
      edge = mix(-0.35, 1.2, uMix);
      bandCol = vec3(1.0,0.75,0.35);
    } else if (uType < 1.5) {        // bloom from the car
      vec2 d = (uv-uCenter)*vec2(asp,1.0);
      field = length(d)*0.62 + (fbm(uv*4.0+3.0)-0.5)*0.32;
      edge = mix(-0.2, 1.35, uMix);
      bandCol = vec3(1.0,0.85,0.5);
    } else if (uType < 2.5) {        // paint drips from above
      float drip = noise(vec2(uv.x*16.0, 0.0))*0.35 + noise(vec2(uv.x*55.0,1.0))*0.1;
      field = (1.0-uv.y)*0.8 + drip + (fbm(uv*5.0)-0.5)*0.15;
      edge = mix(-0.2, 1.35, uMix);
      bandCol = vec3(1.0,0.5,0.75);
    } else {                         // pixel dissolve
      vec2 cell = floor(uv*uRes/18.0);
      field = hash(cell)*0.55 + (1.0-uv.x)*0.45;
      edge = mix(-0.05, 1.05, uMix);
      bandCol = vec3(0.3,0.95,1.0);
    }
    float k = field - edge;
    float band = smoothstep(0.07, 0.0, abs(k));
    vec2 duv = uv + vec2(0.0, band*0.006);
    vec3 a = styleOf(uSa, uA, duv);
    vec3 b = styleOf(uSb, uB, duv);
    float m = smoothstep(0.012, -0.012, k);
    col = mix(a, b, m);
    float sparkle = step(0.93, hash(floor(uv*uRes/3.0) + floor(uTime*20.0)));
    col += bandCol*band*(0.55 + 0.6*sparkle);
    col = mix(col, col*0.75, smoothstep(0.02,0.0,abs(k-0.03))*0.4);
  }
  // global: soft vignette + fine grain
  vec2 vq = uv-0.5;
  col *= 1.0 - dot(vq*vec2(asp*0.6,1.0), vq*vec2(asp*0.6,1.0))*0.55;
  col += (hash(uv*uRes + fract(uTime)*91.0)-0.5)*0.035;
  gl_FragColor = vec4(clamp(col,0.0,1.0),1.0);
}
`

export interface PostParams {
  time: number
  sa: number
  sb: number
  mix: number
  type: number
  center: [number, number]
}

export class Post {
  gl: WebGLRenderingContext
  prog: WebGLProgram
  texA: WebGLTexture
  texB: WebGLTexture
  loc: Record<string, WebGLUniformLocation | null> = {}

  static create(canvas: HTMLCanvasElement): Post | null {
    try {
      const gl = canvas.getContext('webgl', { antialias: false, premultipliedAlpha: false, preserveDrawingBuffer: false }) as WebGLRenderingContext | null
      if (!gl) return null
      return new Post(gl)
    } catch (e) {
      console.warn(e)
      return null
    }
  }

  constructor(gl: WebGLRenderingContext) {
    this.gl = gl
    const sh = (type: number, src: string) => {
      const s = gl.createShader(type)!
      gl.shaderSource(s, src)
      gl.compileShader(s)
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) || 'shader')
      return s
    }
    const p = gl.createProgram()!
    gl.attachShader(p, sh(gl.VERTEX_SHADER, VERT))
    gl.attachShader(p, sh(gl.FRAGMENT_SHADER, FRAG))
    gl.linkProgram(p)
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p) || 'link')
    this.prog = p
    gl.useProgram(p)
    const buf = gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER, buf)
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW)
    const a = gl.getAttribLocation(p, 'aPos')
    gl.enableVertexAttribArray(a)
    gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0)
    const mk = () => {
      const t = gl.createTexture()!
      gl.bindTexture(gl.TEXTURE_2D, t)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
      return t
    }
    this.texA = mk()
    this.texB = mk()
    for (const n of ['uA', 'uB', 'uRes', 'uTime', 'uSa', 'uSb', 'uMix', 'uType', 'uCenter']) this.loc[n] = gl.getUniformLocation(p, n)
    gl.uniform1i(this.loc.uA, 0)
    gl.uniform1i(this.loc.uB, 1)
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true)
  }

  upload(which: 0 | 1, src: HTMLCanvasElement) {
    const gl = this.gl
    gl.activeTexture(which === 0 ? gl.TEXTURE0 : gl.TEXTURE1)
    gl.bindTexture(gl.TEXTURE_2D, which === 0 ? this.texA : this.texB)
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src)
  }

  render(w: number, h: number, p: PostParams) {
    const gl = this.gl
    gl.viewport(0, 0, w, h)
    gl.useProgram(this.prog)
    gl.uniform2f(this.loc.uRes, w, h)
    gl.uniform1f(this.loc.uTime, p.time)
    gl.uniform1f(this.loc.uSa, p.sa)
    gl.uniform1f(this.loc.uSb, p.sb)
    gl.uniform1f(this.loc.uMix, p.mix)
    gl.uniform1f(this.loc.uType, p.type)
    gl.uniform2f(this.loc.uCenter, p.center[0], p.center[1])
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)
  }
}
