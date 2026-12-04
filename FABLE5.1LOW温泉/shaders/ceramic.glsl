// Ghessari glazed stoneware — injected after <color_fragment>
{
  vec3 p = vObjPos * uScale;
  vec3 vo = voronoi(p * 2.4);
  float crack = 1.0 - smoothstep(0.0, 0.04, vo.y - vo.x);
  float glazeVar = fbm(p * 0.7);
  vec3 glazeA = vec3(0.84, 0.70, 0.50);
  vec3 glazeB = vec3(0.94, 0.86, 0.68);
  vec3 glaze = mix(glazeA, glazeB, glazeVar);
  // iron speckle fired through the glaze
  float speck = step(0.982, hash13(floor(p * 22.0) + 3.1));
  glaze = mix(glaze, vec3(0.30, 0.19, 0.12), speck * 0.85);
  // iron staining pooled in the crackle network
  glaze = mix(glaze, vec3(0.46, 0.30, 0.18), crack * 0.5);
  // bare body where glaze has flaked (patches, biased to object top/bottom rims)
  float rim = smoothstep(0.85, 1.0, abs(vObjPos.y * uRimBias));
  float bare = smoothstep(0.64, 0.72, fbm(p * 1.4 + 5.0) + rim * 0.12);
  vec3 body = vec3(0.42, 0.29, 0.20);
  vec3 col = mix(glaze, body, bare);
  // dust settles on upward-facing surfaces
  float up = clamp(vWorldNormal.y, 0.0, 1.0);
  float dust = uDust * smoothstep(0.15, 0.85, up) * (0.45 + 0.55 * fbm(vWorldPos * 0.9));
  col = mix(col, vec3(0.80, 0.74, 0.63), dust * 0.75);
  // thin cold dew sheen on downward/inner faces at night (uWet)
  float dew = uWet * smoothstep(0.1, -0.5, vWorldNormal.y);
  diffuseColor.rgb = col * mix(1.0, 0.85, dew);
  procRough = mix(0.26, 0.86, max(bare, dust * 0.9)) + crack * 0.15 - dew * 0.15;
  procRough = clamp(procRough, 0.05, 1.0);
}
