// Salt-pan crust with polygonal desiccation cracks — injected after <color_fragment>
{
  vec3 wp = vWorldPos;
  float dist = length(wp.xz);
  vec3 vo = voronoi(vec3(wp.x, 0.0, wp.z) * 0.45);
  float crackW = mix(0.06, 0.16, fbm(wp * 0.3));
  float crack = 1.0 - smoothstep(0.0, crackW, vo.y - vo.x);
  float plateCurl = smoothstep(0.55, 0.95, vo.x);          // plate edges curl up and bleach
  float fine = fbm(wp * 1.8);
  vec3 salt = vec3(0.92, 0.88, 0.80);
  vec3 saltBleach = vec3(0.97, 0.95, 0.90);
  vec3 mud = vec3(0.50, 0.42, 0.33);
  vec3 col = mix(salt, saltBleach, plateCurl * 0.8);
  col = mix(col, mud, crack * 0.85);
  col = mix(col, col * 0.88, smoothstep(0.55, 0.8, fine) * 0.5);
  // wet ground near the cistern basin
  float wet = uWet * smoothstep(42.0, 20.0, dist) * (0.6 + 0.4 * fbm(wp * 0.5));
  col = mix(col, mud * 0.55, wet * 0.8);
  // distant sand / sediment colour shift
  col = mix(col, vec3(0.78, 0.66, 0.50), smoothstep(90.0, 320.0, dist));
  // worn paths radiating from the basin (eight pilgrim paths)
  float ang = atan(wp.z, wp.x);
  float path = smoothstep(0.06, 0.0, abs(sin(ang * 4.0))) * smoothstep(20.0, 60.0, dist) * smoothstep(140.0, 70.0, dist);
  col = mix(col, mud * 1.1, path * 0.6);
  diffuseColor.rgb = col;
  procRough = mix(0.96, 0.4, wet) - plateCurl * 0.05;
}
