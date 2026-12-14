#version 300 es
precision highp float;

uniform vec4 stage; // physical width and height, time, bass
uniform vec4 fx;
out vec4 ink;
out vec3 axis;

float random(float x) {
  return fract(sin(x * 186.32 + .587) * 4283.63);
}

void main() {
  float id = float(gl_VertexID);
  float t = stage.z;
  float a = random(id), b = random(id + 555.), c = random(id + 300.);
  float distance = pow(random(id + 940.), 4.);
  float angle = -1.2 + .98 * a + t * (.74 * b - .25);
  float size = 2.2 + 6.3 * distance;
  vec2 pos = vec2(a, b);
  float opacity = .4 + .31 * sin(c * 31. + t * 2.4);
  float tint = step(.29, c);
  if (id < 224.) {
    float drift = (.029 + .055 * distance) * t;
    pos = fract(pos + vec2(.89, -1.) * drift + .03 * vec2(sin(t + c * 50.), cos(t * .76 + a * 34.)));
  } else {
    // Ballistic flecks from the stamp on accented beats.
    float age = 1. - pow(fx.x, .24);
    angle = b * 6.283185;
    pos = vec2(.5, .46) + vec2(cos(angle), sin(angle)) * vec2(.58, .72) * (a * .46 + .29 + age * .6);
    opacity = (1. - age) * .96;
    size *= 2.6 - 1.4 * age;
  }
  vec3 color = mix(vec3(.85, .81, .74), vec3(1., .09, .036), tint);
  opacity *= smoothstep(0., .095, min(pos.y, 1. - pos.y));
  ink = vec4(color, max(0., opacity) * (1. - fx.z * tint * .78));
  axis = vec3(cos(angle), sin(angle), 1.4 + a * 2.3);
  gl_Position = vec4(pos * vec2(2., -2.) + vec2(-1., 1.), 0., 1.);
  gl_PointSize = size * clamp(min(stage.x, stage.y) / 835., .62, 2.);
}