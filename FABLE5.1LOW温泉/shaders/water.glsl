// ---- VERTEX ----
varying vec3 vWorldPos;
varying vec3 vNormalW;
uniform float uTime;
void main(){
  vec3 p = position;
  vec4 wp = modelMatrix * vec4(p, 1.0);
  vWorldPos = wp.xyz;
  vNormalW = normalize(mat3(modelMatrix) * normal);
  gl_Position = projectionMatrix * viewMatrix * wp;
}
// ---- FRAGMENT ----
uniform float uTime;
uniform float uFlow;       // 0 still, 1 fully flowing (bloom)
uniform float uDay;
uniform vec3 uSunDir;
uniform vec3 uSunColor;
uniform vec3 uDeep;
uniform vec3 uShallow;
varying vec3 vWorldPos;
varying vec3 vNormalW;
float hash13(vec3 p3){ p3 = fract(p3*0.1031); p3 += dot(p3, p3.zyx+31.32); return fract((p3.x+p3.y)*p3.z); }
float vnoise(vec3 p){
  vec3 i = floor(p); vec3 f = fract(p); f = f*f*(3.0-2.0*f);
  return mix(mix(mix(hash13(i),hash13(i+vec3(1,0,0)),f.x),mix(hash13(i+vec3(0,1,0)),hash13(i+vec3(1,1,0)),f.x),f.y),
             mix(mix(hash13(i+vec3(0,0,1)),hash13(i+vec3(1,0,1)),f.x),mix(hash13(i+vec3(0,1,1)),hash13(i+vec3(1,1,1)),f.x),f.y),f.z);
}
float heightAt(vec2 xz){
  float r = length(xz);
  float t = uTime;
  // radial ripples spreading outward from the flue when flowing + ambient wind texture
  float ripple = sin(r * 6.0 - t * 3.5) * 0.5 + 0.5;
  ripple *= uFlow * exp(-r * 0.05);
  float wind = vnoise(vec3(xz * 1.6, t * 0.35)) * 0.6 + vnoise(vec3(xz * 4.0, t * 0.6)) * 0.4;
  // concentric drip rings where veins meet the water
  float drips = 0.0;
  for (int i = 0; i < 8; i++) {
    float a = float(i) * 0.7853981;
    vec2 c = vec2(cos(a), sin(a)) * 16.5;
    float d = length(xz - c);
    drips += sin(d * 9.0 - t * 5.0 - float(i)) * exp(-d * 0.9) * uFlow;
  }
  return ripple * 0.4 + wind * 0.25 + drips * 0.5;
}
void main(){
  vec2 xz = vWorldPos.xz;
  float e = 0.08;
  float hC = heightAt(xz);
  float hX = heightAt(xz + vec2(e, 0.0));
  float hZ = heightAt(xz + vec2(0.0, e));
  vec3 n = normalize(vec3(-(hX - hC) / e * 0.08, 1.0, -(hZ - hC) / e * 0.08));
  vec3 V = normalize(cameraPosition - vWorldPos);
  float fres = pow(1.0 - max(dot(n, V), 0.0), 5.0);
  fres = 0.03 + 0.97 * fres;
  vec3 R = reflect(-V, n);
  float ry = pow(clamp(R.y, 0.0, 1.0), 0.5);
  vec3 dayEnv = mix(vec3(0.93, 0.84, 0.68), vec3(0.46, 0.62, 0.78), ry);
  vec3 nightEnv = mix(vec3(0.10, 0.11, 0.14), vec3(0.03, 0.045, 0.08), ry);
  vec3 env = mix(nightEnv, dayEnv, uDay);
  vec3 L = normalize(uSunDir);
  float spec = pow(max(dot(reflect(-L, n), V), 0.0), 220.0) * 2.5;
  vec3 base = mix(uDeep, uShallow, 0.4 + 0.3 * hC);
  vec3 col = mix(base, env, fres) + uSunColor * spec;
  // salt foam line near rim
  float r = length(xz);
  gl_FragColor = vec4(col, 0.92);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
