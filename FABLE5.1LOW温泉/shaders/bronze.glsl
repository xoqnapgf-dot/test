// Cast bronze with verdigris in cavities and rubbed-bright edges — injected after <color_fragment>
{
  vec3 p = vObjPos * uScale;
  float cav = fbm(p * 1.6);
  float down = clamp(-vWorldNormal.y, 0.0, 1.0);          // underside holds moisture -> more patina
  float side = 1.0 - abs(vWorldNormal.y);
  float patina = smoothstep(0.38, 0.72, cav + down * 0.22 + uPatina * 0.25 - side * 0.05);
  float wearNoise = fbm(p * 3.2 + 11.0);
  float edge = smoothstep(0.52, 0.78, wearNoise + abs(vWorldNormal.y) * 0.1) * (1.0 - patina);
  // casting texture: fine grain
  float grain = vnoise(p * 40.0) * 0.08;
  vec3 bronze = vec3(0.52, 0.34, 0.17);
  vec3 bright = vec3(0.88, 0.66, 0.38);
  vec3 verd   = vec3(0.29, 0.56, 0.49);
  vec3 verdDark = vec3(0.18, 0.36, 0.33);
  vec3 col = mix(bronze, bright, edge);
  col = mix(col, mix(verdDark, verd, fbm(p * 4.0)), patina * 0.88);
  col *= 1.0 - grain;
  diffuseColor.rgb = col;
  procMetal = mix(1.0, 0.1, patina);
  procRough = mix(mix(0.45, 0.22, edge), 0.82, patina) + grain;
}
