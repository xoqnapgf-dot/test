#version 300 es
precision highp float;

in vec2 uv;
out vec4 outputColor;

uniform sampler2D ground, spatter, iron, mark, wu, fa, wu2, tian, timing, slash;
uniform vec4 stage; // width, height, seconds, bass envelope
uniform vec4 fx;    // impact, shear, ink reversal, lens punch
uniform vec4 sheet, stains, link[2], emblem, glyph[4];
uniform vec4 turns; // link angles, emblem angle, stroke progress
uniform vec4 swath;
uniform vec2 swipe;
uniform vec3 press[4]; // rotation, opacity, wipe progress

const vec3 coal = vec3(.024, .024, .022);
const vec3 scarlet = vec3(.966, .089, .054);
const vec3 chalk = vec3(.981, .962, .921);

float grain(vec2 p) {
  vec3 q = fract(p.xyx * vec3(.1031, .103, .0973));
  q += dot(q, q.yzx + 33.33);
  return fract((q.x + q.y) * q.z);
}

vec2 local(vec2 p, vec4 rect, float angle) {
  float c = cos(angle), s = sin(angle);
  return mat2(c, -s, s, c) * (p - rect.xy) / rect.zw + .5;
}

bool outside(vec2 p) {
  return any(greaterThan(abs(p - .5), vec2(.5)));
}

vec3 chain(vec3 under, vec2 v) {
  float x = v.x - .5;
  v.y += x * x * 1.26 - .05 + .026 * sin(stage.z * 2. + x * 14.);
  if (outside(v)) return under;
  vec4 metal = texture(iron, v);
  float sheen = max(0., cos(x * 10. + stage.z * 1.69));
  vec3 lit = metal.rgb * (1. + .69 * sheen + stage.w * .25 + fx.x * 1.1);
  return mix(under, lit, metal.a * (1. - smoothstep(.37, .49, abs(x))));
}

// The baked time map follows the exact path of the moving brush. Paper
// tooth jitters the leading edge without moving finished strokes.
float wet(vec2 at, float progress, float tooth) {
  float phase = textureLod(timing, at, 0.).r + (tooth - .1) * .12;
  return smoothstep(phase - .035, phase + .02, 1.11 * progress - .04);
}

// Channels carry the face, the black ink trap, and a misregistered impression.
vec3 stamp(sampler2D ink, vec2 p, vec4 rect, vec3 setup, float tooth, vec2 tile) {
  vec2 v = local(p, rect, setup.x);
  if (setup.y <= .001 || setup.z <= .001 || outside(v)) return vec3(0.);
  float cover = setup.y;
  if (setup.z < .999) {
    cover *= wet((v + tile) * vec2(.25, .5), setup.z, tooth);
  }
  float face = texture(ink, v, -.34).r;
  float trap = textureLod(ink, v - vec2(.005, .012), 4.95).r;
  float off = fx.x * .66 + fx.y + fx.w * .35;
  float echo = 0.;
  if (off > .018) {
    echo = texture(ink, v + vec2(.096, -.046) * off).r * off;
  }
  return vec3(clamp(face * 1.154 - .067, 0., 1.), smoothstep(.015, .32, trap), echo) * cover;
}

void main() {
  float time = stage.z;
  float film = floor(time * 24.);
  float speck = grain(gl_FragCoord.xy + film) - .5;
  float size = min(stage.x, stage.y);
  vec2 p = uv * stage.xy;
  if (fx.y > .008) {
    float slice = floor(dot(p, vec2(.217, 1.)) * 65. / size);
    float jitter = grain(vec2(slice, film));
    p += vec2(1., -.21) * (jitter - .5) * step(.31, abs(jitter - .5)) * size * fx.y * .19;
  }

  vec2 bgUV = local(p, sheet, 0.);
  if (stage.x < stage.y * .98) bgUV = bgUV.yx;
  float stock = texture(ground, bgUV).r;
  float tooth = stock + speck * .17;
  float vignette = dot(uv - .5, uv - .5);
  float edge = 1. - .6 * smoothstep(.155, .46, vignette);
  float flood = smoothstep(.0, .16, 1.42 * fx.z - dot(uv, vec2(.57, -.43)) - .53 - .42 * tooth);
  vec3 dye = scarlet * (1. - tooth * .45);
  vec3 dark = vec3(.008, .008, .009) + vec3(.50, .50, .511) * stock;
  vec3 color = mix(dark, dye * (.94 - .46 * vignette), flood);
  vec3 paint = mix(dye, coal, flood);

  vec2 sprayUV = local(p, stains, 0.);
  if (stage.x < stage.y * .98) sprayUV = sprayUV.yx;
  float flecks = texture(spatter, sprayUV, -.3).r;
  color = mix(color, paint, min(1., flecks * (.405 + .54 * fx.x + .12 * stage.w)));
  if (swipe.y > .0) {
    vec2 stroke = local(p, swath, swipe.x);
    if (!outside(stroke)) color = mix(color, dye, texture(slash, stroke).r);
    paint = mix(paint, coal, swipe.y);
  }
  color = chain(color, local(p, link[0], turns.x));
  color = chain(color, local(p, link[1], turns.y));

  vec2 art = local(p, emblem, turns.z);
  float ink = texture(mark, art, -.32).r;
  if (turns.w < .999) {
    float cover = wet(art * vec2(.5, 1.) + vec2(.5, 0.), turns.w, tooth);
    ink *= .19 + .81 * cover;
    float echo = texture(mark, (art - .5) * (.55 + .35 * turns.w) + .5).r;
    color = mix(color, paint, echo * .38 * (1. - turns.w));
  }
  if (!outside(art)) color = mix(color, paint, clamp(ink * 1.16 - .056, 0., 1.));
  color *= edge;

  vec3 type = stamp(wu, p, glyph[0], press[0], tooth, vec2(0., 0.));
  type = max(type, stamp(fa, p, glyph[1], press[1], tooth, vec2(1., 0.)));
  type = max(type, stamp(wu2, p, glyph[2], press[2], tooth, vec2(0., 1.)));
  type = max(type, stamp(tian, p, glyph[3], press[3], tooth, vec2(1., 1.)));
  color = mix(color, coal, type.y * .84);
  color = mix(color, paint, min(.82, type.z));
  color = mix(color, chalk * (1.011 - tooth * .21), type.x);

  outputColor = vec4(color + speck * .024, 1.);
}