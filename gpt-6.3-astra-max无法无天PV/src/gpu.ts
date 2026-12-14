import type { Frame, Plate } from './sequence';
import type { Materials } from './materials';
import fragment from './print.frag?raw';
import embers from './embers.vert?raw';

const triangle = `#version 300 es
out vec2 uv;
void main() {
  vec2 p = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);
  uv = vec2(p.x, 1. - p.y);
  gl_Position = vec4(p * 2. - 1., 0., 1.);
}`;

const spark = `#version 300 es
precision mediump float;
in vec4 ink;
in vec3 axis;
out vec4 outColor;
void main() {
  vec2 v = gl_PointCoord * 2. - 1.;
  float dist = abs(dot(v, axis.xy)) + axis.z * abs(dot(v, vec2(-axis.y, axis.x)));
  outColor = vec4(ink.rgb, ink.a * (1. - smoothstep(.46, 1.22, dist)));
}`;

type GL = WebGL2RenderingContext;

function link(gl: GL, vertex: string, pixel: string) {
  const program = gl.createProgram()!;
  for (const [kind, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, pixel]] as const) {
    const shader = gl.createShader(kind)!;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(shader) ?? 'Shader');
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program) ?? 'Shader link');

  const uniform: Record<string, WebGLUniformLocation | null> = {};
  for (let i = 0; i < gl.getProgramParameter(program, gl.ACTIVE_UNIFORMS); i++) {
    const { name } = gl.getActiveUniform(program, i)!;
    uniform[name.replace('[0]', '')] = gl.getUniformLocation(program, name);
  }
  return { program, uniform };
}

const rect = (s: Plate) => [s.x, s.y, s.width, s.height];

export function gpu(gl: GL, materials: Materials) {
  const { program, uniform: u } = link(gl, triangle, fragment);
  const dust = link(gl, embers, spark);
  gl.useProgram(program);
  gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);
  // Only the raytraced links need color. Keep the ink masks single-channel.
  const textures = Object.entries(materials).map(([name, image], i) => {
    const texture = gl.createTexture();
    gl.activeTexture(gl.TEXTURE0 + i);
    gl.bindTexture(gl.TEXTURE_2D, texture);
    const color = name === 'iron';
    gl.texImage2D(gl.TEXTURE_2D, 0, color ? gl.RGBA8 : gl.R8, color ? gl.RGBA : gl.RED, gl.UNSIGNED_BYTE, image);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.uniform1i(u[name], i);
    return texture;
  });
  gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);

  return {
    draw(f: Frame) {
      const fx = [f.impact, f.tear, f.red, f.push];
      gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight);
      gl.disable(gl.BLEND);
      gl.useProgram(program);
      gl.uniform4f(u.stage, f.w, f.h, f.t, f.beat);
      gl.uniform4fv(u.fx, fx);
      gl.uniform4fv(u.sheet, rect(f.paper));
      gl.uniform4fv(u.stains, rect(f.spatter));
      gl.uniform4fv(u.swath, rect(f.slash));
      gl.uniform2f(u.swipe, f.slash.angle, f.sweep);
      gl.uniform4fv(u.link, f.links.flatMap(rect));
      gl.uniform4fv(u.emblem, rect(f.mark));
      gl.uniform4f(u.turns, f.links[0].angle, f.links[1].angle, f.mark.angle, f.drawMark);
      gl.uniform4fv(u.glyph, f.letters.flatMap(rect));
      gl.uniform3fv(u.press, f.letters.flatMap(s => [s.angle, s.opacity, s.reveal]));
      gl.drawArrays(gl.TRIANGLES, 0, 3);

      gl.useProgram(dust.program);
      gl.enable(gl.BLEND);
      gl.uniform4f(dust.uniform.stage, gl.drawingBufferWidth, gl.drawingBufferHeight, f.t, f.beat);
      gl.uniform4fv(dust.uniform.fx, fx);
      gl.drawArrays(gl.POINTS, 0, 356);
    },
    dispose() {
      textures.forEach(texture => gl.deleteTexture(texture));
      gl.deleteProgram(dust.program);
      gl.deleteProgram(program);
    },
  };
}