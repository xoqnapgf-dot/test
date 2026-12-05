import { FONT_DATA } from './fontData';
function b64ToBuf(b64: string) {
  const bin = atob(b64);
  const u = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i);
  return u.buffer;
}
export async function loadFonts() {
  const faces = FONT_DATA.map((f) => new FontFace(f.family, b64ToBuf(f.b64), { style: f.style, weight: f.weight, unicodeRange: f.range }));
  await Promise.all(faces.map(async (ff) => {
    try {
      await ff.load();
      document.fonts.add(ff);
    } catch (e) {
      console.warn('font failed', ff.family, e);
    }
  }));
}
