import { useEffect, useRef } from "react";
import { luxStore } from "../store/lux";
import { FRAG, VERT } from "./shaders";
import { featherUrl } from "./featherTexture";

/** Cell rectangle in CSS pixels (top-left origin). */
export function heroRect(vw: number, vh: number) {
  if (vw < 820) {
    const h = Math.min(vh * 0.42, vw * 1.0);
    const w = h * 0.64;
    return { x: vw / 2 - w / 2, y: vh * 0.36 - h / 2, w, h };
  }
  const h = Math.min(vh * 0.8, 820);
  const w = Math.min(h * 0.64, vw * 0.36);
  return { x: vw * 0.68 - w / 2, y: vh * 0.5 - h / 2 + 10, w, h };
}
export const DOCK = { w: 42, h: 62, top: 7, right: 122 };

export function dockRect(vw: number) {
  return { x: vw - DOCK.right - DOCK.w, y: DOCK.top, w: DOCK.w, h: DOCK.h };
}

const ease = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);

export function dockProgress() {
  const vh = window.innerHeight;
  return ease(Math.max(0, Math.min(1, (window.scrollY - vh * 0.08) / (vh * 0.72))));
}

function compile(gl: WebGL2RenderingContext, type: number, src: string) {
  const sh = gl.createShader(type)!;
  gl.shaderSource(sh, src);
  gl.compileShader(sh);
  if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
    console.error(gl.getShaderInfoLog(sh));
  }
  return sh;
}

export default function FeatherScene() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current!;
    const gl = canvas.getContext("webgl2", { premultipliedAlpha: true, alpha: true, antialias: false });
    if (!gl) {
      canvas.style.display = "none";
      document.documentElement.dataset.nogl = "1";
      return;
    }
    const prog = gl.createProgram()!;
    gl.attachShader(prog, compile(gl, gl.VERTEX_SHADER, VERT));
    gl.attachShader(prog, compile(gl, gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) console.error(gl.getProgramInfoLog(prog));
    gl.useProgram(prog);
    const vao = gl.createVertexArray();
    gl.bindVertexArray(vao);
    const U = (n: string) => gl.getUniformLocation(prog, n);
    const u = {
      res: U("uRes"), time: U("uTime"), tex: U("uTex"), rect: U("uRect"), lit: U("uLit"), t: U("uT"),
      flood: U("uFlood"), restore: U("uRestore"), phase: U("uPhase"), dock: U("uDock"), mouse: U("uMouse"),
    };

    // texture
    const tex = gl.createTexture();
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([0, 0, 0, 255]));
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    const img = new Image();
    img.onload = () => {
      try {
        gl.bindTexture(gl.TEXTURE_2D, tex);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
        gl.generateMipmap(gl.TEXTURE_2D);
      } catch (err) {
        console.warn("feather texture upload failed", err);
      }
    };
    // Embedded as a data URI, so file:// launches cannot hit texture CORS errors.
    img.src = featherUrl;
    gl.uniform1i(u.tex, 0);

    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

    let dpr = 1;
    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.round(window.innerWidth * dpr);
      canvas.height = Math.round(window.innerHeight * dpr);
    };
    resize();
    window.addEventListener("resize", resize);

    const mouse = { x: 0, y: 0, tx: 0, ty: 0 };
    const onMove = (e: PointerEvent) => {
      mouse.tx = (e.clientX / window.innerWidth) * 2 - 1;
      mouse.ty = -((e.clientY / window.innerHeight) * 2 - 1);
    };
    window.addEventListener("pointermove", onMove, { passive: true });

    const t0 = performance.now();
    let raf = 0;
    const phaseNum = { nominal: 0, active: 1, restoring: 2 } as const;
    const frame = () => {
      const vw = window.innerWidth, vh = window.innerHeight;
      const p = dockProgress();
      const a = heroRect(vw, vh), b = dockRect(vw);
      const r = {
        x: a.x + (b.x - a.x) * p, y: a.y + (b.y - a.y) * p,
        w: a.w + (b.w - a.w) * p, h: a.h + (b.h - a.h) * p,
      };
      mouse.x += (mouse.tx - mouse.x) * 0.06;
      mouse.y += (mouse.ty - mouse.y) * 0.06;
      const s = luxStore.getSnapshot();
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform2f(u.res, canvas.width, canvas.height);
      gl.uniform1f(u.time, (performance.now() - t0) / 1000);
      gl.uniform4f(u.rect, r.x * dpr, (vh - r.y - r.h) * dpr, r.w * dpr, r.h * dpr);
      gl.uniform1f(u.lit, s.lit);
      gl.uniform1f(u.t, s.t);
      gl.uniform1f(u.flood, luxStore.flood);
      gl.uniform1f(u.restore, luxStore.restore);
      gl.uniform1f(u.phase, phaseNum[s.phase]);
      gl.uniform1f(u.dock, p);
      gl.uniform2f(u.mouse, mouse.x, mouse.y);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onMove);
    };
  }, []);

  return <canvas ref={ref} className="gl-canvas" aria-hidden="true" />;
}
