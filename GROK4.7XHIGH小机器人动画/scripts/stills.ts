/**
 * Headless stills for review. Uses the same renderFrame as the site.
 * Run: npx tsx scripts/stills.ts
 */
import { createCanvas, loadImage, GlobalFonts } from "@napi-rs/canvas";
import { writeFileSync, mkdirSync } from "node:fs";
import { renderFrame, renderLineup, W, H, type Plates } from "../src/render/scene";

GlobalFonts.registerFromPath("node_modules/@fontsource/inter/files/inter-latin-600-normal.woff", "Inter");
GlobalFonts.registerFromPath("node_modules/@fontsource/inter/files/inter-latin-500-normal.woff", "Inter");
GlobalFonts.registerFromPath("node_modules/@fontsource/caveat/files/caveat-latin-600-normal.woff", "Caveat");

const origCreate = createCanvas;
globalThis.document = {
  createElement() {
    return origCreate(16, 16);
  },
} as unknown as Document;

async function plate(path: string) {
  return loadImage(path);
}

const plates = {
  base: await plate("src/assets/plates/base.jpg"),
  anime: await plate("src/assets/plates/anime.jpg"),
  clay: await plate("src/assets/plates/clay.jpg"),
  medieval: await plate("src/assets/plates/medieval.jpg"),
  brick: await plate("src/assets/plates/brick.jpg"),
  water: await plate("src/assets/plates/water.jpg"),
  sketch: await plate("src/assets/plates/sketch.jpg"),
  bench: await plate("src/assets/plates/bench.jpg"),
} as unknown as Plates;

mkdirSync("out/stills", { recursive: true });
const canvas = origCreate(W, H);
const ctx = canvas.getContext("2d");

const frames = process.argv.slice(2).map(Number);
const list = frames.length ? frames : [24, 90, 200, 390, 500, 620, 750, 800, 960, 1040, 1120, 1260, 1310, 1400, 1490];

for (const f of list) {
  renderFrame(ctx as unknown as CanvasRenderingContext2D, f, plates);
  const file = `out/stills/f${String(f).padStart(4, "0")}.png`;
  writeFileSync(file, canvas.toBuffer("image/png"));
  console.log(file);
}

renderLineup(ctx as unknown as CanvasRenderingContext2D);
writeFileSync("out/stills/lineup.png", canvas.toBuffer("image/png"));
console.log("out/stills/lineup.png");
