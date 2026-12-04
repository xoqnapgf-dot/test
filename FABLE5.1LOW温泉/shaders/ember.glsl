// ---- VERTEX ----
varying vec3 vObj;
varying vec3 vN;
void main(){
  vObj = position;
  vN = normalize(normalMatrix * normal);
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
// ---- FRAGMENT ----
uniform float uTime;
uniform float uHeat;      // 0 cold ash, 1 full burn
varying vec3 vObj;
varying vec3 vN;
float hash13(vec3 p3){ p3 = fract(p3*0.1031); p3 += dot(p3, p3.zyx+31.32); return fract((p3.x+p3.y)*p3.z); }
vec3 hash33(vec3 p3){ p3 = fract(p3*vec3(0.1031,0.1030,0.0973)); p3 += dot(p3, p3.yxz+33.33); return fract((p3.xxy+p3.yxx)*p3.zyx); }
float vnoise(vec3 p){
  vec3 i = floor(p); vec3 f = fract(p); f = f*f*(3.0-2.0*f);
  return mix(mix(mix(hash13(i),hash13(i+vec3(1,0,0)),f.x),mix(hash13(i+vec3(0,1,0)),hash13(i+vec3(1,1,0)),f.x),f.y),
             mix(mix(hash13(i+vec3(0,0,1)),hash13(i+vec3(1,0,1)),f.x),mix(hash13(i+vec3(0,1,1)),hash13(i+vec3(1,1,1)),f.x),f.y),f.z);
}
vec3 voronoi(vec3 p){
  vec3 i = floor(p); vec3 f = fract(p); float f1=8.0,f2=8.0; float id=0.0;
  for(int z=-1;z<=1;z++)for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){
    vec3 g=vec3(float(x),float(y),float(z)); vec3 o=hash33(i+g); float d=length(g+o-f);
    if(d<f1){f2=f1;f1=d;id=hash13(i+g);}else if(d<f2){f2=d;}
  }
  return vec3(f1,f2,id);
}
void main(){
  vec3 p = vObj * 2.2;
  vec3 vo = voronoi(p);
  float seam = smoothstep(0.0, 0.18, vo.y - vo.x);       // coal lumps separated by dark seams
  float pulse = 0.5 + 0.5 * sin(uTime * 1.4 + vo.z * 20.0);
  float flicker = vnoise(vec3(p.xz * 2.0, uTime * 2.5)) ;
  float heat = uHeat * (0.55 + 0.45 * pulse) * (0.7 + 0.6 * flicker);
  heat *= 0.3 + 0.7 * vo.z;                               // some coals hotter than others
  vec3 ash = vec3(0.09, 0.07, 0.06);
  vec3 dull = vec3(0.45, 0.08, 0.02);
  vec3 orange = vec3(1.0, 0.36, 0.06);
  vec3 white = vec3(1.0, 0.85, 0.55);
  vec3 col = mix(dull, orange, smoothstep(0.2, 0.6, heat));
  col = mix(col, white, smoothstep(0.65, 1.0, heat));
  col = mix(ash, col, smoothstep(0.02, 0.25, heat));
  col = mix(ash * 0.6, col, seam);                       // seams stay dark
  float intensity = mix(0.2, 4.5, smoothstep(0.0, 1.0, heat)) * seam + 0.05;
  gl_FragColor = vec4(col * intensity, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
