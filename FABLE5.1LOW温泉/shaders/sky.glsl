// ---- VERTEX ----
varying vec3 vDir;
void main(){
  vDir = normalize(position);
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  gl_Position = projectionMatrix * mv;
  gl_Position.z = gl_Position.w; // push to far plane
}
// ---- FRAGMENT ----
uniform float uDay;        // 1 = scorch day, 0 = breath night
uniform vec3 uSunDir;
uniform vec3 uMoonDir;
uniform float uTime;
varying vec3 vDir;
float hash13(vec3 p3){ p3 = fract(p3*0.1031); p3 += dot(p3, p3.zyx+31.32); return fract((p3.x+p3.y)*p3.z); }
float vnoise(vec3 p){
  vec3 i = floor(p); vec3 f = fract(p); f = f*f*(3.0-2.0*f);
  return mix(mix(mix(hash13(i),hash13(i+vec3(1,0,0)),f.x),mix(hash13(i+vec3(0,1,0)),hash13(i+vec3(1,1,0)),f.x),f.y),
             mix(mix(hash13(i+vec3(0,0,1)),hash13(i+vec3(1,0,1)),f.x),mix(hash13(i+vec3(0,1,1)),hash13(i+vec3(1,1,1)),f.x),f.y),f.z);
}
void main(){
  vec3 d = normalize(vDir);
  float h = clamp(d.y, -1.0, 1.0);
  // Day: bleached zenith, warm haze horizon
  vec3 dayZen = vec3(0.46, 0.62, 0.78);
  vec3 dayHor = vec3(0.93, 0.84, 0.68);
  vec3 day = mix(dayHor, dayZen, pow(clamp(h, 0.0, 1.0), 0.55));
  // Night: steel-blue zenith, faint warm ground glow
  vec3 nightZen = vec3(0.025, 0.04, 0.075);
  vec3 nightHor = vec3(0.10, 0.11, 0.14);
  vec3 night = mix(nightHor, nightZen, pow(clamp(h, 0.0, 1.0), 0.6));
  // stars
  vec3 sp = d * 180.0;
  float star = step(0.9975, hash13(floor(sp))) * smoothstep(0.0, 0.25, h);
  star *= 0.6 + 0.4 * sin(uTime * 2.0 + hash13(floor(sp) + 7.0) * 30.0);
  night += vec3(0.8, 0.85, 1.0) * star * 0.9;
  // milky band
  float band = exp(-pow(dot(d, normalize(vec3(0.3, 0.5, -0.8))), 2.0) * 9.0);
  night += vec3(0.08, 0.1, 0.14) * band * vnoise(d * 12.0) * smoothstep(0.0, 0.3, h);
  // sun
  float sunCos = dot(d, normalize(uSunDir));
  float sunDisc = smoothstep(0.9993, 0.9997, sunCos);
  float sunGlow = pow(max(sunCos, 0.0), 24.0) * 0.6 + pow(max(sunCos, 0.0), 4.0) * 0.18;
  day += vec3(1.0, 0.92, 0.78) * (sunDisc * 6.0 + sunGlow);
  // moon
  float moonCos = dot(d, normalize(uMoonDir));
  float moonDisc = smoothstep(0.9990, 0.9995, moonCos);
  float moonGlow = pow(max(moonCos, 0.0), 40.0) * 0.35 + pow(max(moonCos, 0.0), 6.0) * 0.05;
  night += vec3(0.85, 0.9, 1.0) * (moonDisc * 2.2 + moonGlow);
  // horizon dust haze (both)
  float haze = exp(-max(h, 0.0) * 9.0);
  day = mix(day, vec3(0.90, 0.80, 0.64), haze * 0.5);
  night = mix(night, vec3(0.09, 0.10, 0.12), haze * 0.6);
  // below horizon: ground tone so there is never a hard black band
  vec3 col = mix(night, day, uDay);
  vec3 ground = mix(vec3(0.05, 0.05, 0.06), vec3(0.72, 0.62, 0.48), uDay);
  col = mix(ground, col, smoothstep(-0.03, 0.01, h));
  gl_FragColor = vec4(col, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
