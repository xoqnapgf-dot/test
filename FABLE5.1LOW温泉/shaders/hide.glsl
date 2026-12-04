// Oiled hide bellows — pleat shading and stitch rows — injected after <color_fragment>
{
  vec3 p = vObjPos;
  float pleat = abs(fract(p.y * uPleatFreq) - 0.5) * 2.0;          // 0 at fold, 1 at ridge
  float fold = 1.0 - smoothstep(0.0, 0.35, pleat);
  float grain = fbm(p * 9.0);
  float ang = atan(p.z, p.x);
  float stitch = step(0.5, fract(ang * 9.0)) * smoothstep(0.08, 0.0, abs(pleat - 0.92));
  vec3 hide = vec3(0.30, 0.18, 0.12);
  vec3 hideLight = vec3(0.46, 0.30, 0.20);
  vec3 col = mix(hide, hideLight, grain * 0.7);
  col *= 1.0 - fold * 0.55;                                       // dirt and shadow in folds
  col = mix(col, vec3(0.78, 0.70, 0.52), stitch * 0.8);           // waxed linen thread
  // wear: ridges rubbed lighter
  col = mix(col, hideLight * 1.15, smoothstep(0.85, 1.0, pleat) * 0.4);
  diffuseColor.rgb = col;
  procRough = mix(0.62, 0.9, fold) - stitch * 0.1;
}
