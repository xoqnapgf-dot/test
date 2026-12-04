import * as THREE from "three";

/** 手绘质感的程序化贴图（Canvas 生成，零外部图片） */

function make(w: number, h: number, draw: (c: CanvasRenderingContext2D) => void, repeat?: [number, number]) {
  const cv = document.createElement("canvas");
  cv.width = w;
  cv.height = h;
  draw(cv.getContext("2d")!);
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = 8;
  if (repeat) t.repeat.set(repeat[0], repeat[1]);
  return t;
}

let rnd = 12345;
function rand() {
  rnd = (rnd * 16807) % 2147483647;
  return (rnd - 1) / 2147483646;
}

const cache: Record<string, THREE.Texture> = {};
const once = (k: string, f: () => THREE.Texture) => (cache[k] ??= f());

/** 鲤鱼：背红腹金 + 月牙鳞 */
export const carpTex = () =>
  once("carp", () =>
    make(1024, 512, (c) => {
      const g = c.createLinearGradient(0, 0, 0, 512);
      g.addColorStop(0, "#9e3a1c");
      g.addColorStop(0.3, "#d4632a");
      g.addColorStop(0.62, "#eb9a45");
      g.addColorStop(1, "#f7d489");
      c.fillStyle = g;
      c.fillRect(0, 0, 1024, 512);
      const step = 30;
      for (let row = -1; row < 512 / step + 2; row++) {
        for (let col = -1; col < 1024 / step + 2; col++) {
          const x = col * step + (row % 2 ? step / 2 : 0);
          const y = row * step * 0.8;
          c.strokeStyle = `rgba(110,35,12,${0.28 + (1 - y / 512) * 0.3})`;
          c.lineWidth = 2.4;
          c.beginPath();
          c.arc(x, y, step * 0.62, 0.18 * Math.PI, 0.82 * Math.PI);
          c.stroke();
          c.strokeStyle = "rgba(255,230,170,0.22)";
          c.lineWidth = 1.4;
          c.beginPath();
          c.arc(x, y - 3, step * 0.5, 0.3 * Math.PI, 0.7 * Math.PI);
          c.stroke();
        }
      }
    }),
  );

/** 乌龟：六角盾片 */
export const shellTex = () =>
  once("shell", () =>
    make(
      1024,
      512,
      (c) => {
        c.fillStyle = "#4d6436";
        c.fillRect(0, 0, 1024, 512);
        const R = 64;
        const hx = R * Math.sqrt(3);
        for (let row = -1; row < 7; row++) {
          for (let col = -1; col < 10; col++) {
            const cx = col * hx + (row % 2 ? hx / 2 : 0);
            const cy = row * R * 1.5;
            const hex = (r: number) => {
              c.beginPath();
              for (let i = 0; i < 6; i++) {
                const a = Math.PI / 6 + (i * Math.PI) / 3;
                const px = cx + Math.cos(a) * r;
                const py = cy + Math.sin(a) * r;
                if (i) c.lineTo(px, py);
                else c.moveTo(px, py);
              }
              c.closePath();
            };
            const shade = 0.85 + rand() * 0.3;
            hex(R - 3);
            c.fillStyle = `rgb(${Math.floor(98 * shade)},${Math.floor(124 * shade)},${Math.floor(70 * shade)})`;
            c.fill();
            hex(R * 0.62);
            c.fillStyle = `rgba(160,170,95,${0.35 + rand() * 0.2})`;
            c.fill();
            hex(R * 0.62);
            c.strokeStyle = "rgba(40,52,26,0.45)";
            c.lineWidth = 3;
            c.stroke();
            hex(R - 3);
            c.strokeStyle = "#26321b";
            c.lineWidth = 7;
            c.stroke();
          }
        }
      },
      [2, 1],
    ),
  );

/** 青蛙：嫩绿 + 墨斑 */
export const frogTex = () =>
  once("frog", () =>
    make(1024, 512, (c) => {
      const g = c.createLinearGradient(0, 0, 0, 512);
      g.addColorStop(0, "#3f7a3a");
      g.addColorStop(0.5, "#65a650");
      g.addColorStop(1, "#8cc265");
      c.fillStyle = g;
      c.fillRect(0, 0, 1024, 512);
      for (let i = 0; i < 70; i++) {
        const x = rand() * 1024;
        const y = rand() * 330;
        const r = 10 + rand() * 26;
        c.fillStyle = `rgba(35,72,34,${0.55 + rand() * 0.3})`;
        c.beginPath();
        c.ellipse(x, y, r, r * (0.6 + rand() * 0.5), rand() * 3, 0, Math.PI * 2);
        c.fill();
        c.strokeStyle = "rgba(190,225,130,0.35)";
        c.lineWidth = 2;
        c.stroke();
      }
      for (let i = 0; i < 900; i++) {
        c.fillStyle = `rgba(230,245,190,${rand() * 0.18})`;
        c.fillRect(rand() * 1024, rand() * 512, 2, 2);
      }
    }),
  );

/** 荷叶：放射叶脉（ShapeGeometry UV 为 [-1,1]） */
export const lilyTex = () =>
  once("lily", () => {
    const t = make(1024, 1024, (c) => {
      const g = c.createRadialGradient(512, 512, 20, 512, 512, 520);
      g.addColorStop(0, "#8cc26a");
      g.addColorStop(0.55, "#5d9a4c");
      g.addColorStop(1, "#3d7338");
      c.fillStyle = g;
      c.fillRect(0, 0, 1024, 1024);
      for (let i = 0; i < 26; i++) {
        const a = (i / 26) * Math.PI * 2;
        c.strokeStyle = "rgba(200,235,150,0.5)";
        c.lineWidth = 5;
        c.beginPath();
        c.moveTo(512, 512);
        const mx = 512 + Math.cos(a + 0.08) * 280;
        const my = 512 + Math.sin(a + 0.08) * 280;
        c.quadraticCurveTo(mx, my, 512 + Math.cos(a) * 520, 512 + Math.sin(a) * 520);
        c.stroke();
      }
      c.fillStyle = "#b8dc8c";
      c.beginPath();
      c.arc(512, 512, 16, 0, Math.PI * 2);
      c.fill();
    });
    t.repeat.set(0.5, 0.5);
    t.offset.set(0.5, 0.5);
    t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping;
    return t;
  });

/** 蝌蚪：墨灰身体带细斑 */
export const tadTex = () =>
  once("tad", () =>
    make(512, 256, (c) => {
      const g = c.createLinearGradient(0, 0, 0, 256);
      g.addColorStop(0, "#ffffff");
      g.addColorStop(0.7, "#e8e8e2");
      g.addColorStop(1, "#c9c9bd");
      c.fillStyle = g;
      c.fillRect(0, 0, 512, 256);
      for (let i = 0; i < 160; i++) {
        c.fillStyle = `rgba(60,70,70,${rand() * 0.22})`;
        c.beginPath();
        c.arc(rand() * 512, rand() * 150, 2 + rand() * 5, 0, Math.PI * 2);
        c.fill();
      }
    }),
  );

/** 气泡精灵 */
export const bubbleTex = () =>
  once("bubble", () => {
    const cv = document.createElement("canvas");
    cv.width = cv.height = 64;
    const c = cv.getContext("2d")!;
    const g = c.createRadialGradient(32, 32, 10, 32, 32, 30);
    g.addColorStop(0, "rgba(220,250,240,0.05)");
    g.addColorStop(0.78, "rgba(220,250,240,0.25)");
    g.addColorStop(0.9, "rgba(255,255,255,0.9)");
    g.addColorStop(1, "rgba(255,255,255,0)");
    c.fillStyle = g;
    c.fillRect(0, 0, 64, 64);
    c.fillStyle = "rgba(255,255,255,0.95)";
    c.beginPath();
    c.ellipse(22, 20, 6, 4, -0.6, 0, Math.PI * 2);
    c.fill();
    return new THREE.CanvasTexture(cv);
  });

/** 柔光点（浮尘、萤光） */
export const dotTex = () =>
  once("dot", () => {
    const cv = document.createElement("canvas");
    cv.width = cv.height = 32;
    const c = cv.getContext("2d")!;
    const g = c.createRadialGradient(16, 16, 0, 16, 16, 16);
    g.addColorStop(0, "rgba(255,255,240,1)");
    g.addColorStop(0.4, "rgba(255,255,230,0.5)");
    g.addColorStop(1, "rgba(255,255,230,0)");
    c.fillStyle = g;
    c.fillRect(0, 0, 32, 32);
    return new THREE.CanvasTexture(cv);
  });
